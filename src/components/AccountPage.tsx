import { useState } from 'react';
import { FONT_STYLE } from '../constants/tokens';
import { C } from '../constants/tokens';
import { type Plan } from '../constants/plans';
import { QmaticLogo } from './QmaticLogo';
import { Badge } from './Badge';

export interface AccountForm {
  name: string;
  email: string;
  password: string;
  confirm: string;
}

interface AccountPageProps {
  plan: Plan;
  billing: 'monthly' | 'yearly';
  onNext: (form: AccountForm) => void;
}

const FIELDS = [
  { key: 'name' as const, label: 'Full Name', placeholder: 'John Santos', type: 'text' },
  { key: 'email' as const, label: 'Email Address', placeholder: 'john@clinic.com', type: 'email' },
  { key: 'password' as const, label: 'Password', placeholder: 'Min. 6 characters', type: 'password' },
  { key: 'confirm' as const, label: 'Confirm Password', placeholder: 'Repeat your password', type: 'password' },
];

export function AccountPage({ plan, billing, onNext }: AccountPageProps) {
  const [form, setForm] = useState<AccountForm>({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof AccountForm, string>>>({});
  const set = (k: keyof AccountForm, v: string) => setForm((p) => ({ ...p, [k]: v }));

  function validate() {
    const e: Partial<Record<keyof AccountForm, string>> = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.email.includes('@')) e.email = 'Valid email required';
    if (form.password.length < 6) e.password = 'Min 6 characters';
    if (form.password !== form.confirm) e.confirm = "Passwords don't match";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  return (
    <div style={{ minHeight: '100vh', background: C.g50, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', fontFamily: "'DM Sans',sans-serif" }}>
      <style>{FONT_STYLE}</style>
      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <QmaticLogo dark />
          <div style={{ marginTop: 8 }}>
            <Badge color={C.blue}>STEP 2 OF 3 · CREATE ACCOUNT</Badge>
          </div>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, color: C.ink, marginTop: 16, letterSpacing: '-0.02em' }}>Create your account</h2>
        </div>

        <div
          style={{
            background: `linear-gradient(135deg, ${plan.color}18, ${plan.color}08)`,
            border: `1px solid ${plan.color}30`,
            borderRadius: 12,
            padding: '12px 16px',
            marginBottom: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: 12, color: C.g500 }}>Selected plan</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.ink }}>
              {plan.name} · ${billing === 'monthly' ? plan.price.monthly : plan.price.yearly}/mo
            </div>
          </div>
          <Badge color={plan.color}>{billing.toUpperCase()}</Badge>
        </div>

        <div style={{ background: C.white, borderRadius: 20, padding: 32, boxShadow: '0 2px 20px rgba(0,0,0,0.07)', border: `1px solid ${C.g100}` }}>
          {FIELDS.map((field) => (
            <div key={field.key} style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: C.g700, marginBottom: 7 }}>
                {field.label} <span style={{ color: C.red }}>*</span>
              </label>
              <input
                type={field.type}
                value={form[field.key]}
                onChange={(e) => set(field.key, e.target.value)}
                placeholder={field.placeholder}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  fontSize: 14,
                  border: `2px solid ${errors[field.key] ? C.red : C.g200}`,
                  borderRadius: 10,
                  outline: 'none',
                  color: C.ink,
                  background: C.white,
                  boxSizing: 'border-box',
                }}
                onFocus={(e) => (e.target.style.borderColor = plan.color)}
                onBlur={(e) => (e.target.style.borderColor = errors[field.key] ? C.red : C.g200)}
              />
              {errors[field.key] && (
                <div style={{ color: C.red, fontSize: 11, marginTop: 4 }}>⚠ {errors[field.key]}</div>
              )}
            </div>
          ))}
          <button
            onClick={() => {
              if (validate()) onNext(form);
            }}
            style={{
              width: '100%',
              padding: 14,
              borderRadius: 12,
              border: 'none',
              background: `linear-gradient(135deg, ${plan.color}, ${plan.color}cc)`,
              color: C.white,
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
              marginTop: 4,
            }}
          >
            Continue to Payment →
          </button>
          <p style={{ textAlign: 'center', fontSize: 12, color: C.g400, marginTop: 14 }}>By continuing, you agree to our Terms of Service and Privacy Policy.</p>
        </div>
      </div>
    </div>
  );
}
