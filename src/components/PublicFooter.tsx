import { C } from '../constants/tokens';
import { QmaticLogo } from './QmaticLogo';
import type { PublicPage } from './PublicNav';

interface PublicFooterProps {
  onNavigate: (page: PublicPage) => void;
}

export function PublicFooter({ onNavigate }: PublicFooterProps) {
  return (
    <div style={{ background: C.ink, padding: '56px 40px 32px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 40, marginBottom: 48 }}>
          <div>
            <QmaticLogo size={20} />
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, lineHeight: 1.7, marginTop: 14, maxWidth: 280 }}>
              The modern queue management system for clinics, restaurants, banks, and government offices.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              {['𝕏', 'in', 'f'].map((icon, i) => (
                <div
                  key={i}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 8,
                    background: 'rgba(255,255,255,0.07)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'rgba(255,255,255,0.4)',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {icon}
                </div>
              ))}
            </div>
          </div>
          {[
            {
              title: 'Product',
              links: [
                { l: 'Features', p: 'features' as const },
                { l: 'Pricing', p: 'pricing' as const },
                { l: 'Changelog', p: 'landing' as const },
                { l: 'Roadmap', p: 'landing' as const },
              ],
            },
            {
              title: 'Company',
              links: [
                { l: 'About', p: 'about' as const },
                { l: 'Blog', p: 'landing' as const },
                { l: 'Careers', p: 'landing' as const },
                { l: 'Press', p: 'landing' as const },
              ],
            },
            {
              title: 'Support',
              links: [
                { l: 'Documentation', p: 'landing' as const },
                { l: 'Help Center', p: 'landing' as const },
                { l: 'Contact', p: 'landing' as const },
                { l: 'Status', p: 'landing' as const },
              ],
            },
          ].map((col) => (
            <div key={col.title}>
              <div style={{ color: C.white, fontSize: 13, fontWeight: 700, marginBottom: 16, letterSpacing: '0.04em' }}>{col.title}</div>
              {col.links.map((link) => (
                <button
                  key={link.l}
                  onClick={() => onNavigate(link.p)}
                  style={{
                    display: 'block',
                    color: 'rgba(255,255,255,0.4)',
                    fontSize: 13,
                    marginBottom: 10,
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    padding: 0,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.75)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.4)')}
                >
                  {link.l}
                </button>
              ))}
            </div>
          ))}
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 12 }}>© 2026 Qmatic Technologies. All rights reserved.</span>
          <div style={{ display: 'flex', gap: 20 }}>
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((l) => (
              <a key={l} href="#" style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12, textDecoration: 'none' }}>
                {l}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

