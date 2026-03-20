import { FONT_STYLE } from '../constants/tokens';
import { C } from '../constants/tokens';
import { Btn } from './Btn';
import { Badge } from './Badge';
import { PublicFooter } from './PublicFooter';
import { PublicNav, type PublicPage } from './PublicNav';

interface LandingPageProps {
  onNavigate?: (page: PublicPage) => void;
  onLogin?: () => void;
  onGetStarted: () => void;
}

const features = [
  { icon: '📱', title: 'Smart Kiosk', desc: 'Touch-friendly self-service kiosk for walk-ins. Large buttons, minimal typing.' },
  { icon: '🖥️', title: 'Staff Dashboard', desc: 'Real-time queue control. Call next, skip, recall, mark done — all in one click.' },
  { icon: '📺', title: 'Waiting Room TV', desc: 'High-contrast display for any screen. Patients always know where they stand.' },
  { icon: '⚙️', title: 'Custom Services', desc: 'Clinic, dental, restaurant, bank — configure any business type in minutes.' },
  { icon: '📊', title: 'Live Analytics', desc: 'Track served patients, wait times, and queue performance at a glance.' },
  { icon: '🔔', title: 'Smart Notifications', desc: "Optional SMS/email updates when a patient's turn is approaching." },
];

const testimonials = [
  { name: 'Dr. Ana Reyes', role: 'City Health Clinic', avatar: '👩‍⚕️', text: 'Qmatic cut our waiting room chaos in half. Patients are calmer, staff is less stressed.' },
  { name: 'Mark Santos', role: 'Bright Smile Dental', avatar: '🦷', text: 'Setup took 10 minutes. The kiosk screen is so clean our patients love it.' },
  { name: 'Jess Lim', role: 'Metro Government Office', avatar: '🏛️', text: 'We manage 6 service counters effortlessly. The TV display is crystal clear.' },
];

const stats = [
  { val: '2,400+', label: 'Businesses' },
  { val: '98%', label: 'Uptime' },
  { val: '4.9★', label: 'Rating' },
  { val: '1.2M+', label: 'Tickets/month' },
];

export function LandingPage({ onNavigate, onLogin, onGetStarted }: LandingPageProps) {
  const nav = onNavigate ?? (() => {});
  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", background: C.white }}>
      <style>{FONT_STYLE}</style>
      <PublicNav activePage="landing" onNavigate={nav} onLogin={onLogin ?? onGetStarted} onGetStarted={onGetStarted} darkHero />

      <div
        style={{
          minHeight: '100vh',
          background: `linear-gradient(145deg, ${C.ink} 0%, #0D1B3E 50%, #0A2045 100%)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '120px 24px 80px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', top: '15%', left: '8%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, #1D6FEB18, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '5%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, #0ABFBC12, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(${C.white}0A 1px, transparent 1px)`, backgroundSize: '32px 32px', pointerEvents: 'none' }} />

        <div
          className="fade-up"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(29,111,235,0.15)',
            border: '1px solid rgba(29,111,235,0.3)',
            borderRadius: 30,
            padding: '6px 16px 6px 8px',
            marginBottom: 28,
          }}
        >
          <span style={{ background: C.teal, color: C.white, fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, letterSpacing: '0.06em' }}>NEW</span>
          <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13 }}>Multi-counter support now live</span>
        </div>
        <h1
          className="fade-up-d1"
          style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(40px,6vw,76px)', fontWeight: 800, color: C.white, lineHeight: 1.06, letterSpacing: '-0.04em', maxWidth: 860, marginBottom: 24 }}
        >
          The smarter way to
          <br />
          <span style={{ background: 'linear-gradient(90deg, #1D6FEB, #0ABFBC)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>manage your queue</span>
        </h1>
        <p className="fade-up-d2" style={{ color: 'rgba(255,255,255,0.6)', fontSize: 'clamp(16px,2vw,20px)', maxWidth: 560, lineHeight: 1.7, marginBottom: 40 }}>
          Qmatic gives clinics, restaurants, banks, and government offices a beautiful, real-time queue system — up and running in under 10 minutes.
        </p>
        <div className="fade-up-d3" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Btn size="lg" variant="primary" onClick={onGetStarted}>
            Start Free Trial →
          </Btn>
          <Btn size="lg" variant="white" sx={{ color: C.ink }} onClick={onGetStarted}>
            View Demo
          </Btn>
        </div>
        <p className="fade-up-d4" style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13, marginTop: 18 }}>
          No credit card required · 14-day free trial · Cancel anytime
        </p>

        <div
          className="float fade-up-d4"
          style={{ marginTop: 56, width: '100%', maxWidth: 700, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, padding: 20, backdropFilter: 'blur(8px)' }}
        >
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 2, background: 'rgba(29,111,235,0.2)', borderRadius: 12, padding: '16px 20px', border: '1px solid rgba(29,111,235,0.3)' }}>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', marginBottom: 8 }}>🔊 NOW SERVING</div>
              <div style={{ color: C.teal, fontSize: 42, fontWeight: 900, letterSpacing: '-0.03em' }}>A023</div>
              <div style={{ color: C.white, fontSize: 16, marginTop: 4 }}>John Santos</div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 2 }}>Consultation · Room 1</div>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {['A024 – Maria', 'A025 – David', 'A026 – Priya'].map((t, i) => (
                <div key={i} style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 8, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: i === 0 ? C.amber : 'rgba(255,255,255,0.3)', fontSize: 13, fontWeight: 700 }}>{t.split('–')[0]}</span>
                  <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>{t.split('–')[1]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ background: C.ink, padding: '40px 24px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 0 }}>
          {stats.map((s, i) => (
            <div key={i} style={{ textAlign: 'center', padding: 12, borderRight: i < 3 ? '1px solid rgba(255,255,255,0.08)' : 'none' }}>
              <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 32, fontWeight: 800, color: C.white }}>{s.val}</div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '96px 24px', background: C.g50 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <Badge color={C.blue}>FEATURES</Badge>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(28px,4vw,44px)', fontWeight: 800, color: C.ink, marginTop: 12, letterSpacing: '-0.03em' }}>
              Everything you need to run
              <br />a world-class queue
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 }}>
            {features.map((f, i) => (
              <div
                key={i}
                style={{
                  background: C.white,
                  borderRadius: 16,
                  padding: '28px 24px',
                  border: `1px solid ${C.g200}`,
                  transition: 'all 0.2s',
                  cursor: 'default',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = `0 12px 40px ${C.blue}18`;
                  e.currentTarget.style.borderColor = C.blue + '44';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.borderColor = C.g200;
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 14 }}>{f.icon}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: C.ink, marginBottom: 8 }}>{f.title}</div>
                <div style={{ fontSize: 14, color: C.g500, lineHeight: 1.6 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '96px 24px', background: C.white }}>
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <Badge color={C.teal}>HOW IT WORKS</Badge>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(26px,4vw,42px)', fontWeight: 800, color: C.ink, marginTop: 12, marginBottom: 56, letterSpacing: '-0.03em' }}>
            Up and running in 4 steps
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 0, position: 'relative' }}>
            <div style={{ position: 'absolute', top: 28, left: '12.5%', right: '12.5%', height: 2, background: `linear-gradient(90deg, ${C.blue}, ${C.teal})`, zIndex: 0 }} />
            {['Choose a plan', 'Pick business type', 'Set up services', 'Go live!'].map((step, i) => (
              <div key={i} style={{ textAlign: 'center', padding: '0 16px', position: 'relative', zIndex: 1 }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    background: `linear-gradient(135deg, ${C.blue}, ${C.teal})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                    boxShadow: `0 4px 20px ${C.blue}44`,
                  }}
                >
                  <span style={{ color: C.white, fontSize: 20, fontWeight: 800 }}>{i + 1}</span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.ink, marginBottom: 6 }}>{step}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '80px 24px', background: C.g50 }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <Badge color={C.green}>TESTIMONIALS</Badge>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(24px,3.5vw,38px)', fontWeight: 800, color: C.ink, marginTop: 12, letterSpacing: '-0.03em' }}>
              Loved by businesses everywhere
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 }}>
            {testimonials.map((t, i) => (
              <div key={i} style={{ background: C.white, borderRadius: 16, padding: 28, border: `1px solid ${C.g200}` }}>
                <div style={{ fontSize: 22, marginBottom: 14 }}>{'★★★★★'}</div>
                <p style={{ fontSize: 14, color: C.g600, lineHeight: 1.7, marginBottom: 20 }}>"{t.text}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: C.blueL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{t.avatar}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: C.ink }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: C.g400 }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '96px 24px', background: `linear-gradient(135deg, ${C.ink}, #0D1B3E)`, textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(${C.white}06 1px, transparent 1px)`, backgroundSize: '28px 28px' }} />
        <div style={{ position: 'relative' }}>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(28px,4vw,50px)', fontWeight: 800, color: C.white, marginBottom: 16, letterSpacing: '-0.03em' }}>
            Ready to transform your
            <br />waiting room?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 17, marginBottom: 36 }}>Join 2,400+ businesses already using Qmatic.</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Btn size="lg" variant="primary" onClick={onGetStarted}>
              Get Started Free →
            </Btn>
            <Btn size="lg" variant="white" sx={{ color: C.ink }} onClick={() => nav('pricing')}>
              View Pricing
            </Btn>
          </div>
        </div>
      </div>

      <PublicFooter onNavigate={nav} />
    </div>
  );
}
