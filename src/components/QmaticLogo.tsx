import { C } from '../constants/tokens';

interface QmaticLogoProps {
  size?: number;
  dark?: boolean;
}

export function QmaticLogo({ size = 22, dark = false }: QmaticLogoProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div
        style={{
          width: size + 10,
          height: size + 10,
          borderRadius: (size + 10) * 0.28,
          background: 'linear-gradient(135deg, #1D6FEB, #0ABFBC)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 12px #1D6FEB44',
        }}
      >
        <svg width={size * 0.7} height={size * 0.7} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" />
          <path d="M8 12h8M12 8v8" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <span
        style={{
          fontFamily: "'Syne',sans-serif",
          fontWeight: 800,
          fontSize: size,
          color: dark ? C.ink : C.white,
          letterSpacing: '-0.02em',
        }}
      >
        Qmatic
      </span>
    </div>
  );
}
