import { useState } from 'react';
import { C } from '../constants/tokens';
import type { Plan } from '../constants/plans';
import type { QmaticConfig } from './types';
import type { AccountForm } from './AccountPage';
import { Badge } from './Badge';

interface SettingsModalProps {
  onClose: () => void;
  account: AccountForm | null;
  plan: Plan;
  config: QmaticConfig;
  billing: 'monthly' | 'yearly';
  onSaveProfile: (data: Partial<AccountForm>) => void;
  onReconfigure: () => void;
  activeTabInit?: string;
}

const SETTINGS_TABS = [
  { id: 'profile', label: 'Profile', icon: '👤' },
  { id: 'business', label: 'Business', icon: '🏢' },
  { id: 'plan', label: 'Plan & Billing', icon: '💳' },
  { id: 'notif', label: 'Notifications', icon: '🔔' },
  { id: 'security', label: 'Security', icon: '🔒' },
];

export function SettingsModal({ onClose, account, plan, config, billing, onSaveProfile, onReconfigure, activeTabInit }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState(activeTabInit ?? 'profile');
  const [profileForm, setProfileForm] = useState({
    name: account?.name ?? '',
    email: account?.email ?? '',
    phone: '',
    role: 'Admin',
  });
  const [notif, setNotif] = useState({ emailAlerts: true, smsAlerts: false, dailyReport: true, queueFull: true });
  const [saved, setSaved] = useState(false);
  const { businessType: bt, bizName, services } = config;

  function handleSave() {
    onSaveProfile(profileForm);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }} />
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 780,
          maxHeight: '88vh',
          background: C.white,
          borderRadius: 22,
          boxShadow: '0 24px 80px rgba(0,0,0,0.25)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          animation: 'fadeUp 0.25s ease both',
        }}
      >
        <div style={{ padding: '20px 28px', borderBottom: `1px solid ${C.g100}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 800, color: C.ink, letterSpacing: '-0.02em' }}>Settings</div>
            <div style={{ fontSize: 12, color: C.g400, marginTop: 1 }}>Manage your account & preferences</div>
          </div>
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: '50%', border: `1px solid ${C.g200}`, background: C.white, cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.g500 }}>✕</button>
        </div>
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          <div style={{ width: 200, borderRight: `1px solid ${C.g100}`, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
            {SETTINGS_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                  transition: 'all 0.15s',
                  background: activeTab === t.id ? C.blueL : 'transparent',
                  color: activeTab === t.id ? C.blue : C.g600,
                  fontWeight: activeTab === t.id ? 700 : 500,
                  fontSize: 13,
                }}
              >
                <span style={{ fontSize: 16 }}>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px' }}>
            {activeTab === 'profile' && (
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.g900, marginBottom: 20 }}>Profile Information</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 26, padding: '16px 20px', background: C.g50, borderRadius: 14, border: `1px solid ${C.g200}` }}>
                  <div style={{ width: 60, height: 60, borderRadius: '50%', background: `linear-gradient(135deg,${bt.color},${bt.color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>
                    {profileForm.name ? profileForm.name.charAt(0).toUpperCase() : '?'}
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: C.ink }}>{profileForm.name || 'Your Name'}</div>
                    <div style={{ fontSize: 12, color: C.g500, marginTop: 2 }}>{profileForm.email}</div>
                    <div style={{ marginTop: 6 }}>
                      <Badge color={bt.color}>{profileForm.role}</Badge>
                    </div>
                  </div>
                  <button style={{ marginLeft: 'auto', padding: '7px 14px', borderRadius: 8, border: `1px solid ${C.g200}`, background: C.white, color: C.g600, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Change Photo</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                  {[
                    { label: 'Full Name', key: 'name', placeholder: 'John Santos', type: 'text' },
                    { label: 'Email Address', key: 'email', placeholder: 'john@clinic.com', type: 'email' },
                    { label: 'Phone Number', key: 'phone', placeholder: '+63 917 123 4567', type: 'tel' },
                    { label: 'Role', key: 'role', placeholder: 'Admin', type: 'text' },
                  ].map((f) => (
                    <div key={f.key}>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.g600, marginBottom: 6 }}>{f.label}</label>
                      <input
                        type={f.type}
                        value={profileForm[f.key as keyof typeof profileForm] ?? ''}
                        onChange={(e) => setProfileForm((p) => ({ ...p, [f.key]: e.target.value }))}
                        placeholder={f.placeholder}
                        style={{ width: '100%', padding: '10px 13px', fontSize: 13, border: `2px solid ${C.g200}`, borderRadius: 9, outline: 'none', color: C.ink, boxSizing: 'border-box' }}
                        onFocus={(e) => (e.target.style.borderColor = C.blue)}
                        onBlur={(e) => (e.target.style.borderColor = C.g200)}
                      />
                    </div>
                  ))}
                </div>
                <button onClick={handleSave} style={{ padding: '10px 24px', borderRadius: 10, border: 'none', background: saved ? C.green : C.blue, color: C.white, fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}>
                  {saved ? '✓ Saved!' : 'Save Changes'}
                </button>
              </div>
            )}
            {activeTab === 'business' && (
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.g900, marginBottom: 20 }}>Business Configuration</div>
                <div style={{ background: bt.bg, borderRadius: 14, padding: '18px 20px', border: `1px solid ${bt.color}28`, marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 12, background: bt.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{bt.icon}</div>
                    <div>
                      <div style={{ fontSize: 17, fontWeight: 800, color: C.ink }}>{bizName}</div>
                      <div style={{ fontSize: 12, color: C.g500, marginTop: 1 }}>{bt.label}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                    {services.map((s) => (
                      <span key={s.id} style={{ background: s.color + '18', color: s.color, fontSize: 11, fontWeight: 700, padding: '4px 11px', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 4 }}>
                        {s.icon} {s.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ padding: '14px 18px', background: C.g50, borderRadius: 12, border: `1px solid ${C.g200}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: C.g800 }}>Active Services</div>
                      <div style={{ fontSize: 12, color: C.g500, marginTop: 2 }}>{services.length} services configured</div>
                    </div>
                    <Badge color={C.green}>{services.length} Active</Badge>
                  </div>
                  <button onClick={onReconfigure} style={{ padding: '13px 18px', borderRadius: 12, border: `2px dashed ${C.blue}`, background: C.blueL, color: C.blue, fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                    ⚙️ Reconfigure Business & Services
                  </button>
                </div>
              </div>
            )}
            {activeTab === 'plan' && (
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.g900, marginBottom: 20 }}>Plan & Billing</div>
                <div style={{ background: `linear-gradient(135deg, ${plan.color}18, ${plan.color}08)`, border: `2px solid ${plan.color}30`, borderRadius: 16, padding: '20px 22px', marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 11, color: C.g500, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Current Plan</div>
                      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, color: C.ink, marginTop: 4 }}>{plan.name}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 28, fontWeight: 800, color: plan.color }}>
                        ${billing === 'monthly' ? plan.price.monthly : plan.price.yearly}
                        <span style={{ fontSize: 13, color: C.g400, fontWeight: 400 }}>/mo</span>
                      </div>
                      <div style={{ fontSize: 11, color: C.g400 }}>{billing} billing</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {plan.features.slice(0, 4).map((f, i) => (
                      <span key={i} style={{ background: 'rgba(255,255,255,0.7)', color: C.g700, fontSize: 11, fontWeight: 500, padding: '3px 10px', borderRadius: 20 }}>✓ {f}</span>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { label: 'Next billing date', val: 'April 6, 2026' },
                    { label: 'Payment method', val: 'Visa ending in 4242' },
                    { label: 'Billing cycle', val: billing === 'monthly' ? 'Monthly' : 'Yearly (20% off)' },
                  ].map((row) => (
                    <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: C.g50, borderRadius: 10, border: `1px solid ${C.g200}` }}>
                      <span style={{ fontSize: 13, color: C.g600 }}>{row.label}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: C.ink }}>{row.val}</span>
                    </div>
                  ))}
                  <button style={{ padding: 11, borderRadius: 10, border: `1px solid ${C.g200}`, background: C.white, color: C.g600, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Upgrade Plan →</button>
                  <button style={{ padding: 11, borderRadius: 10, border: '1px solid #FECACA', background: '#FEF2F2', color: C.red, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Cancel Subscription</button>
                </div>
              </div>
            )}
            {activeTab === 'notif' && (
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.g900, marginBottom: 20 }}>Notification Preferences</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {[
                    { key: 'emailAlerts', label: 'Email Alerts', desc: 'Get notified when queue exceeds threshold', icon: '📧' },
                    { key: 'smsAlerts', label: 'SMS Alerts', desc: 'Receive SMS when patient is called', icon: '📱' },
                    { key: 'dailyReport', label: 'Daily Report', desc: 'Summary of queue activity each day', icon: '📊' },
                    { key: 'queueFull', label: 'Queue Full Alert', desc: 'Alert when queue reaches capacity', icon: '⚠️' },
                  ].map((item) => (
                    <div
                      key={item.key}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        padding: '16px 18px',
                        borderRadius: 12,
                        border: `1px solid ${C.g200}`,
                        background: notif[item.key as keyof typeof notif] ? C.blueL + '80' : C.white,
                        transition: 'background 0.2s',
                      }}
                    >
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: notif[item.key as keyof typeof notif] ? C.blue + '22' : C.g100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{item.icon}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: C.g900 }}>{item.label}</div>
                        <div style={{ fontSize: 11, color: C.g500, marginTop: 2 }}>{item.desc}</div>
                      </div>
                      <button
                        onClick={() => setNotif((p) => ({ ...p, [item.key]: !p[item.key as keyof typeof notif] }))}
                        style={{
                          width: 44,
                          height: 24,
                          borderRadius: 12,
                          border: 'none',
                          cursor: 'pointer',
                          background: notif[item.key as keyof typeof notif] ? C.blue : C.g300,
                          transition: 'background 0.2s',
                          position: 'relative',
                          flexShrink: 0,
                        }}
                      >
                        <div style={{ width: 18, height: 18, borderRadius: '50%', background: C.white, position: 'absolute', top: 3, left: notif[item.key as keyof typeof notif] ? 23 : 3, transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'security' && (
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.g900, marginBottom: 20 }}>Security Settings</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ padding: '18px 20px', background: C.g50, borderRadius: 14, border: `1px solid ${C.g200}` }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.g800, marginBottom: 14 }}>🔑 Change Password</div>
                    {['Current Password', 'New Password', 'Confirm New Password'].map((label, i) => (
                      <div key={i} style={{ marginBottom: 12 }}>
                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.g600, marginBottom: 5 }}>{label}</label>
                        <input type="password" placeholder="••••••••" style={{ width: '100%', padding: '10px 13px', fontSize: 13, border: `2px solid ${C.g200}`, borderRadius: 9, outline: 'none', color: C.ink, boxSizing: 'border-box' }} onFocus={(e) => (e.target.style.borderColor = C.blue)} onBlur={(e) => (e.target.style.borderColor = C.g200)} />
                      </div>
                    ))}
                    <button style={{ padding: '10px 20px', borderRadius: 9, border: 'none', background: C.blue, color: C.white, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Update Password</button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { label: 'Two-Factor Authentication', desc: 'Add an extra layer of security', icon: '🛡️', badge: 'Recommended' },
                      { label: 'Active Sessions', desc: "Manage where you're logged in", icon: '🖥️', badge: '1 active' },
                    ].map((item, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', background: C.white, borderRadius: 12, border: `1px solid ${C.g200}` }}>
                        <div style={{ width: 38, height: 38, borderRadius: 9, background: C.g100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{item.icon}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: C.g900 }}>{item.label}</div>
                          <div style={{ fontSize: 11, color: C.g500, marginTop: 1 }}>{item.desc}</div>
                        </div>
                        <Badge color={i === 0 ? C.amber : C.green}>{item.badge}</Badge>
                        <button style={{ padding: '6px 14px', borderRadius: 8, border: `1px solid ${C.g200}`, background: C.white, color: C.g600, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Manage</button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
