import { useState } from 'react';
import { FONT_STYLE } from '../constants/tokens';
import { C } from '../constants/tokens';
import { PLANS, type Plan } from '../constants/plans';
import { QmaticLogo } from './QmaticLogo';
import { Badge } from './Badge';
import { PublicFooter } from './PublicFooter';
import { PublicNav, type PublicPage } from './PublicNav';

interface PricingPageProps {
  onSelect: (plan: Plan, billing: 'monthly' | 'yearly') => void;
  onNavigate?: (page: PublicPage) => void;
  onLogin?: () => void;
  onGetStarted?: () => void;
}

export function PricingPage({ onSelect, onNavigate, onLogin, onGetStarted }: PricingPageProps) {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const nav = onNavigate ?? (() => {});
  const showPublicNav = Boolean(onNavigate && onLogin && onGetStarted);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #F0F7FF, #FAFAFA 50%, #F5F3FF)', padding: showPublicNav ? undefined : '0 24px 80px', fontFamily: "'DM Sans',sans-serif" }}>
      <style>{FONT_STYLE}</style>
      {showPublicNav ? (
        <PublicNav activePage="pricing" onNavigate={nav} onLogin={onLogin!} onGetStarted={onGetStarted!} />
      ) : (
        <div style={{ padding: '20px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 1100, margin: '0 auto 56px' }}>
          <QmaticLogo dark />
          <Badge color={C.blue}>STEP 1 OF 3 · CHOOSE PLAN</Badge>
        </div>
      )}

      <div style={{ textAlign: 'center', marginBottom: 48, paddingTop: showPublicNav ? 120 : undefined, paddingLeft: showPublicNav ? 24 : undefined, paddingRight: showPublicNav ? 24 : undefined }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(30px,5vw,52px)', fontWeight: 800, color: C.ink, letterSpacing: '-0.04em', marginBottom: 12 }}>
          Simple, transparent pricing
        </h1>
        <p style={{ color: C.g500, fontSize: 17, marginBottom: 28 }}>Start free for 14 days. No credit card required.</p>
        <div style={{ display: 'inline-flex', background: C.g100, borderRadius: 12, padding: 4, gap: 2 }}>
          {(['monthly', 'yearly'] as const).map((b) => (
            <button
              key={b}
              onClick={() => setBilling(b)}
              style={{
                padding: '8px 20px',
                borderRadius: 9,
                border: 'none',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 600,
                background: billing === b ? C.white : 'transparent',
                color: billing === b ? C.ink : C.g400,
                boxShadow: billing === b ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s',
              }}
            >
              {b === 'monthly' ? 'Monthly' : 'Yearly'}
              {b === 'yearly' && <span style={{ color: C.green, fontSize: 11, marginLeft: 6 }}>Save 20%</span>}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1080, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, paddingLeft: showPublicNav ? 24 : undefined, paddingRight: showPublicNav ? 24 : undefined }}>
        {PLANS.map((plan, i) => (
          <div
            key={plan.id}
            className={`fade-up-d${i}`}
            style={{
              background: plan.popular ? `linear-gradient(160deg, ${plan.color}, ${plan.color}dd)` : C.white,
              borderRadius: 20,
              padding: 32,
              border: plan.popular ? 'none' : `2px solid ${plan.popular ? plan.color : C.g200}`,
              boxShadow: plan.popular ? `0 20px 60px ${plan.color}44` : '0 2px 12px rgba(0,0,0,0.06)',
              position: 'relative',
              transform: plan.popular ? 'scale(1.03)' : 'none',
            }}
          >
            {plan.badge && (
              <div
                style={{
                  position: 'absolute',
                  top: -12,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: plan.popular ? '#FCD34D' : '#C4B5FD',
                  color: plan.popular ? '#78350F' : '#4C1D95',
                  fontSize: 10,
                  fontWeight: 800,
                  padding: '4px 14px',
                  borderRadius: 20,
                  whiteSpace: 'nowrap',
                  letterSpacing: '0.06em',
                }}
              >
                {plan.badge}
              </div>
            )}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: plan.popular ? C.white : C.ink, fontFamily: "'Syne',sans-serif", marginBottom: 4 }}>{plan.name}</div>
              <div style={{ fontSize: 12, color: plan.popular ? 'rgba(255,255,255,0.7)' : C.g500, marginBottom: 16 }}>{plan.desc}</div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4 }}>
                <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 46, fontWeight: 800, color: plan.popular ? C.white : C.ink, letterSpacing: '-0.03em' }}>
                  ${billing === 'monthly' ? plan.price.monthly : plan.price.yearly}
                </span>
                <span style={{ color: plan.popular ? 'rgba(255,255,255,0.6)' : C.g400, fontSize: 14, marginBottom: 8 }}>/mo</span>
              </div>
              {billing === 'yearly' && (
                <div style={{ color: plan.popular ? 'rgba(255,255,255,0.7)' : C.green, fontSize: 12, fontWeight: 600 }}>
                  Billed ${plan.price.yearly * 12}/year
                </div>
              )}
            </div>

            <button
              onClick={() => onSelect(plan, billing)}
              style={{
                width: '100%',
                padding: 13,
                borderRadius: 12,
                border: 'none',
                cursor: 'pointer',
                background: plan.popular ? C.white : plan.color,
                color: plan.popular ? plan.color : C.white,
                fontSize: 15,
                fontWeight: 700,
                marginBottom: 24,
                transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              {plan.id === 'starter' ? 'Start Free Trial' : 'Get Started →'}
            </button>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {plan.features.map((f, j) => (
                <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: plan.popular ? 'rgba(255,255,255,0.9)' : C.g700 }}>
                  <span style={{ color: plan.popular ? 'rgba(255,255,255,0.8)' : C.green, fontSize: 15 }}>✓</span>
                  {f}
                </div>
              ))}
              {plan.limits.map((l, j) => (
                <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: plan.popular ? 'rgba(255,255,255,0.4)' : C.g400 }}>
                  <span style={{ fontSize: 14 }}>–</span>
                  {l}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center', marginTop: 40, color: C.g400, fontSize: 13, paddingLeft: showPublicNav ? 24 : undefined, paddingRight: showPublicNav ? 24 : undefined, paddingBottom: showPublicNav ? 20 : undefined }}>
        All plans include a 14-day free trial. No credit card required to start.
      </div>

      {showPublicNav && <PublicFooter onNavigate={nav} />}
    </div>
  );
}
