import { useState } from 'react';
import { C } from '../constants/tokens';
import { getSession, signIn } from '../lib/auth';

export const CUSTOMER_NAV_UNLOCK_KEY = 'qmatic_customer_nav_unlocked';

interface CustomerNavUnlockProps {
  /** Shown on kiosk / TV when the top bar is hidden */
  accountEmail: string | null | undefined;
  onUnlocked: () => void;
}

export function readCustomerNavUnlockedFromStorage(): boolean {
  try {
    return sessionStorage.getItem(CUSTOMER_NAV_UNLOCK_KEY) === '1';
  } catch {
    return false;
  }
}

export function clearCustomerNavUnlockFromStorage() {
  try {
    sessionStorage.removeItem(CUSTOMER_NAV_UNLOCK_KEY);
  } catch {
    /* ignore */
  }
}

export function CustomerNavUnlock({ accountEmail, onUnlocked }: CustomerNavUnlockProps) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const email =
      accountEmail?.trim() ||
      (await getSession()).session?.user?.email?.trim() ||
      '';
    if (!email) {
      setError('No account email found. Open this app from a signed-in browser.');
      return;
    }
    if (!password) {
      setError('Enter your account password.');
      return;
    }
    setLoading(true);
    try {
      const { error: signErr } = await signIn(email, password);
      if (signErr) {
        setError(signErr.message ?? 'Incorrect password.');
        return;
      }
      try {
        sessionStorage.setItem(CUSTOMER_NAV_UNLOCK_KEY, '1');
      } catch {
        /* private mode — still unlock for this session */
      }
      setPassword('');
      setOpen(false);
      onUnlocked();
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setError(null);
        }}
        title="Staff: show navigation"
        style={{
          position: 'fixed',
          right: 12,
          bottom: 12,
          zIndex: 200,
          width: 36,
          height: 36,
          borderRadius: 10,
          border: '1px solid rgba(255,255,255,0.12)',
          background: 'rgba(10,15,30,0.55)',
          color: 'rgba(255,255,255,0.35)',
          cursor: 'pointer',
          fontSize: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backdropFilter: 'blur(8px)',
          transition: 'color 0.15s, background 0.15s',
        }}
        onMouseEnter={(ev) => {
          ev.currentTarget.style.color = 'rgba(255,255,255,0.65)';
          ev.currentTarget.style.background = 'rgba(10,15,30,0.75)';
        }}
        onMouseLeave={(ev) => {
          ev.currentTarget.style.color = 'rgba(255,255,255,0.35)';
          ev.currentTarget.style.background = 'rgba(10,15,30,0.55)';
        }}
      >
        🔒
      </button>

      {open && (
        <div
          role="presentation"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 300,
            background: 'rgba(0,0,0,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onMouseDown={(ev) => {
            if (ev.target === ev.currentTarget) setOpen(false);
          }}
        >
          <form
            onSubmit={submit}
            style={{
              width: '100%',
              maxWidth: 380,
              background: C.ink2,
              border: '1px solid #2A3548',
              borderRadius: 14,
              padding: '22px 22px 18px',
              boxShadow: '0 24px 48px rgba(0,0,0,0.45)',
            }}
            onMouseDown={(ev) => ev.stopPropagation()}
          >
            <h2 style={{ color: C.white, fontSize: 17, fontWeight: 700, marginBottom: 6 }}>Staff access</h2>
            <p style={{ color: C.g400, fontSize: 13, lineHeight: 1.45, marginBottom: 16 }}>
              Enter this account&apos;s password to show the top navigation (switch to Staff, settings, logout).
            </p>
            <label style={{ display: 'block', marginBottom: 14 }}>
              <span style={{ display: 'block', color: C.g400, fontSize: 11, fontWeight: 600, marginBottom: 6 }}>
                Password
              </span>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '11px 12px',
                  borderRadius: 8,
                  border: '1px solid #2A3548',
                  background: C.ink,
                  color: C.white,
                  fontSize: 14,
                  outline: 'none',
                }}
              />
            </label>
            {error && (
              <p style={{ color: C.red, fontSize: 12, marginBottom: 12 }} role="alert">
                {error}
              </p>
            )}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
              <button
                type="button"
                disabled={loading}
                onClick={() => setOpen(false)}
                style={{
                  padding: '9px 16px',
                  borderRadius: 8,
                  border: '1px solid #2A3548',
                  background: 'transparent',
                  color: C.g400,
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '9px 16px',
                  borderRadius: 8,
                  border: 'none',
                  background: C.blue,
                  color: C.white,
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? 'Checking…' : 'Unlock'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
