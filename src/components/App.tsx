import { useEffect, useState } from 'react';
import { FONT_STYLE } from '../constants/tokens';
import { PLANS, type Plan } from '../constants/plans';
import { getSession, signOut } from '../lib/auth';
import { getProfile, getCompany, updateCompany } from '../lib/db';
import { getConfigFromCompany } from '../lib/configFromCompany';
import type { QmaticConfig } from './types';
import type { AccountForm } from './AccountPage';
import { LandingPage } from './LandingPage';
import { PricingPage } from './PricingPage';
import { PaymentPage } from './PaymentPage';
import { OnboardingWizard } from './OnboardingWizard';
import { AppNav } from './AppNav';
import { DynamicKiosk } from './DynamicKiosk';
import { DynamicStaff } from './DynamicStaff';
import { DynamicDisplay } from './DynamicDisplay';
import { FeaturesPage } from './FeaturesPage';
import { AboutPage } from './AboutPage';
import { LoginPage } from './LoginPage';
import { RegisterPage, type RegisterResult } from './RegisterPage';
import type { PublicPage } from './PublicNav';

type Screen = PublicPage | 'login' | 'register' | 'payment' | 'onboarding' | 'app';
type AppTab = 'kiosk' | 'staff' | 'display';

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [plan, setPlan] = useState<Plan | null>(null);
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const [account, setAccount] = useState<AccountForm | null>(null);
  const [config, setConfig] = useState<QmaticConfig | null>(null);
  const [appTab, setAppTab] = useState<AppTab>('kiosk');
  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(document.fullscreenElement));

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    getSession().then(({ session }) => {
      const email = session?.user?.email;
      if (!email) return;
      getProfile(session.user.id).then(({ data: profile }) => {
        const name = profile?.full_name ?? email.split('@')[0] ?? 'User';
        setAccount({
          name,
          email,
          password: '',
          confirm: '',
        });
        setPlan((p) => p ?? PLANS[1]);
        if (profile?.company_id) {
          getCompany(profile.company_id).then(({ data: company }) => {
            const config = company ? getConfigFromCompany(company) : null;
            if (config) {
              setConfig(config);
              setScreen('app');
            } else {
              setScreen((s) => (s === 'landing' ? 'onboarding' : s));
            }
          });
        } else {
          setScreen((s) => (s === 'landing' ? 'onboarding' : s));
        }
      });
    });
  }, []);

  async function handleLogout() {
    await signOut();
    setScreen('landing');
    setPlan(null);
    setBilling('monthly');
    setAccount(null);
    setConfig(null);
    setAppTab('kiosk');
  }

  const nav = (page: PublicPage) => {
    window.scrollTo(0, 0);
    setScreen(page);
  };
  const goLogin = () => {
    window.scrollTo(0, 0);
    setScreen('login');
  };
  const goRegister = () => {
    window.scrollTo(0, 0);
    setScreen('register');
  };

  const effectivePlan = plan ?? PLANS[1];
  const hideNav = screen === 'app' && appTab === 'kiosk' && isFullscreen;

  return (
    <>
      <style>{FONT_STYLE}</style>
      {screen === 'landing' && <LandingPage onNavigate={nav} onLogin={goLogin} onGetStarted={goRegister} />}
      {screen === 'features' && <FeaturesPage onNavigate={nav} onLogin={goLogin} onGetStarted={goRegister} />}
      {screen === 'about' && <AboutPage onNavigate={nav} onLogin={goLogin} onGetStarted={goRegister} />}
      {screen === 'pricing' && (
        <PricingPage
          onNavigate={nav}
          onLogin={goLogin}
          onGetStarted={goRegister}
          onSelect={(p, b) => {
            setPlan(p);
            setBilling(b);
            setScreen('register');
          }}
        />
      )}
      {screen === 'login' && (
        <LoginPage
          onNavigate={nav}
          onLogin={(creds) => {
            setAccount({
              name: creds.name,
              email: creds.email,
              password: creds.password,
              confirm: creds.password,
            });
            if (creds.config) {
              setConfig(creds.config);
              setScreen('app');
            } else {
              if (!plan) setPlan(PLANS[1]);
              setScreen('onboarding');
            }
          }}
          onGetStarted={goRegister}
        />
      )}
      {screen === 'register' && (
        <RegisterPage
          onNavigate={nav}
          onLogin={goLogin}
          onComplete={(data: RegisterResult) => {
            setAccount({
              name: data.name,
              email: data.email,
              password: data.password,
              confirm: data.confirm,
            });
            if (!plan) setPlan(PLANS[1]);
            setScreen('payment');
          }}
        />
      )}
      {screen === 'payment' && account && (
        <PaymentPage
          plan={effectivePlan}
          billing={billing}
          account={account}
          onSuccess={() => {
            getSession().then(({ session }) => {
              if (!session?.user) {
                setScreen('onboarding');
                return;
              }
              getProfile(session.user.id).then(({ data: profile }) => {
                if (!profile?.company_id) {
                  setScreen('onboarding');
                  return;
                }
                getCompany(profile.company_id).then(({ data: company }) => {
                  const config = company ? getConfigFromCompany(company) : null;
                  if (config) {
                    setConfig(config);
                    setScreen('app');
                  } else {
                    setScreen('onboarding');
                  }
                });
              });
            });
          }}
        />
      )}
      {screen === 'onboarding' && account && (
        <OnboardingWizard
          account={account}
          plan={effectivePlan}
          onComplete={async (cfg) => {
            const { session } = await getSession();
            if (session?.user) {
              const { data: profile } = await getProfile(session.user.id);
              if (profile?.company_id) {
                await updateCompany(profile.company_id, {
                  business_type_id: cfg.businessType.id,
                  tagline: cfg.tagline || null,
                  queue_services: cfg.services.map((s) => ({ id: s.id, name: s.name, icon: s.icon, color: s.color, prefix: s.prefix })),
                });
              }
            }
            setConfig(cfg);
            setScreen('app');
          }}
        />
      )}
      {screen === 'app' && config && (
        <div>
          {!hideNav && (
            <AppNav
              tab={appTab}
              setTab={setAppTab}
              config={config}
              plan={effectivePlan}
              account={account}
              billing={billing}
              onReconfigure={() => setScreen('onboarding')}
              onLogout={handleLogout}
            />
          )}
          {appTab === 'kiosk' && <DynamicKiosk config={config} />}
          {appTab === 'staff' && <DynamicStaff config={config} />}
          {appTab === 'display' && <DynamicDisplay config={config} />}
        </div>
      )}
    </>
  );
}
