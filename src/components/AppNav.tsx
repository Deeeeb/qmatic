import { useState } from 'react';
import { C } from '../constants/tokens';
import type { Plan } from '../constants/plans';
import type { QmaticConfig } from './types';
import type { AccountForm } from './AccountPage';
import { QmaticLogo } from './QmaticLogo';
import { ProfileDropdown } from './ProfileDropdown';
import { SettingsModal } from './SettingsModal';
import { LogoutModal } from './LogoutModal';

type AppTab = 'kiosk' | 'staff' | 'display';

interface AppNavProps {
  tab: AppTab;
  setTab: (t: AppTab) => void;
  config: QmaticConfig;
  plan: Plan;
  account: AccountForm | null;
  billing: 'monthly' | 'yearly';
  onReconfigure: () => void;
  onLogout: () => void;
  /** Kiosk / TV only: hide the nav again and enter fullscreen for customers */
  onReturnToCustomerView?: () => void;
}

const TABS: { id: AppTab; label: string; icon: string }[] = [
  { id: 'kiosk', label: 'Customer Kiosk', icon: '📱' },
  { id: 'staff', label: 'Staff Dashboard', icon: '🖥️' },
  { id: 'display', label: 'Waiting Room TV', icon: '📺' },
];

export function AppNav({
  tab,
  setTab,
  config,
  plan,
  account,
  billing,
  onReconfigure,
  onLogout,
  onReturnToCustomerView,
}: AppNavProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsTab, setSettingsTab] = useState('profile');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [profileData, setProfileData] = useState<AccountForm | null>(account);

  const { businessType: bt, bizName } = config;
  const initials = profileData?.name ? profileData.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : '?';

  function openSettings(tabId: string = 'profile') {
    setSettingsTab(tabId);
    setShowSettingsModal(true);
    setProfileOpen(false);
  }

  return (
    <>
      <div style={{ background: C.ink, borderBottom: '1px solid #1E2A40', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', height: 56 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <QmaticLogo size={16} />
            <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.1)', margin: '0 4px' }} />
            <div style={{ width: 28, height: 28, borderRadius: 7, background: bt.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{bt.icon}</div>
            <span style={{ color: C.white, fontWeight: 600, fontSize: 14 }}>{bizName}</span>
            <span style={{ color: C.g400, fontSize: 11, background: '#1E2A40', borderRadius: 4, padding: '2px 7px' }}>{bt.label}</span>
            <span style={{ color: C.teal, fontSize: 10, background: '#0ABFBC18', borderRadius: 4, padding: '2px 8px', fontWeight: 600 }}>{plan.name} Plan</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', gap: 3 }}>
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '6px 13px',
                    borderRadius: 7,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 12,
                    fontWeight: 500,
                    background: tab === t.id ? bt.color : 'transparent',
                    color: tab === t.id ? C.white : C.g400,
                    transition: 'all 0.15s',
                  }}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
            {onReturnToCustomerView && (tab === 'kiosk' || tab === 'display') && (
              <button
                type="button"
                onClick={onReturnToCustomerView}
                title="Hide navigation and enter fullscreen for customers"
                style={{
                  padding: '6px 12px',
                  borderRadius: 7,
                  border: '1px solid rgba(10,191,188,0.35)',
                  background: '#0ABFBC18',
                  color: C.teal,
                  cursor: 'pointer',
                  fontSize: 11,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#0ABFBC28';
                  e.currentTarget.style.borderColor = 'rgba(10,191,188,0.55)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#0ABFBC18';
                  e.currentTarget.style.borderColor = 'rgba(10,191,188,0.35)';
                }}
              >
                Customer fullscreen
              </button>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              onClick={() => openSettings('profile')}
              title="Settings"
              style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid #2A3650', background: '#1E2A40', color: C.g400, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, transition: 'all 0.15s' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#2A3650';
                e.currentTarget.style.color = C.white;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#1E2A40';
                e.currentTarget.style.color = C.g400;
              }}
            >
              ⚙️
            </button>
            <button
              title="Notifications"
              style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid #2A3650', background: '#1E2A40', color: C.g400, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, transition: 'all 0.15s', position: 'relative' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#2A3650';
                e.currentTarget.style.color = C.white;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#1E2A40';
                e.currentTarget.style.color = C.g400;
              }}
            >
              🔔
              <div style={{ position: 'absolute', top: 6, right: 6, width: 7, height: 7, borderRadius: '50%', background: C.red, border: '2px solid #0A0F1E' }} />
            </button>
            <div style={{ width: 1, height: 22, background: 'rgba(255,255,255,0.08)', margin: '0 2px' }} />
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setProfileOpen((p) => !p)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '5px 10px 5px 5px',
                  borderRadius: 10,
                  border: `1px solid ${profileOpen ? '#3A4A65' : '#2A3650'}`,
                  background: profileOpen ? '#2A3650' : '#1E2A40',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => {
                  if (!profileOpen) {
                    e.currentTarget.style.background = '#2A3650';
                    e.currentTarget.style.borderColor = '#3A4A65';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!profileOpen) {
                    e.currentTarget.style.background = '#1E2A40';
                    e.currentTarget.style.borderColor = '#2A3650';
                  }
                }}
              >
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: `linear-gradient(135deg,${bt.color},${bt.color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: C.white, flexShrink: 0 }}>{initials}</div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.white, maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{profileData?.name?.split(' ')[0] ?? 'User'}</div>
                  <div style={{ fontSize: 10, color: C.g400 }}>Admin</div>
                </div>
                <span style={{ color: C.g400, fontSize: 10, marginLeft: 2, transform: profileOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', display: 'inline-block' }}>▾</span>
              </button>
              {profileOpen && (
                <ProfileDropdown
                  account={profileData}
                  plan={plan}
                  config={config}
                  onOpenSettings={openSettings}
                  onLogout={() => {
                    setProfileOpen(false);
                    setShowLogoutModal(true);
                  }}
                  onClose={() => setProfileOpen(false)}
                />
              )}
            </div>
          </div>
        </div>
      </div>
      {showSettingsModal && (
        <SettingsModal
          onClose={() => setShowSettingsModal(false)}
          account={profileData}
          plan={plan}
          config={config}
          billing={billing}
          activeTabInit={settingsTab}
          onSaveProfile={(data) => setProfileData((p) => (p ? { ...p, ...data } : p))}
          onReconfigure={() => {
            setShowSettingsModal(false);
            onReconfigure();
          }}
        />
      )}
      {showLogoutModal && (
        <LogoutModal
          onConfirm={() => {
            setShowLogoutModal(false);
            onLogout();
          }}
          onCancel={() => setShowLogoutModal(false)}
        />
      )}
    </>
  );
}
