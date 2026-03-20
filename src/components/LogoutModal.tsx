import { C } from '../constants/tokens';

interface LogoutModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export function LogoutModal({ onConfirm, onCancel }: LogoutModalProps) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div onClick={onCancel} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} />
      <div style={{ position: 'relative', background: C.white, borderRadius: 20, padding: 32, maxWidth: 380, width: '90%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.2)', animation: 'fadeUp 0.2s ease both' }}>
        <div style={{ fontSize: 52, marginBottom: 12 }}>👋</div>
        <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, color: C.ink, marginBottom: 8, letterSpacing: '-0.02em' }}>Log out of Qmatic?</div>
        <div style={{ fontSize: 14, color: C.g500, marginBottom: 28, lineHeight: 1.6 }}>Your queue will keep running. You can log back in at any time.</div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={onCancel} style={{ flex: 1, padding: 12, borderRadius: 11, border: `1px solid ${C.g200}`, background: C.white, color: C.g700, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button onClick={onConfirm} style={{ flex: 1, padding: 12, borderRadius: 11, border: 'none', background: C.red, color: C.white, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>Log Out</button>
        </div>
      </div>
    </div>
  );
}
