import { useMemo, useState } from 'react';
import { C, FONT_STYLE } from '../constants/tokens';
import { BUSINESS_TYPES, ICONS, COLORS } from '../constants/businessTypes';
import type { BusinessType, DefaultService } from '../constants/businessTypes';
import { signUp } from '../lib/auth';
import { createCompany, updateProfile } from '../lib/db';
import { genId } from '../utils/genId';
import { QmaticLogo } from './QmaticLogo';
import type { PublicPage } from './PublicNav';
import type { StoredQueueService } from '../lib/types';

export interface RegisterResult {
  email: string;
  password: string;
  confirm: string;
  name: string;
  company: string;
  phone: string;
  country: string;
  role: string;
}

interface RegisterPageProps {
  onNavigate: (page: PublicPage) => void;
  onLogin: () => void;
  onComplete: (data: RegisterResult) => void;
}

type Creds = Pick<RegisterResult, 'email' | 'password' | 'confirm'>;
type Details = Pick<RegisterResult, 'name' | 'company' | 'phone' | 'country' | 'role'>;
type ServiceEdit = DefaultService & { active: boolean; providers: string[] };

export function RegisterPage({ onNavigate, onLogin, onComplete }: RegisterPageProps) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [setupStep, setSetupStep] = useState<0 | 1>(0);
  const [creds, setCreds] = useState<Creds>({ email: '', password: '', confirm: '' });
  const [details, setDetails] = useState<Details>({ name: '', company: '', phone: '', country: 'Philippines', role: 'Owner' });
  const [btype, setBtype] = useState<BusinessType | null>(null);
  const [tagline, setTagline] = useState('');
  const [services, setServices] = useState<ServiceEdit[]>([]);
  const [showAddSvc, setShowAddSvc] = useState(false);
  const [newSvc, setNewSvc] = useState({ name: '', icon: '⚙️', color: '#1D6FEB', prefix: 'Q' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const roles = useMemo(() => ['Owner', 'Doctor/Dentist', 'Clinic Manager', 'Admin Staff', 'IT Manager', 'Other'], []);
  const countries = useMemo(() => ['Philippines', 'Indonesia', 'Malaysia', 'Singapore', 'Thailand', 'Vietnam', 'Other'], []);

  function validateStep0() {
    const e: Record<string, string> = {};
    if (!creds.email.includes('@')) e.email = 'Valid email required';
    if (creds.password.length < 8) e.password = 'Minimum 8 characters';
    if (creds.password !== creds.confirm) e.confirm = "Passwords don't match";
    if (!agreed) e.agreed = 'Please accept the terms';
    setErrors(e);
    return Object.keys(e).length === 0;
  }
  function validateStep1() {
    const e: Record<string, string> = {};
    if (!details.name.trim()) e.name = 'Required';
    if (!details.company.trim()) e.company = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    if (!validateStep0()) return;
    setErrors({});
    setStep(1);
  }

  function handleDetailsNext() {
    if (!validateStep1()) return;
    setErrors({});
    setStep(2);
  }

  function selectBusinessType(bt: BusinessType) {
    setBtype(bt);
    setServices(
      bt.defaultServices.length > 0
        ? bt.defaultServices.map((s) => ({ ...s, providers: [`${s.name} Room 1`] }))
        : []
    );
    setSetupStep(1);
  }

  function validateSetup() {
    const e: Record<string, string> = {};
    if (services.filter((s) => s.active).length === 0) e.services = 'Enable at least one service';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function toggleSvc(id: string) {
    setServices((p) => p.map((s) => (s.id === id ? { ...s, active: !s.active } : s)));
  }
  function removeSvc(id: string) {
    setServices((p) => p.filter((s) => s.id !== id));
  }
  function addSvc() {
    if (!newSvc.name.trim()) return;
    setServices((p) => [...p, { ...newSvc, id: genId(), active: true, providers: [`${newSvc.name.trim()} Room 1`] }]);
    setNewSvc({ name: '', icon: '⚙️', color: '#1D6FEB', prefix: 'Q' });
    setShowAddSvc(false);
  }

  async function handleSubmit() {
    if (step === 1) {
      handleDetailsNext();
      return;
    }
    if (step === 2 && !validateSetup()) return;
    setLoading(true);
    setSubmitError(null);
    const { data: signUpData, error: signUpError } = await signUp(creds.email, creds.password, {
      full_name: details.name,
      company: details.company,
      phone: details.phone,
      country: details.country,
      role: details.role,
    });
    if (signUpError) {
      setSubmitError(signUpError.message ?? 'Sign up failed');
      setLoading(false);
      return;
    }
    const user = signUpData?.user;
    if (!user) {
      setSubmitError('Account created but session not available. Please sign in.');
      setLoading(false);
      return;
    }
    const queueServices: StoredQueueService[] = (step === 2 ? services.filter((s) => s.active) : []).map(({ id, name, icon, color, prefix, providers }) => ({
      id,
      name,
      icon,
      color,
      prefix,
      providers,
    }));
    const { data: company, error: companyError } = await createCompany(details.company, user.id, step === 2 && btype ? {
      business_type_id: btype.id,
      tagline: tagline.trim() || undefined,
      queue_services: queueServices,
    } : undefined);
    if (companyError) {
      setSubmitError(companyError.message ?? 'Could not create company');
      setLoading(false);
      return;
    }
    if (company) {
      await updateProfile(user.id, {
        full_name: details.name,
        phone: details.phone,
        country: details.country,
        role: details.role,
        company_id: company.id,
      });
    }
    setLoading(false);
    onComplete({ ...creds, ...details });
  }

  const passStrength = creds.password.length === 0 ? 0 : creds.password.length < 6 ? 1 : creds.password.length < 10 ? 2 : /[A-Z]/.test(creds.password) && /[0-9]/.test(creds.password) ? 4 : 3;
  const strengthColors = ['transparent', '#EF4444', '#D97706', '#EAB308', '#16A34A'];
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];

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
      <div style={{ position: 'absolute', top: '5%', right: '8%', width: 360, height: 360, borderRadius: '50%', background: 'radial-gradient(circle,#0ABFBC14,transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(${C.white}07 1px, transparent 1px)`, backgroundSize: '28px 28px', pointerEvents: 'none' }} />

      <div style={{ padding: '22px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
        <button onClick={() => onNavigate('landing')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
          <QmaticLogo />
        </button>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>
          Already have an account?{' '}
          <button onClick={onLogin} style={{ color: C.teal, fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', fontSize: 13 }} type="button">
            Sign in →
          </button>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px 24px' }}>
        <div className="fade-up" style={{ width: '100%', maxWidth: 480 }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, color: C.white, letterSpacing: '-0.02em', marginBottom: 6 }}>
              {step === 0 ? 'Create your account' : step === 1 ? 'Tell us about yourself' : setupStep === 0 ? 'What kind of business?' : 'Customize your setup'}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 14 }}>
              {step === 0 ? 'Start your 14-day free trial — no credit card needed' : step === 1 ? 'Help us personalize your experience' : setupStep === 0 ? "We'll pre-configure the best queue for you" : 'Add your business details and queue services'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 24, justifyContent: 'center' }}>
            {(['Credentials', 'Details', 'Business'] as const).map((s, i) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: step > i ? C.green : step === i ? C.blue : 'rgba(255,255,255,0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10,
                    fontWeight: 700,
                    color: C.white,
                  }}
                >
                  {step > i ? '✓' : i + 1}
                </div>
                <span style={{ fontSize: 12, color: step === i ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.3)', fontWeight: step === i ? 600 : 400 }}>{s}</span>
                {i < 2 && <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 12 }}>›</span>}
              </div>
            ))}
          </div>

          <div style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, padding: '28px 26px' }}>
            {step === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    { icon: 'G', label: 'Google' },
                    { icon: 'M', label: 'Microsoft' },
                  ].map((s) => (
                    <button
                      key={s.label}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.06)', color: C.white, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
                      type="button"
                    >
                      <span style={{ fontWeight: 900 }}>{s.icon}</span>
                      {s.label}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
                  <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 11 }}>or continue with email</span>
                  <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
                    Email Address <span style={{ color: '#F87171' }}>*</span>
                  </label>
                  <input
                    type="email"
                    value={creds.email}
                    onChange={(e) => setCreds((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@business.com"
                    style={{ width: '100%', padding: '11px 14px', fontSize: 14, border: `2px solid ${errors.email ? '#EF4444' : 'rgba(255,255,255,0.15)'}`, borderRadius: 10, outline: 'none', color: C.white, background: 'rgba(255,255,255,0.08)', boxSizing: 'border-box' }}
                    onFocus={(e) => (e.target.style.borderColor = C.teal)}
                    onBlur={(e) => (e.target.style.borderColor = errors.email ? '#EF4444' : 'rgba(255,255,255,0.15)')}
                  />
                  {errors.email && <div style={{ color: '#FCA5A5', fontSize: 11, marginTop: 3 }}>⚠ {errors.email}</div>}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
                    Password <span style={{ color: '#F87171' }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={creds.password}
                      onChange={(e) => setCreds((p) => ({ ...p, password: e.target.value }))}
                      placeholder="Min. 8 characters"
                      style={{ width: '100%', padding: '11px 42px 11px 14px', fontSize: 14, border: `2px solid ${errors.password ? '#EF4444' : 'rgba(255,255,255,0.15)'}`, borderRadius: 10, outline: 'none', color: C.white, background: 'rgba(255,255,255,0.08)', boxSizing: 'border-box' }}
                      onFocus={(e) => (e.target.style.borderColor = C.teal)}
                      onBlur={(e) => (e.target.style.borderColor = errors.password ? '#EF4444' : 'rgba(255,255,255,0.15)')}
                    />
                    <button onClick={() => setShowPass((p) => !p)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 13 }} type="button">
                      {showPass ? '🙈' : '👁'}
                    </button>
                  </div>
                  {creds.password.length > 0 && (
                    <div style={{ display: 'flex', gap: 4, marginTop: 6, alignItems: 'center' }}>
                      {[1, 2, 3, 4].map((n) => (
                        <div key={n} style={{ flex: 1, height: 3, borderRadius: 2, background: passStrength >= n ? strengthColors[passStrength] : 'rgba(255,255,255,0.1)', transition: 'background 0.3s' }} />
                      ))}
                      <span style={{ fontSize: 10, color: strengthColors[passStrength], fontWeight: 700, minWidth: 40 }}>{strengthLabels[passStrength]}</span>
                    </div>
                  )}
                  {errors.password && <div style={{ color: '#FCA5A5', fontSize: 11, marginTop: 3 }}>⚠ {errors.password}</div>}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
                    Confirm Password <span style={{ color: '#F87171' }}>*</span>
                  </label>
                  <input
                    type="password"
                    value={creds.confirm}
                    onChange={(e) => setCreds((p) => ({ ...p, confirm: e.target.value }))}
                    placeholder="Repeat your password"
                    style={{ width: '100%', padding: '11px 14px', fontSize: 14, border: `2px solid ${errors.confirm ? '#EF4444' : creds.confirm && creds.confirm === creds.password ? '#16A34A' : 'rgba(255,255,255,0.15)'}`, borderRadius: 10, outline: 'none', color: C.white, background: 'rgba(255,255,255,0.08)', boxSizing: 'border-box' }}
                    onFocus={(e) => (e.target.style.borderColor = C.teal)}
                    onBlur={(e) => (e.target.style.borderColor = errors.confirm ? '#EF4444' : creds.confirm && creds.confirm === creds.password ? '#16A34A' : 'rgba(255,255,255,0.15)')}
                  />
                  {errors.confirm && <div style={{ color: '#FCA5A5', fontSize: 11, marginTop: 3 }}>⚠ {errors.confirm}</div>}
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginTop: 2 }}>
                  <button
                    onClick={() => setAgreed((p) => !p)}
                    style={{ width: 18, height: 18, borderRadius: 5, border: `2px solid ${agreed ? C.teal : 'rgba(255,255,255,0.3)'}`, background: agreed ? C.teal : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}
                    type="button"
                  >
                    {agreed && <span style={{ color: C.white, fontSize: 11, fontWeight: 700 }}>✓</span>}
                  </button>
                  <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', lineHeight: 1.5 }}>
                    I agree to Qmatic's <span style={{ color: C.teal, cursor: 'pointer' }}>Terms of Service</span> and{' '}
                    <span style={{ color: C.teal, cursor: 'pointer' }}>Privacy Policy</span>
                  </span>
                </div>
                {errors.agreed && <div style={{ color: '#FCA5A5', fontSize: 11, marginTop: -6 }}>⚠ {errors.agreed}</div>}
                <button onClick={handleNext} style={{ width: '100%', padding: '13px', borderRadius: 11, border: 'none', background: `linear-gradient(135deg,${C.teal},${C.blue})`, color: C.white, fontSize: 15, fontWeight: 700, cursor: 'pointer', boxShadow: `0 4px 20px ${C.teal}44`, marginTop: 4 }} type="button">
                  Continue →
                </button>
              </div>
            )}

            {step === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={{ gridColumn: '1/-1' }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
                      Full Name <span style={{ color: '#F87171' }}>*</span>
                    </label>
                    <input
                      value={details.name}
                      onChange={(e) => setDetails((p) => ({ ...p, name: e.target.value }))}
                      placeholder="John Santos"
                      style={{ width: '100%', padding: '11px 14px', fontSize: 14, border: `2px solid ${errors.name ? '#EF4444' : 'rgba(255,255,255,0.15)'}`, borderRadius: 10, outline: 'none', color: C.white, background: 'rgba(255,255,255,0.08)', boxSizing: 'border-box' }}
                      onFocus={(e) => (e.target.style.borderColor = C.teal)}
                      onBlur={(e) => (e.target.style.borderColor = errors.name ? '#EF4444' : 'rgba(255,255,255,0.15)')}
                    />
                    {errors.name && <div style={{ color: '#FCA5A5', fontSize: 11, marginTop: 3 }}>⚠ {errors.name}</div>}
                  </div>
                  <div style={{ gridColumn: '1/-1' }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
                      Business / Clinic Name <span style={{ color: '#F87171' }}>*</span>
                    </label>
                    <input
                      value={details.company}
                      onChange={(e) => setDetails((p) => ({ ...p, company: e.target.value }))}
                      placeholder="e.g. City Health Clinic"
                      style={{ width: '100%', padding: '11px 14px', fontSize: 14, border: `2px solid ${errors.company ? '#EF4444' : 'rgba(255,255,255,0.15)'}`, borderRadius: 10, outline: 'none', color: C.white, background: 'rgba(255,255,255,0.08)', boxSizing: 'border-box' }}
                      onFocus={(e) => (e.target.style.borderColor = C.teal)}
                      onBlur={(e) => (e.target.style.borderColor = errors.company ? '#EF4444' : 'rgba(255,255,255,0.15)')}
                    />
                    {errors.company && <div style={{ color: '#FCA5A5', fontSize: 11, marginTop: 3 }}>⚠ {errors.company}</div>}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>Your Role</label>
                    <select
                      value={details.role}
                      onChange={(e) => setDetails((p) => ({ ...p, role: e.target.value }))}
                      style={{ width: '100%', padding: '11px 14px', fontSize: 14, border: '2px solid rgba(255,255,255,0.15)', borderRadius: 10, outline: 'none', color: C.white, background: 'rgba(15,25,50,0.9)', boxSizing: 'border-box' }}
                    >
                      {roles.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>Country</label>
                    <select
                      value={details.country}
                      onChange={(e) => setDetails((p) => ({ ...p, country: e.target.value }))}
                      style={{ width: '100%', padding: '11px 14px', fontSize: 14, border: '2px solid rgba(255,255,255,0.15)', borderRadius: 10, outline: 'none', color: C.white, background: 'rgba(15,25,50,0.9)', boxSizing: 'border-box' }}
                    >
                      {countries.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div style={{ gridColumn: '1/-1' }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
                      Phone Number <span style={{ color: 'rgba(255,255,255,0.3)', fontWeight: 400 }}>(optional)</span>
                    </label>
                    <input
                      type="tel"
                      value={details.phone}
                      onChange={(e) => setDetails((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="+63 917 123 4567"
                      style={{ width: '100%', padding: '11px 14px', fontSize: 14, border: '2px solid rgba(255,255,255,0.15)', borderRadius: 10, outline: 'none', color: C.white, background: 'rgba(255,255,255,0.08)', boxSizing: 'border-box' }}
                      onFocus={(e) => (e.target.style.borderColor = C.teal)}
                      onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.15)')}
                    />
                  </div>
                </div>
                {submitError && <div style={{ color: '#FCA5A5', fontSize: 11 }}>⚠ {submitError}</div>}
                <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                  <button onClick={() => setStep(0)} style={{ flex: 1, padding: '12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }} type="button">
                    ← Back
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    style={{ flex: 2, padding: '12px', borderRadius: 10, border: 'none', background: loading ? C.g500 : `linear-gradient(135deg,${C.teal},${C.blue})`, color: C.white, fontSize: 14, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                    type="button"
                  >
                    {loading ? (
                      <>
                        <div style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: C.white, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                        Creating account...
                      </>
                    ) : (
                      'Continue →'
                    )}
                  </button>
                </div>
              </div>
            )}

            {step === 2 && setupStep === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                  {BUSINESS_TYPES.map((bt) => (
                    <button
                      key={bt.id}
                      type="button"
                      onClick={() => selectBusinessType(bt)}
                      style={{ background: 'rgba(255,255,255,0.06)', border: '2px solid rgba(255,255,255,0.15)', borderRadius: 12, padding: '16px 12px', cursor: 'pointer', textAlign: 'center', color: C.white, transition: 'all 0.18s' }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = bt.color; e.currentTarget.style.background = bt.color + '22'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                    >
                      <div style={{ fontSize: 28, marginBottom: 6 }}>{bt.icon}</div>
                      <div style={{ fontSize: 12, fontWeight: 700 }}>{bt.label}</div>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', lineHeight: 1.3 }}>{bt.desc}</div>
                    </button>
                  ))}
                </div>
                <button onClick={() => setStep(1)} style={{ alignSelf: 'flex-start', padding: '8px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: 'rgba(255,255,255,0.7)', fontSize: 12, cursor: 'pointer' }} type="button">← Back</button>
              </div>
            )}

            {step === 2 && setupStep === 1 && btype && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ background: btype.color + '18', borderRadius: 12, padding: 14, border: `1px solid ${btype.color}40` }}>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>Business name (from previous step)</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: C.white }}>{details.company || 'Your business'}</div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>Tagline <span style={{ color: 'rgba(255,255,255,0.3)' }}>(optional)</span></label>
                  <input
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g. Your health is our priority"
                    style={{ width: '100%', padding: '11px 14px', fontSize: 14, border: '2px solid rgba(255,255,255,0.15)', borderRadius: 10, outline: 'none', color: C.white, background: 'rgba(255,255,255,0.08)', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Queue services</label>
                    <button type="button" onClick={() => setShowAddSvc(!showAddSvc)} style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: C.teal, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>+ Add</button>
                  </div>
                  {errors.services && <div style={{ color: '#FCA5A5', fontSize: 11, marginBottom: 6 }}>⚠ {errors.services}</div>}
                  {showAddSvc && (
                    <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: 12, marginBottom: 10 }}>
                      <input value={newSvc.name} onChange={(e) => setNewSvc((p) => ({ ...p, name: e.target.value }))} placeholder="Service name" style={{ width: '100%', padding: '8px 12px', fontSize: 13, border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, outline: 'none', color: C.white, background: 'rgba(255,255,255,0.08)', boxSizing: 'border-box', marginBottom: 8 }} />
                      <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                        <input value={newSvc.prefix} onChange={(e) => setNewSvc((p) => ({ ...p, prefix: e.target.value.slice(0, 2).toUpperCase() }))} placeholder="Prefix" style={{ width: 48, padding: 6, fontSize: 13, border: '1px solid rgba(255,255,255,0.2)', borderRadius: 6, outline: 'none', color: C.white, background: 'rgba(255,255,255,0.08)', textAlign: 'center' }} />
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>{ICONS.slice(0, 10).map((ico) => (
                          <button key={ico} type="button" onClick={() => setNewSvc((p) => ({ ...p, icon: ico }))} style={{ fontSize: 14, padding: 4, borderRadius: 4, border: `2px solid ${newSvc.icon === ico ? btype.color : 'transparent'}`, background: newSvc.icon === ico ? btype.color + '44' : 'transparent', cursor: 'pointer' }}>{ico}</button>
                        ))}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>{COLORS.slice(0, 8).map((c) => (
                        <button key={c} type="button" onClick={() => setNewSvc((p) => ({ ...p, color: c }))} style={{ width: 22, height: 22, borderRadius: '50%', background: c, border: `2px solid ${newSvc.color === c ? C.white : 'transparent'}`, cursor: 'pointer' }} />
                      ))}</div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button type="button" onClick={addSvc} disabled={!newSvc.name.trim()} style={{ flex: 1, padding: '8px', borderRadius: 8, border: 'none', background: C.teal, color: C.white, fontSize: 12, fontWeight: 600, cursor: newSvc.name.trim() ? 'pointer' : 'not-allowed' }}>Add</button>
                        <button type="button" onClick={() => setShowAddSvc(false)} style={{ flex: 1, padding: '8px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.3)', background: 'transparent', color: 'rgba(255,255,255,0.8)', fontSize: 12, cursor: 'pointer' }}>Cancel</button>
                      </div>
                    </div>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
                    {services.map((svc) => (
                      <div key={svc.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 8, background: svc.active ? svc.color + '22' : 'rgba(255,255,255,0.06)', border: `2px solid ${svc.active ? svc.color + '50' : 'rgba(255,255,255,0.1)'}` }}>
                        <div style={{ width: 28, height: 28, borderRadius: 6, background: svc.color + '44', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{svc.icon}</div>
                        <div style={{ flex: 1, fontSize: 12, fontWeight: 600, color: C.white }}>{svc.name}</div>
                        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>{svc.prefix}</span>
                        <button type="button" onClick={() => removeSvc(svc.id)} style={{ width: 22, height: 22, borderRadius: 5, border: 'none', background: '#EF444433', color: C.white, fontSize: 11, cursor: 'pointer' }}>🗑</button>
                        <button type="button" onClick={() => toggleSvc(svc.id)} style={{ width: 34, height: 18, borderRadius: 9, border: 'none', cursor: 'pointer', background: svc.active ? svc.color : 'rgba(255,255,255,0.3)', position: 'relative' }}>
                          <div style={{ width: 12, height: 12, borderRadius: '50%', background: C.white, position: 'absolute', top: 3, left: svc.active ? 19 : 3, transition: 'left 0.2s' }} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{services.filter((s) => s.active).length} of {services.length} active</div>
                </div>
                {submitError && <div style={{ color: '#FCA5A5', fontSize: 11 }}>⚠ {submitError}</div>}
                <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                  <button type="button" onClick={() => setSetupStep(0)} style={{ flex: 1, padding: '12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>← Change type</button>
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    style={{ flex: 2, padding: '12px', borderRadius: 10, border: 'none', background: loading ? C.g500 : `linear-gradient(135deg,${C.teal},${C.blue})`, color: C.white, fontSize: 14, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                    type="button"
                  >
                    {loading ? (
                      <>
                        <div style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: C.white, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                        Creating account...
                      </>
                    ) : (
                      'Create Account 🚀'
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

