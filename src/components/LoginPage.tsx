import { useState } from 'react';
import { C, FONT_STYLE } from '../constants/tokens';
import { signIn } from '../lib/auth';
import { getProfile, getCompany } from '../lib/db';
import { getConfigFromCompany } from '../lib/configFromCompany';
import { QmaticLogo } from './QmaticLogo';
import type { PublicPage } from './PublicNav';

export interface LoginCreds {
  email: string;
  password: string;
}

/** Passed to parent on successful login (name from profile or email; config if business already set up) */
export interface LoginSuccess {
  email: string;
  name: string;
  password: string;
  config?: import('./types').QmaticConfig | null;
}

interface LoginPageProps {
  onNavigate: (page: PublicPage) => void;
  onLogin: (creds: LoginSuccess) => void;
  onGetStarted: () => void;
}

export function LoginPage({ onNavigate, onLogin, onGetStarted }: LoginPageProps) {
  const [form, setForm] = useState<LoginCreds>({ email: '', password: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof LoginCreds | 'form', string>>>({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  function set<K extends keyof LoginCreds>(k: K, v: LoginCreds[K]) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  async function handleLogin() {
    const e: Partial<Record<keyof LoginCreds, string>> = {};
    if (!form.email.includes('@')) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setLoading(true);
    setErrors({});
    const { data, error } = await signIn(form.email, form.password);
    if (error) {
      setErrors({ form: error.message || 'Sign in failed' });
      setLoading(false);
      return;
    }
    const user = data?.user;
    if (!user?.email) {
      setErrors({ form: 'Sign in failed' });
      setLoading(false);
      return;
    }
    const { data: profile } = await getProfile(user.id);
    const name = profile?.full_name ?? user.email.split('@')[0] ?? 'User';
    let config: import('./types').QmaticConfig | null = null;
    if (profile?.company_id) {
      const { data: company } = await getCompany(profile.company_id);
      if (company) config = getConfigFromCompany(company);
    }
    setLoading(false);
    onLogin({ email: user.email, name, password: form.password, config });
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: `linear-gradient(145deg, ${C.ink} 0%, #0D1B3E 60%, #0A1A35 100%)`,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: "'DM Sans',sans-serif",
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <style>{FONT_STYLE}</style>
      <div style={{ position: 'absolute', top: '10%', left: '5%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle,#1D6FEB18,transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '10%', right: '5%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle,#0ABFBC12,transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(${C.white}07 1px, transparent 1px)`, backgroundSize: '28px 28px', pointerEvents: 'none' }} />

      <div style={{ padding: '22px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
        <button onClick={() => onNavigate('landing')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
          <QmaticLogo />
        </button>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>
          Don't have an account?{' '}
          <button onClick={onGetStarted} style={{ color: C.teal, fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', fontSize: 13 }}>
            Sign up free →
          </button>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px 24px' }}>
        <div className="fade-up" style={{ width: '100%', maxWidth: 420 }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: `linear-gradient(135deg,${C.blue},${C.teal})`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: `0 8px 28px ${C.blue}44`, fontSize: 26 }}>
              🔐
            </div>
            <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, color: C.white, letterSpacing: '-0.02em', marginBottom: 6 }}>Welcome back</h1>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 14 }}>Sign in to your Qmatic account</p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, padding: '32px 28px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
              {[
                { icon: 'G', label: 'Google' },
                { icon: 'M', label: 'Microsoft' },
              ].map((s) => (
                <button
                  key={s.label}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.06)', color: C.white, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
                >
                  <span style={{ fontWeight: 900, fontSize: 15 }}>{s.icon}</span>
                  {s.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.1)' }} />
              <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>or sign in with email</span>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.1)' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>Email Address</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  placeholder="john@clinic.com"
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                  style={{ width: '100%', padding: '12px 14px', fontSize: 14, border: `2px solid ${errors.email ? '#EF4444' : 'rgba(255,255,255,0.15)'}`, borderRadius: 10, outline: 'none', color: C.white, background: 'rgba(255,255,255,0.08)', boxSizing: 'border-box' }}
                  onFocus={(e) => (e.target.style.borderColor = C.blue)}
                  onBlur={(e) => (e.target.style.borderColor = errors.email ? '#EF4444' : 'rgba(255,255,255,0.15)')}
                />
                {errors.email && <div style={{ color: '#FCA5A5', fontSize: 11, marginTop: 4 }}>⚠ {errors.email}</div>}
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Password</label>
                  <button style={{ fontSize: 11, color: C.teal, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }} type="button">
                    Forgot password?
                  </button>
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => set('password', e.target.value)}
                    placeholder="Enter your password"
                    onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                    style={{ width: '100%', padding: '12px 42px 12px 14px', fontSize: 14, border: `2px solid ${errors.password ? '#EF4444' : 'rgba(255,255,255,0.15)'}`, borderRadius: 10, outline: 'none', color: C.white, background: 'rgba(255,255,255,0.08)', boxSizing: 'border-box' }}
                    onFocus={(e) => (e.target.style.borderColor = C.blue)}
                    onBlur={(e) => (e.target.style.borderColor = errors.password ? '#EF4444' : 'rgba(255,255,255,0.15)')}
                  />
                  <button onClick={() => setShowPass((p) => !p)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 14 }} type="button">
                    {showPass ? '🙈' : '👁'}
                  </button>
                </div>
                {errors.password && <div style={{ color: '#FCA5A5', fontSize: 11, marginTop: 4 }}>⚠ {errors.password}</div>}
                {errors.form && <div style={{ color: '#FCA5A5', fontSize: 11, marginTop: 8 }}>⚠ {errors.form}</div>}
              </div>
            </div>

            <button
              onClick={handleLogin}
              disabled={loading}
              style={{ width: '100%', padding: '14px', borderRadius: 11, border: 'none', marginTop: 20, background: loading ? C.g400 : `linear-gradient(135deg, ${C.blue}, ${C.blueD})`, color: C.white, fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: `0 4px 20px ${C.blue}44` }}
              type="button"
            >
              {loading ? (
                <>
                  <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: C.white, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  Signing in...
                </>
              ) : (
                'Sign In →'
              )}
            </button>

            <p style={{ textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.3)', marginTop: 16 }}>
              New to Qmatic?{' '}
              <button onClick={onGetStarted} style={{ color: C.teal, fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', fontSize: 12 }} type="button">
                Create a free account
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

