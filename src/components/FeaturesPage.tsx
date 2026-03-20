import { C, FONT_STYLE } from '../constants/tokens';
import { Badge } from './Badge';
import { Btn } from './Btn';
import { PublicFooter } from './PublicFooter';
import { PublicNav, type PublicPage } from './PublicNav';

interface FeaturesPageProps {
  onNavigate: (page: PublicPage) => void;
  onLogin: () => void;
  onGetStarted: () => void;
}

export function FeaturesPage({ onNavigate, onLogin, onGetStarted }: FeaturesPageProps) {
  const categories = [
    {
      label: 'Customer Experience',
      color: C.blue,
      items: [
        {
          icon: '📱',
          title: 'Self-Service Kiosk',
          desc: 'Walk-in patients tap their service, enter their name, and get a printed or digital ticket — no staff needed at the front desk.',
        },
        {
          icon: '🎫',
          title: 'Smart Ticketing',
          desc: 'Customizable prefix codes (A001, B012, etc.) per service. Supports sequential numbering across counters.',
        },
        {
          icon: '⏱️',
          title: 'Wait Time Estimates',
          desc: 'Automatically calculates and displays estimated wait times based on live queue depth and historical averages.',
        },
        {
          icon: '📲',
          title: 'SMS Notifications',
          desc: "Optional SMS alerts to notify customers when they're approaching their turn. Reduces no-shows and walk-offs.",
        },
      ],
    },
    {
      label: 'Staff Tools',
      color: '#7C3AED',
      items: [
        {
          icon: '🖥️',
          title: 'Real-Time Dashboard',
          desc: 'A clean, intuitive interface for staff to call next, recall, mark done, or skip patients with a single click.',
        },
        {
          icon: '🔀',
          title: 'Multi-Counter Support',
          desc: 'Manage multiple service counters independently. Each counter has its own queue, controls, and ticket series.',
        },
        {
          icon: '📋',
          title: 'Queue History',
          desc: 'Full audit log of all served, skipped, and recalled tickets for every session.',
        },
        { icon: '👥', title: 'Multi-Staff Access', desc: 'Assign different staff members to different counters. Role-based access control built in.' },
      ],
    },
    {
      label: 'Display & Visibility',
      color: C.teal,
      items: [
        { icon: '📺', title: 'Waiting Room TV', desc: 'A full-screen display designed for large TVs. High contrast, large fonts, readable from across any room.' },
        { icon: '🔊', title: 'Now Serving Board', desc: 'Shows current ticket per counter with patient name, service type, and assigned room or counter.' },
        { icon: '📢', title: 'Announcement Panel', desc: 'Rotating announcements, health tips, promotions, or videos on the side panel of the TV display.' },
        { icon: '🎨', title: 'Custom Branding', desc: 'Add your clinic or business name, logo, and brand colors to every customer-facing screen.' },
      ],
    },
    {
      label: 'Analytics & Insights',
      color: C.green,
      items: [
        { icon: '📊', title: 'Live Queue Stats', desc: 'See waiting count, average wait time, and throughput in real time from the staff dashboard.' },
        { icon: '📈', title: 'Daily Reports', desc: 'End-of-day summaries delivered by email: total served, peak hours, service breakdown.' },
        { icon: '🗓️', title: 'Historical Trends', desc: 'Weekly and monthly charts to identify peak times, service bottlenecks, and staffing needs.' },
        { icon: '🔔', title: 'Threshold Alerts', desc: 'Get notified when queue length exceeds your set limit — by email, SMS, or dashboard banner.' },
      ],
    },
  ];

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", background: C.white }}>
      <style>{FONT_STYLE}</style>
      <PublicNav activePage="features" onNavigate={onNavigate} onLogin={onLogin} onGetStarted={onGetStarted} />

      <div style={{ background: 'linear-gradient(160deg, #EBF2FF 0%, #F5F3FF 100%)', padding: '120px 24px 80px', textAlign: 'center' }}>
        <div className="fade-up">
          <Badge color={C.blue}>FEATURES</Badge>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(34px,5vw,60px)', fontWeight: 800, color: C.ink, marginTop: 14, marginBottom: 16, letterSpacing: '-0.04em' }}>
            Built for every business,
            <br />
            <span style={{ background: `linear-gradient(90deg, ${C.blue}, ${C.teal})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              designed for every customer
            </span>
          </h1>
          <p style={{ color: C.g500, fontSize: 18, maxWidth: 560, margin: '0 auto 32px', lineHeight: 1.7 }}>
            From a single-chair dental office to a 12-counter government facility — Qmatic adapts to your workflow.
          </p>
          <Btn size="lg" variant="primary" onClick={onGetStarted}>
            Try It Free →
          </Btn>
        </div>
      </div>

      {categories.map((cat, ci) => (
        <div key={ci} style={{ padding: '80px 24px', background: ci % 2 === 0 ? C.white : C.g50 }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 }}>
              <div style={{ width: 4, height: 32, borderRadius: 4, background: cat.color }} />
              <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 26, fontWeight: 800, color: C.ink, letterSpacing: '-0.02em' }}>{cat.label}</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
              {cat.items.map((item, i) => (
                <div
                  key={i}
                  style={{ background: C.white, borderRadius: 14, padding: '24px 20px', border: `1px solid ${C.g200}`, transition: 'all 0.2s' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = `0 10px 32px ${cat.color}20`;
                    e.currentTarget.style.borderColor = cat.color + '44';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.borderColor = C.g200;
                  }}
                >
                  <div style={{ width: 44, height: 44, borderRadius: 11, background: cat.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 14 }}>
                    {item.icon}
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: C.ink, marginBottom: 8 }}>{item.title}</div>
                  <div style={{ fontSize: 13, color: C.g500, lineHeight: 1.6 }}>{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}

      <div style={{ padding: '80px 24px', background: `linear-gradient(135deg, ${C.ink}, #0D1B3E)`, textAlign: 'center' }}>
        <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(26px,4vw,44px)', fontWeight: 800, color: C.white, marginBottom: 14, letterSpacing: '-0.03em' }}>
          Ready to see it in action?
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 16, marginBottom: 32 }}>Start your 14-day free trial today. No credit card required.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Btn size="lg" variant="primary" onClick={onGetStarted}>
            Get Started Free →
          </Btn>
          <Btn size="lg" variant="white" sx={{ color: C.ink }} onClick={() => onNavigate('pricing')}>
            See Pricing
          </Btn>
        </div>
      </div>

      <PublicFooter onNavigate={onNavigate} />
    </div>
  );
}

