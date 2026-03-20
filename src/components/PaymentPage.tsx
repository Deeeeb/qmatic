import { useState } from 'react';
import { FONT_STYLE } from '../constants/tokens';
import { C } from '../constants/tokens';
import { type Plan } from '../constants/plans';
import type { AccountForm } from './AccountPage';
import { QmaticLogo } from './QmaticLogo';
import { Badge } from './Badge';

interface PaymentPageProps {
  plan: Plan;
  billing: 'monthly' | 'yearly';
  account: AccountForm;
  onSuccess: () => void;
}

interface CardForm {
  number: string;
  name: string;
  expiry: string;
  cvv: string;
}

function formatCard(v: string): string {
  return v
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();
}
function formatExpiry(v: string): string {
  v = v.replace(/\D/g, '').slice(0, 4);
  return v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v;
}

export function PaymentPage({ plan, billing, account: _account, onSuccess }: PaymentPageProps) {
  const [card, setCard] = useState<CardForm>({ number: '', name: '', expiry: '', cvv: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof CardForm, string>>>({});
  const [processing, setProcessing] = useState(false);
  const setC = (k: keyof CardForm, v: string) => setCard((p) => ({ ...p, [k]: v }));

  function validate() {
    const e: Partial<Record<keyof CardForm, string>> = {};
    if (card.number.replace(/\s/g, '').length < 16) e.number = 'Enter a valid card number';
    if (!card.name.trim()) e.name = 'Required';
    if (card.expiry.length < 5) e.expiry = 'Enter valid expiry';
    if (card.cvv.length < 3) e.cvv = 'Invalid CVV';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handlePay() {
    if (!validate()) return;
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onSuccess();
    }, 2000);
  }

  const price = billing === 'monthly' ? plan.price.monthly : plan.price.yearly;
  const total = billing === 'monthly' ? price : price * 12;

  const cardFields: { key: keyof CardForm; label: string; placeholder: string; format: (v: string) => string }[] = [
    { key: 'number', label: 'Card Number', placeholder: '1234 5678 9012 3456', format: formatCard },
    { key: 'name', label: 'Cardholder Name', placeholder: 'John Santos', format: (v) => v },
  ];
  const cardFields2: { key: keyof CardForm; label: string; placeholder: string; format: (v: string) => string }[] = [
    { key: 'expiry', label: 'Expiry', placeholder: 'MM/YY', format: formatExpiry },
    { key: 'cvv', label: 'CVV', placeholder: '•••', format: (v) => v.replace(/\D/g, '').slice(0, 4) },
  ];

  return (
    <div style={{ minHeight: '100vh', background: C.g50, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', fontFamily: "'DM Sans',sans-serif" }}>
      <style>{FONT_STYLE}</style>
      <div style={{ width: '100%', maxWidth: 760 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <QmaticLogo dark />
          <div style={{ marginTop: 8 }}>
            <Badge color={C.blue}>STEP 3 OF 3 · PAYMENT</Badge>
          </div>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 26, fontWeight: 800, color: C.ink, marginTop: 16, letterSpacing: '-0.02em' }}>Complete your subscription</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 20 }}>
          <div style={{ background: C.white, borderRadius: 20, padding: 28, boxShadow: '0 2px 16px rgba(0,0,0,0.07)', border: `1px solid ${C.g100}` }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.g800, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>💳 Payment Details</div>

            <div
              style={{
                background: `linear-gradient(135deg, ${plan.color}, ${plan.color}88)`,
                borderRadius: 14,
                padding: '20px 22px',
                marginBottom: 22,
                position: 'relative',
                overflow: 'hidden',
                minHeight: 130,
              }}
            >
              <div style={{ position: 'absolute', top: -20, right: -20, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
              <div style={{ position: 'absolute', bottom: -30, left: 30, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginBottom: 12 }}>CREDIT / DEBIT CARD</div>
              <div style={{ color: C.white, fontSize: 20, fontWeight: 600, letterSpacing: '0.15em', marginBottom: 14, fontVariantNumeric: 'tabular-nums' }}>
                {card.number || '•••• •••• •••• ••••'}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 9, textTransform: 'uppercase' }}>Name</div>
                  <div style={{ color: C.white, fontSize: 13, fontWeight: 600 }}>{card.name || 'YOUR NAME'}</div>
                </div>
                <div>
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 9, textTransform: 'uppercase' }}>Expires</div>
                  <div style={{ color: C.white, fontSize: 13, fontWeight: 600 }}>{card.expiry || 'MM/YY'}</div>
                </div>
              </div>
            </div>

            {cardFields.map((f) => (
              <div key={f.key} style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.g600, marginBottom: 6 }}>{f.label}</label>
                <input
                  value={card[f.key]}
                  onChange={(e) => setC(f.key, f.format(e.target.value))}
                  placeholder={f.placeholder}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    fontSize: 14,
                    border: `2px solid ${errors[f.key] ? C.red : C.g200}`,
                    borderRadius: 10,
                    outline: 'none',
                    color: C.ink,
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = plan.color)}
                  onBlur={(e) => (e.target.style.borderColor = errors[f.key] ? C.red : C.g200)}
                />
                {errors[f.key] && <div style={{ color: C.red, fontSize: 11, marginTop: 3 }}>⚠ {errors[f.key]}</div>}
              </div>
            ))}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              {cardFields2.map((f) => (
                <div key={f.key}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.g600, marginBottom: 6 }}>{f.label}</label>
                  <input
                    value={card[f.key]}
                    onChange={(e) => setC(f.key, f.format(e.target.value))}
                    placeholder={f.placeholder}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      fontSize: 14,
                      border: `2px solid ${errors[f.key] ? C.red : C.g200}`,
                      borderRadius: 10,
                      outline: 'none',
                      color: C.ink,
                      boxSizing: 'border-box',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = plan.color)}
                    onBlur={(e) => (e.target.style.borderColor = errors[f.key] ? C.red : C.g200)}
                  />
                  {errors[f.key] && <div style={{ color: C.red, fontSize: 11, marginTop: 3 }}>⚠ {errors[f.key]}</div>}
                </div>
              ))}
            </div>

            <button
              onClick={handlePay}
              disabled={processing}
              style={{
                width: '100%',
                padding: 14,
                borderRadius: 12,
                border: 'none',
                background: processing ? C.g300 : `linear-gradient(135deg, ${plan.color}, ${plan.color}cc)`,
                color: C.white,
                fontSize: 15,
                fontWeight: 700,
                cursor: processing ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              {processing ? (
                <>
                  <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: C.white, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Processing...
                </>
              ) : (
                `🔒 Pay $${total} ${billing === 'monthly' ? '/mo' : '/yr'}`
              )}
            </button>
            <div style={{ textAlign: 'center', fontSize: 11, color: C.g400, marginTop: 10 }}>🔒 256-bit SSL encrypted. Your data is safe.</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: C.white, borderRadius: 16, padding: 22, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: `1px solid ${C.g100}` }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.g800, marginBottom: 16 }}>Order Summary</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: C.g600 }}>{plan.name} Plan</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: C.ink }}>${price}/mo</span>
              </div>
              {billing === 'yearly' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 13, color: C.green }}>Annual discount (20%)</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: C.green }}>-${(plan.price.monthly - plan.price.yearly) * 12}/yr</span>
                </div>
              )}
              <div style={{ borderTop: `1px solid ${C.g100}`, marginTop: 12, paddingTop: 12, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: C.ink }}>Total {billing === 'yearly' ? 'today' : '/month'}</span>
                <span style={{ fontSize: 16, fontWeight: 800, color: plan.color }}>${total}</span>
              </div>
            </div>

            <div style={{ background: C.white, borderRadius: 16, padding: 22, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: `1px solid ${C.g100}` }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.g800, marginBottom: 14 }}>What's included</div>
              {plan.features.map((f, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: C.g600, marginBottom: 8 }}>
                  <span style={{ color: C.green }}>✓</span>
                  {f}
                </div>
              ))}
            </div>

            <div style={{ background: C.blueL, borderRadius: 12, padding: 14, border: `1px solid ${C.blue}28` }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.blue, marginBottom: 4 }}>🎁 14-Day Free Trial</div>
              <div style={{ fontSize: 11, color: C.g600 }}>You won't be charged until your trial ends. Cancel anytime.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
