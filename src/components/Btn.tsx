import { useState, type ReactNode } from 'react';
import { C } from '../constants/tokens';

type BtnVariant = 'primary' | 'white' | 'ghost' | 'outline' | 'danger' | 'dark' | 'teal';
type BtnSize = 'sm' | 'md' | 'lg';

interface BtnProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: BtnVariant;
  size?: BtnSize;
  full?: boolean;
  sx?: React.CSSProperties;
  disabled?: boolean;
}

const variantStyles: Record<BtnVariant, { bg: string; hBg: string; color: string; border: string; shadow: string }> = {
  primary: { bg: C.blue, hBg: C.blueD, color: C.white, border: 'none', shadow: '0 4px 16px #1D6FEB44' },
  white: { bg: C.white, hBg: '#F0F7FF', color: C.blue, border: 'none', shadow: '0 2px 12px #00000022' },
  ghost: { bg: 'transparent', hBg: C.g100, color: C.g700, border: `1px solid ${C.g200}`, shadow: 'none' },
  outline: { bg: 'transparent', hBg: '#EBF2FF', color: C.blue, border: `2px solid ${C.blue}`, shadow: 'none' },
  danger: { bg: '#FEF2F2', hBg: '#FEE2E2', color: C.red, border: '1px solid #FECACA', shadow: 'none' },
  dark: { bg: C.ink, hBg: C.ink2, color: C.white, border: 'none', shadow: '0 4px 16px #00000033' },
  teal: { bg: C.teal, hBg: '#089A98', color: C.white, border: 'none', shadow: '0 4px 16px #0ABFBC44' },
};

export function Btn({ children, onClick, variant = 'primary', size = 'md', full, sx = {}, disabled }: BtnProps) {
  const [hov, setHov] = useState(false);
  const pad = size === 'sm' ? '8px 16px' : size === 'lg' ? '16px 32px' : '11px 22px';
  const fs = size === 'sm' ? 13 : size === 'lg' ? 17 : 14;
  const styles = variantStyles[variant];

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      disabled={disabled}
      style={{
        padding: pad,
        fontSize: fs,
        fontWeight: 600,
        fontFamily: "'DM Sans',sans-serif",
        borderRadius: 10,
        border: styles.border,
        cursor: disabled ? 'not-allowed' : 'pointer',
        background: hov && !disabled ? styles.hBg : styles.bg,
        color: styles.color,
        boxShadow: hov && !disabled ? 'none' : styles.shadow,
        transition: 'all 0.15s',
        width: full ? '100%' : undefined,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        transform: hov && !disabled ? 'translateY(-1px)' : 'none',
        opacity: disabled ? 0.7 : 1,
        ...sx,
      }}
    >
      {children}
    </button>
  );
}
