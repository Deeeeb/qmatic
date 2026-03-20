import { useEffect, useState } from 'react';
import { C } from '../constants/tokens';
import { Btn } from './Btn';
import { QmaticLogo } from './QmaticLogo';

export type PublicPage = 'landing' | 'features' | 'pricing' | 'about';

interface PublicNavProps {
  activePage: PublicPage;
  onNavigate: (page: PublicPage) => void;
  onLogin: () => void;
  onGetStarted: () => void;
  darkHero?: boolean;
}

export function PublicNav({ activePage, onNavigate, onLogin, onGetStarted, darkHero = false }: PublicNavProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const dark = darkHero ? !scrolled : false;
  const navLinks: Array<{ label: string; page: PublicPage }> = [
    { label: 'Features', page: 'features' },
    { label: 'Pricing', page: 'pricing' },
    { label: 'About', page: 'about' },
  ];

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        background: scrolled ? 'rgba(255,255,255,0.97)' : darkHero ? 'transparent' : 'rgba(255,255,255,0.97)',
        backdropFilter: 'blur(16px)',
        borderBottom: scrolled || !darkHero ? `1px solid ${C.g200}` : 'none',
        transition: 'all 0.3s',
        padding: '0 40px',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: !darkHero || scrolled ? '0 1px 12px rgba(0,0,0,0.06)' : 'none',
      }}
    >
      <button onClick={() => onNavigate('landing')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
        <QmaticLogo dark={!dark} />
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {navLinks.map((l) => {
          const isActive = activePage === l.page;
          return (
            <button
              key={l.page}
              onClick={() => onNavigate(l.page)}
              style={{
                color: dark ? C.white : isActive ? C.blue : C.g600,
                fontSize: 14,
                fontWeight: isActive ? 700 : 500,
                textDecoration: 'none',
                padding: '6px 14px',
                borderRadius: 8,
                border: 'none',
                background: isActive && !dark ? C.blueL : 'transparent',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.background = dark ? 'rgba(255,255,255,0.1)' : C.g100;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = isActive && !dark ? C.blueL : 'transparent';
              }}
            >
              {l.label}
            </button>
          );
        })}
        <div style={{ width: 1, height: 20, background: dark ? 'rgba(255,255,255,0.3)' : C.g200, margin: '0 6px' }} />
        <Btn size="sm" variant={dark ? 'white' : 'ghost'} onClick={onLogin} sx={{ color: dark ? C.ink : undefined }}>
          Log In
        </Btn>
        <Btn size="sm" variant="primary" onClick={onGetStarted}>
          Get Started →
        </Btn>
      </div>
    </nav>
  );
}

