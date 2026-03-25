import { useEffect, useState } from 'react';
import { FONT_STYLE, C } from '../constants/tokens';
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
import {
  CustomerNavUnlock,
  clearCustomerNavUnlockFromStorage,
  readCustomerNavUnlockedFromStorage,
} from './CustomerNavUnlock';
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
  /** False until first getSession + profile/company hydration finishes — avoids flashing landing when already signed in. */
  const [initialAuthResolved, setInitialAuthResolved] = useState(false);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const [account, setAccount] = useState<AccountForm | null>(null);
  const [config, setConfig] = useState<QmaticConfig | null>(null);
  const [appTab, setAppTab] = useState<AppTab>('kiosk');
  /** Kiosk + waiting-room TV hide the nav until staff enters the account password (per browser tab). */
  const [customerNavUnlocked, setCustomerNavUnlocked] = useState(readCustomerNavUnlockedFromStorage);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { session } = await getSession();
        if (cancelled) return;
        const email = session?.user?.email;
        if (!email) return;
        const { data: profile } = await getProfile(session.user.id);
        if (cancelled) return;
        const name = profile?.full_name ?? email.split('@')[0] ?? 'User';
        setAccount({
          name,
          email,
          password: '',
          confirm: '',
        });
        setPlan((p) => p ?? PLANS[1]);
        if (profile?.company_id) {
          const { data: company } = await getCompany(profile.company_id);
          if (cancelled) return;
          const nextConfig = company ? getConfigFromCompany(company) : null;
          if (nextConfig) {
            setConfig(nextConfig);
            setScreen('app');
          } else {
            setScreen('onboarding');
          }
        } else {
          setScreen('onboarding');
        }
      } finally {
        if (!cancelled) setInitialAuthResolved(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogout() {
    await signOut();
    clearCustomerNavUnlockFromStorage();
    setCustomerNavUnlocked(false);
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
  const isCustomerFacingTab = appTab === 'kiosk' || appTab === 'display';
  const hideNav = screen === 'app' && isCustomerFacingTab && !customerNavUnlocked;

  function returnToCustomerView() {
    clearCustomerNavUnlockFromStorage();
    setCustomerNavUnlocked(false);
    // Let the nav unmount first so fullscreen uses the full viewport, then go fullscreen.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.documentElement.requestFullscreen().catch(() => {
          /* user gesture / browser policy */
        });
      });
    });
  }

  return (
    <>
      <style>{FONT_STYLE}</style>
      {!initialAuthResolved && (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: C.ink,
            color: 'rgba(255,255,255,0.45)',
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 14,
            letterSpacing: '0.02em',
          }}
        >
          <span style={{ animation: 'pulse 1.2s ease-in-out infinite' }}>Loading…</span>
        </div>
      )}
      {initialAuthResolved && screen === 'landing' && (
        <LandingPage onNavigate={nav} onLogin={goLogin} onGetStarted={goRegister} />
      )}
      {initialAuthResolved && screen === 'features' && (
        <FeaturesPage onNavigate={nav} onLogin={goLogin} onGetStarted={goRegister} />
      )}
      {initialAuthResolved && screen === 'about' && (
        <AboutPage onNavigate={nav} onLogin={goLogin} onGetStarted={goRegister} />
      )}
      {initialAuthResolved && screen === 'pricing' && (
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
      {initialAuthResolved && screen === 'login' && (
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
      {initialAuthResolved && screen === 'register' && (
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
      {initialAuthResolved && screen === 'payment' && account && (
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
      {initialAuthResolved && screen === 'onboarding' && account && (
        <OnboardingWizard
          account={account}
          plan={effectivePlan}
          onComplete={async (cfg) => {
            const { session } = await getSession();
            let nextConfig: QmaticConfig = cfg;
            if (session?.user) {
              const { data: profile } = await getProfile(session.user.id);
              if (profile?.company_id) {
                const companyId = profile.company_id;
                await updateCompany(companyId, {
                  business_type_id: cfg.businessType.id,
                  tagline: cfg.tagline || null,
                  queue_services: cfg.services.map((s) => ({
                    id: s.id,
                    name: s.name,
                    icon: s.icon,
                    color: s.color,
                    prefix: s.prefix,
                    providers: Array.isArray(s.providers) && s.providers.length ? s.providers : ['Room 1'],
                  })),
                });
                const { data: company } = await getCompany(companyId);
                const built = company ? getConfigFromCompany(company) : null;
                nextConfig = built ?? { ...cfg, companyId };
              }
            }
            setConfig(nextConfig);
            setScreen('app');
          }}
        />
      )}
      {initialAuthResolved && screen === 'app' && config && (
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
              onReturnToCustomerView={
                isCustomerFacingTab && customerNavUnlocked ? returnToCustomerView : undefined
              }
            />
          )}
          {isCustomerFacingTab && !customerNavUnlocked && (
            <CustomerNavUnlock accountEmail={account?.email} onUnlocked={() => setCustomerNavUnlocked(true)} />
          )}
          {appTab === 'kiosk' && <DynamicKiosk config={config} standAloneChrome={hideNav} />}
          {appTab === 'staff' && <DynamicStaff config={config} />}
          {appTab === 'display' && <DynamicDisplay config={config} standAloneChrome={hideNav} />}
        </div>
      )}
    </>
  );
}
