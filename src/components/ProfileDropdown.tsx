import { C } from '../constants/tokens';
import type { Plan } from '../constants/plans';
import type { QmaticConfig } from './types';
import type { AccountForm } from './AccountPage';

interface ProfileDropdownProps {
  account: AccountForm | null;
  plan: Plan;
  config: QmaticConfig;
  onOpenSettings: (section?: string) => void;
  onLogout: () => void;
  onClose: () => void;
}

export function ProfileDropdown({ account, plan, config, onOpenSettings, onLogout, onClose }: ProfileDropdownProps) {
  const { businessType: bt } = config;
  const initials = account?.name ? account.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : '?';

  const menuItems = [
    { icon: '👤', label: 'View Profile', section: 'profile' },
    { icon: '🏢', label: 'Business Setup', section: 'business' },
    { icon: '💳', label: 'Plan & Billing', section: 'plan' },
    { icon: '🔔', label: 'Notifications', section: 'notif' },
    { icon: '🔒', label: 'Security', section: 'security' },
  ];

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 149 }} />
      <div
        style={{
          position: 'absolute',
          top: 'calc(100% + 10px)',
          right: 0,
          width: 280,
          background: C.white,
          borderRadius: 16,
          boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
          border: `1px solid ${C.g200}`,
          zIndex: 150,
          overflow: 'hidden',
          animation: 'fadeUp 0.2s ease both',
        }}
      >
        <div style={{ padding: '16px 18px', borderBottom: `1px solid ${C.g100}`, background: `linear-gradient(135deg, ${bt.color}12, transparent)` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: `linear-gradient(135deg,${bt.color},${bt.color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 800, color: C.white, flexShrink: 0 }}>{initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{account?.name ?? 'User'}</div>
              <div style={{ fontSize: 11, color: C.g500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{account?.email ?? ''}</div>
              <div style={{ marginTop: 4, display: 'flex', gap: 5 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: bt.color, background: bt.color + '18', padding: '1px 7px', borderRadius: 20 }}>{bt.label}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: C.teal, background: C.teal + '18', padding: '1px 7px', borderRadius: 20 }}>{plan.name}</span>
              </div>
            </div>
          </div>
        </div>
        <div style={{ padding: '8px 8px' }}>
          {menuItems.map((item, i) => (
            <button
              key={i}
              onClick={() => {
                onOpenSettings(item.section);
                onClose();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: '100%',
                padding: '10px 12px',
                borderRadius: 9,
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background 0.12s',
                color: C.g700,
                fontSize: 13,
                fontWeight: 500,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = C.g50)}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <span style={{ fontSize: 16, width: 22, textAlign: 'center' }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
        <div style={{ padding: '8px 8px', borderTop: `1px solid ${C.g100}` }}>
          <button
            onClick={onLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              width: '100%',
              padding: '10px 12px',
              borderRadius: 9,
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background 0.12s',
              color: C.red,
              fontSize: 13,
              fontWeight: 600,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#FEF2F2')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <span style={{ fontSize: 16, width: 22, textAlign: 'center' }}>🚪</span>
            Log Out
          </button>
        </div>
      </div>
    </>
  );
}
