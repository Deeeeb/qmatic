import { C, FONT_STYLE } from '../constants/tokens';
import { Badge } from './Badge';
import { Btn } from './Btn';
import { PublicFooter } from './PublicFooter';
import { PublicNav, type PublicPage } from './PublicNav';

interface AboutPageProps {
  onNavigate: (page: PublicPage) => void;
  onLogin: () => void;
  onGetStarted: () => void;
}

export function AboutPage({ onNavigate, onLogin, onGetStarted }: AboutPageProps) {
  const team = [
    {
      name: 'Carlos Mendez',
      role: 'CEO & Co-founder',
      avatar: '👨‍💼',
      bio: "10+ years in healthcare IT. Founded Qmatic after watching his mother wait 3 hours at a rural clinic.",
    },
    {
      name: 'Sophia Tan',
      role: 'CTO & Co-founder',
      avatar: '👩‍💻',
      bio: "Former engineer at Grab and Shopee. Obsessed with building software that actually works for everyone.",
    },
    {
      name: 'James Villanueva',
      role: 'Head of Design',
      avatar: '🎨',
      bio: 'Designs that put patients first. Previously led UX at a top telemedicine startup.',
    },
    {
      name: 'Mia Santos',
      role: 'Head of Growth',
      avatar: '📈',
      bio: 'Helped 3 SaaS startups hit $1M ARR. Passionate about making healthcare tech accessible.',
    },
  ];
  const values = [
    { icon: '🎯', title: 'Simplicity First', desc: "Every feature must be immediately understandable by someone who's never used software before." },
    { icon: '🌍', title: 'Built for Everyone', desc: 'From a solo dentist to a government office — Qmatic works equally well for all.' },
    { icon: '⚡', title: 'Speed Matters', desc: 'We obsess over load times, tap targets, and latency. Every second in a waiting room feels like ten.' },
    { icon: '🤝', title: 'Customer-Obsessed', desc: 'Every product decision starts with a real customer problem. We talk to users every week.' },
  ];
  const milestones = [
    { year: '2022', event: 'Qmatic founded in Manila. First 10 clinics onboarded.' },
    { year: '2023', event: 'Launched restaurant & government office support. Grew to 400 businesses.' },
    { year: '2024', event: 'Raised Series A. Launched Pro plan with API & white-label features.' },
    { year: '2025', event: '1,200+ businesses, 5 countries, 1M+ tickets served per month.' },
    { year: '2026', event: 'Multi-counter support, advanced analytics, and SMS notifications go live.' },
  ];

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", background: C.white }}>
      <style>{FONT_STYLE}</style>
      <PublicNav activePage="about" onNavigate={onNavigate} onLogin={onLogin} onGetStarted={onGetStarted} />

      <div style={{ background: `linear-gradient(160deg, ${C.ink} 0%, #0D1B3E 100%)`, padding: '130px 24px 90px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(${C.white}06 1px, transparent 1px)`, backgroundSize: '28px 28px' }} />
        <div className="fade-up" style={{ position: 'relative' }}>
          <Badge color={C.teal}>OUR STORY</Badge>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(32px,5vw,60px)', fontWeight: 800, color: C.white, marginTop: 14, marginBottom: 18, letterSpacing: '-0.04em' }}>
            We're on a mission to end
            <br />
            <span style={{ background: `linear-gradient(90deg, ${C.teal}, ${C.blue})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              the waiting room problem
            </span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 18, maxWidth: 580, margin: '0 auto', lineHeight: 1.7 }}>
            Qmatic was born in a Manila clinic waiting room. We believe no one should have to stand in an unorganized queue in 2026.
          </p>
        </div>
      </div>

      <div style={{ padding: '80px 24px', background: C.white }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
          <div>
            <Badge color={C.blue}>MISSION</Badge>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(26px,3.5vw,38px)', fontWeight: 800, color: C.ink, marginTop: 14, marginBottom: 18, letterSpacing: '-0.03em' }}>
              Smarter queues for
              <br />a better world
            </h2>
            <p style={{ color: C.g600, fontSize: 15, lineHeight: 1.8, marginBottom: 16 }}>
              Long waiting times aren't just frustrating — they're a public health issue. Disorganized queues cause patients to leave before being seen, create staff stress, and reduce the quality of care.
            </p>
            <p style={{ color: C.g600, fontSize: 15, lineHeight: 1.8 }}>
              Qmatic is the simplest, most affordable way for any business to bring order to their waiting room — with zero technical expertise required.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {[
              ['2,400+', 'Businesses served'],
              ['1.2M+', 'Tickets/month'],
              ['15+', 'Countries'],
              ['4.9★', 'Average rating'],
            ].map(([v, l], i) => (
              <div key={i} style={{ background: C.g50, borderRadius: 14, padding: '22px 18px', border: `1px solid ${C.g200}`, textAlign: 'center' }}>
                <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, color: C.blue }}>{v}</div>
                <div style={{ fontSize: 12, color: C.g500, marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '80px 24px', background: C.g50 }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <Badge color={C.teal}>VALUES</Badge>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(24px,3.5vw,38px)', fontWeight: 800, color: C.ink, marginTop: 12, letterSpacing: '-0.03em' }}>
              What we stand for
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
            {values.map((v, i) => (
              <div key={i} style={{ background: C.white, borderRadius: 14, padding: '26px 20px', border: `1px solid ${C.g200}` }}>
                <div style={{ fontSize: 36, marginBottom: 14 }}>{v.icon}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.ink, marginBottom: 8 }}>{v.title}</div>
                <div style={{ fontSize: 13, color: C.g500, lineHeight: 1.6 }}>{v.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '80px 24px', background: C.white }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <Badge color={C.green}>THE TEAM</Badge>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(24px,3.5vw,38px)', fontWeight: 800, color: C.ink, marginTop: 12, letterSpacing: '-0.03em' }}>
              Meet the people behind Qmatic
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 18 }}>
            {team.map((m, i) => (
              <div key={i} style={{ background: C.g50, borderRadius: 16, padding: '26px 20px', border: `1px solid ${C.g200}`, textAlign: 'center' }}>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    background: `linear-gradient(135deg,${C.blue},${C.teal})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 28,
                    margin: '0 auto 14px',
                  }}
                >
                  {m.avatar}
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.ink, marginBottom: 3 }}>{m.name}</div>
                <div style={{ fontSize: 12, color: C.blue, fontWeight: 600, marginBottom: 10 }}>{m.role}</div>
                <div style={{ fontSize: 12, color: C.g500, lineHeight: 1.6 }}>{m.bio}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '80px 24px', background: C.g50 }}>
        <div style={{ maxWidth: 680, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <Badge color={C.blue}>MILESTONES</Badge>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(24px,3.5vw,36px)', fontWeight: 800, color: C.ink, marginTop: 12, letterSpacing: '-0.03em' }}>
              How we got here
            </h2>
          </div>
          <div style={{ position: 'relative', paddingLeft: 32 }}>
            <div style={{ position: 'absolute', left: 11, top: 8, bottom: 8, width: 2, background: `linear-gradient(to bottom, ${C.blue}, ${C.teal})`, borderRadius: 2 }} />
            {milestones.map((m, i) => (
              <div key={i} style={{ position: 'relative', marginBottom: 28, paddingLeft: 20 }}>
                <div style={{ position: 'absolute', left: -21, top: 4, width: 12, height: 12, borderRadius: '50%', background: C.blue, border: '3px solid white', boxShadow: `0 0 0 2px ${C.blue}` }} />
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 15, fontWeight: 800, color: C.blue, minWidth: 40 }}>{m.year}</span>
                  <span style={{ fontSize: 14, color: C.g600, lineHeight: 1.6 }}>{m.event}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '80px 24px', background: `linear-gradient(135deg, ${C.ink}, #0D1B3E)`, textAlign: 'center' }}>
        <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(26px,4vw,44px)', fontWeight: 800, color: C.white, marginBottom: 14, letterSpacing: '-0.03em' }}>
          Join us on the mission
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 16, marginBottom: 32 }}>Start for free and see why 2,400+ businesses trust Qmatic.</p>
        <Btn size="lg" variant="primary" onClick={onGetStarted}>
          Get Started Free →
        </Btn>
      </div>

      <PublicFooter onNavigate={onNavigate} />
    </div>
  );
}

