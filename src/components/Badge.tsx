import { type ReactNode } from 'react';
import { C } from '../constants/tokens';

interface BadgeProps {
  children: ReactNode;
  color?: string;
}

export function Badge({ children, color = C.blue }: BadgeProps) {
  return (
    <span
      style={{
        background: color + '1A',
        color,
        fontSize: 11,
        fontWeight: 700,
        padding: '3px 10px',
        borderRadius: 20,
        letterSpacing: '0.04em',
        fontFamily: "'DM Sans',sans-serif",
      }}
    >
      {children}
    </span>
  );
}
