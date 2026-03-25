import { useState } from 'react';
import { FONT_STYLE } from '../constants/tokens';
import { C } from '../constants/tokens';
import { BUSINESS_TYPES, ICONS, COLORS, type BusinessType, type DefaultService } from '../constants/businessTypes';
import { type Plan } from '../constants/plans';
import { genId } from '../utils/genId';
import type { QmaticConfig } from './types';
import { QmaticLogo } from './QmaticLogo';
import { Badge } from './Badge';
import { Btn } from './Btn';

interface OnboardingWizardProps {
  account: { name: string };
  plan: Plan;
  onComplete: (config: QmaticConfig) => void;
}

type ServiceEdit = DefaultService & { active: boolean; providers: string[] };

export function OnboardingWizard({ account, onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState(0);
  const [btype, setBtype] = useState<BusinessType | null>(null);
  const [bizName, setBizName] = useState('');
  const [tagline, setTagline] = useState('');
  const [services, setServices] = useState<ServiceEdit[]>([]);
  const [setupData, setSetupData] = useState<{ bizName: string; tagline: string; services: ServiceEdit[] } | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newSvc, setNewSvc] = useState({ name: '', icon: '⚙️', color: '#1D6FEB', prefix: 'Q' });
  const [editId, setEditId] = useState<string | null>(null);
  const [expandedSvcId, setExpandedSvcId] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ bizName?: string; services?: string }>({});

  function selectType(bt: BusinessType) {
    setBtype(bt);
    setServices(
      bt.defaultServices.length > 0
        ? bt.defaultServices.map((s) => ({ ...s, providers: [`${s.name} Room 1`] }))
        : []
    );
    setStep(1);
  }
  function toggleSvc(id: string) {
    setServices((p) => p.map((s) => (s.id === id ? { ...s, active: !s.active } : s)));
  }
  function removeSvc(id: string) {
    setServices((p) => p.filter((s) => s.id !== id));
  }
  function updateSvc(id: string, k: keyof ServiceEdit, v: string | boolean) {
    setServices((p) => p.map((s) => (s.id === id ? { ...s, [k]: v } : s)));
  }
  function addSvc() {
    if (!newSvc.name.trim()) return;
    setServices((p) => [...p, { ...newSvc, id: genId(), active: true, providers: [`${newSvc.name.trim()} Room 1`] }]);
    setNewSvc({ name: '', icon: '⚙️', color: '#1D6FEB', prefix: 'Q' });
    setShowAdd(false);
  }
  function updateProviderName(serviceId: string, providerIdx: number, value: string) {
    setServices((p) =>
      p.map((s) => {
        if (s.id !== serviceId) return s;
        const next = [...(s.providers ?? ['Room 1'])];
        next[providerIdx] = value;
        return { ...s, providers: next };
      })
    );
  }
  function addProvider(serviceId: string) {
    setServices((p) =>
      p.map((s) =>
        s.id === serviceId ? { ...s, providers: [...(s.providers ?? []), `Room ${(s.providers?.length ?? 0) + 1}`] } : s
      )
    );
  }
  function removeProvider(serviceId: string, providerIdx: number) {
    setServices((p) =>
      p.map((s) => {
        if (s.id !== serviceId) return s;
        const next = (s.providers ?? []).filter((_, i) => i !== providerIdx);
        return { ...s, providers: next.length ? next : ['Room 1'] };
      })
    );
  }

  function validateSetup() {
    const e: { bizName?: string; services?: string } = {};
    if (!bizName.trim()) e.bizName = 'Required';
    if (services.filter((s) => s.active).length === 0) e.services = 'Enable at least one service';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSetupNext() {
    if (!validateSetup()) return;
    setSetupData({ bizName, tagline, services: services.filter((s) => s.active) });
    setStep(2);
  }

  const active = services.filter((s) => s.active);

  if (step === 0) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#F0F7FF,#FAFAFA 60%,#F5F3FF)', padding: '48px 24px 80px', fontFamily: "'DM Sans',sans-serif" }}>
        <style>{FONT_STYLE}</style>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 48 }}>
            <QmaticLogo dark />
            <div style={{ textAlign: 'right' }}>
              <Badge color={C.blue}>SETUP · STEP 1 OF 3</Badge>
              <div style={{ fontSize: 12, color: C.g400, marginTop: 4 }}>Welcome, {account.name.split(' ')[0]}! 👋</div>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(26px,4vw,40px)', fontWeight: 800, color: C.ink, letterSpacing: '-0.03em', marginBottom: 10 }}>What kind of business are you?</h2>
            <p style={{ color: C.g500, fontSize: 16 }}>We'll pre-configure the best queue setup for you.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
            {BUSINESS_TYPES.map((bt, i) => (
              <div
                key={bt.id}
                className={`fade-up-d${i % 4}`}
                onClick={() => selectType(bt)}
                style={{ background: C.white, border: `2px solid ${C.g200}`, borderRadius: 16, padding: '22px 16px', cursor: 'pointer', textAlign: 'center', transition: 'all 0.18s' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = bt.color;
                  e.currentTarget.style.background = bt.bg;
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = `0 8px 28px ${bt.color}28`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = C.g200;
                  e.currentTarget.style.background = C.white;
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ fontSize: 36, marginBottom: 10 }}>{bt.icon}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.ink, marginBottom: 4 }}>{bt.label}</div>
                <div style={{ fontSize: 11, color: C.g400, lineHeight: 1.4 }}>{bt.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (step === 1 && btype) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#F0F7FF,#FAFAFA 60%,#F5F3FF)', padding: '48px 24px 80px', fontFamily: "'DM Sans',sans-serif" }}>
        <style>{FONT_STYLE}</style>
        <div style={{ maxWidth: 840, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 36 }}>
            <QmaticLogo dark />
            <Badge color={btype.color}>SETUP · STEP 2 OF 3</Badge>
          </div>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: btype.bg, borderRadius: 20, padding: '6px 16px', marginBottom: 14 }}>
              <span style={{ fontSize: 18 }}>{btype.icon}</span>
              <span style={{ color: btype.color, fontSize: 12, fontWeight: 700, letterSpacing: '0.06em' }}>{btype.label.toUpperCase()}</span>
            </div>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(24px,3.5vw,36px)', fontWeight: 800, color: C.ink, letterSpacing: '-0.03em', marginBottom: 8 }}>Customize your setup</h2>
            <p style={{ color: C.g500, fontSize: 15 }}>Add your business details and configure your queue services.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div style={{ background: C.white, borderRadius: 16, padding: 24, boxShadow: '0 1px 8px rgba(0,0,0,0.06)', border: `1px solid ${C.g100}` }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.g800, marginBottom: 18 }}>🏷️ Business Info</div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.g600, marginBottom: 7 }}>
                  Business Name <span style={{ color: C.red }}>*</span>
                </label>
                <input
                  value={bizName}
                  onChange={(e) => {
                    setBizName(e.target.value);
                    setErrors((p) => ({ ...p, bizName: undefined }));
                  }}
                  placeholder="e.g. City Health Clinic"
                  style={{ width: '100%', padding: '11px 14px', fontSize: 14, border: `2px solid ${errors.bizName ? C.red : C.g200}`, borderRadius: 10, outline: 'none', color: C.ink, boxSizing: 'border-box' }}
                  onFocus={(e) => (e.target.style.borderColor = btype.color)}
                  onBlur={(e) => (e.target.style.borderColor = errors.bizName ? C.red : C.g200)}
                />
                {errors.bizName && <div style={{ color: C.red, fontSize: 11, marginTop: 3 }}>⚠ {errors.bizName}</div>}
              </div>
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.g600, marginBottom: 7 }}>
                  Tagline <span style={{ color: C.g400, fontWeight: 400 }}>(optional)</span>
                </label>
                <input
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Your health is our priority"
                  style={{ width: '100%', padding: '11px 14px', fontSize: 14, border: `2px solid ${C.g200}`, borderRadius: 10, outline: 'none', color: C.ink, boxSizing: 'border-box' }}
                  onFocus={(e) => (e.target.style.borderColor = btype.color)}
                  onBlur={(e) => (e.target.style.borderColor = C.g200)}
                />
              </div>
              <div style={{ background: btype.bg, borderRadius: 12, padding: 16, border: `1px solid ${btype.color}28` }}>
                <div style={{ fontSize: 10, color: C.g500, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 10 }}>Live Preview</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 10, background: btype.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{btype.icon}</div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: C.ink }}>{bizName || 'Your Business Name'}</div>
                    <div style={{ fontSize: 12, color: C.g500, marginTop: 1 }}>{tagline || btype.desc}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                  {active.map((s) => (
                    <span key={s.id} style={{ background: s.color + '18', color: s.color, fontSize: 11, fontWeight: 600, padding: '2px 9px', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 3 }}>
                      {s.icon} {s.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ background: C.white, borderRadius: 16, padding: 24, boxShadow: '0 1px 8px rgba(0,0,0,0.06)', border: `1px solid ${C.g100}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.g800 }}>⚙️ Queue Services</div>
                <Btn size="sm" variant="ghost" onClick={() => setShowAdd(!showAdd)}>+ Add</Btn>
              </div>
              {errors.services && <div style={{ color: C.red, fontSize: 11, background: '#FEF2F2', padding: '7px 11px', borderRadius: 8 }}>⚠ {errors.services}</div>}

              {showAdd && (
                <div style={{ background: C.g50, borderRadius: 11, padding: 14, border: `1px solid ${C.g200}` }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.g700, marginBottom: 10 }}>New Service</div>
                  <input
                    value={newSvc.name}
                    onChange={(e) => setNewSvc((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Service name"
                    style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: `1px solid ${C.g200}`, borderRadius: 8, outline: 'none', color: C.ink, boxSizing: 'border-box', marginBottom: 10 }}
                  />
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 10, color: C.g500, marginBottom: 3 }}>Prefix</div>
                      <input
                        value={newSvc.prefix}
                        onChange={(e) => setNewSvc((p) => ({ ...p, prefix: e.target.value.slice(0, 2).toUpperCase() }))}
                        style={{ width: '100%', padding: 7, fontSize: 14, border: `1px solid ${C.g200}`, borderRadius: 7, outline: 'none', textAlign: 'center', fontWeight: 700, color: C.ink }}
                      />
                    </div>
                    <div style={{ flex: 3 }}>
                      <div style={{ fontSize: 10, color: C.g500, marginBottom: 3 }}>Icon</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                        {ICONS.slice(0, 12).map((ico) => (
                          <button
                            key={ico}
                            onClick={() => setNewSvc((p) => ({ ...p, icon: ico }))}
                            style={{ fontSize: 14, padding: 3, borderRadius: 5, border: `2px solid ${newSvc.icon === ico ? btype.color : 'transparent'}`, background: newSvc.icon === ico ? btype.bg : 'transparent', cursor: 'pointer' }}
                          >
                            {ico}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 10, color: C.g500, marginBottom: 4 }}>Color</div>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      {COLORS.map((c) => (
                        <button
                          key={c}
                          onClick={() => setNewSvc((p) => ({ ...p, color: c }))}
                          style={{ width: 20, height: 20, borderRadius: '50%', background: c, border: `3px solid ${newSvc.color === c ? C.g900 : 'transparent'}`, cursor: 'pointer' }}
                        />
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Btn size="sm" onClick={addSvc} disabled={!newSvc.name.trim()} sx={{ flex: 1, justifyContent: 'center' }}>Add</Btn>
                    <Btn size="sm" variant="ghost" onClick={() => setShowAdd(false)} sx={{ flex: 1, justifyContent: 'center' }}>Cancel</Btn>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, maxHeight: 280, overflowY: 'auto' }}>
                {services.map((svc) => (
                  <div
                    key={svc.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '9px 11px',
                      borderRadius: 10,
                      border: `2px solid ${svc.active ? svc.color + '40' : C.g200}`,
                      background: svc.active ? svc.color + '07' : C.g50,
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ width: 34, height: 34, borderRadius: 8, background: svc.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, flexShrink: 0 }}>{svc.icon}</div>
                    <div style={{ flex: 1 }}>
                      {editId === svc.id ? (
                        <input
                          autoFocus
                          defaultValue={svc.name}
                          onBlur={(e) => {
                            updateSvc(svc.id, 'name', e.target.value);
                            setEditId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              updateSvc(svc.id, 'name', (e.target as HTMLInputElement).value);
                              setEditId(null);
                            }
                          }}
                          style={{ fontSize: 13, fontWeight: 600, border: `1px solid ${svc.color}`, borderRadius: 6, padding: '2px 7px', outline: 'none', color: C.ink, width: '100%' }}
                        />
                      ) : (
                        <div style={{ fontSize: 13, fontWeight: 600, color: svc.active ? C.ink : C.g400 }}>{svc.name}</div>
                      )}
                      <div style={{ fontSize: 10, color: C.g400 }}>
                        Prefix: <strong style={{ color: svc.color }}>{svc.prefix}</strong>
                      </div>
                      <button
                        onClick={() => setExpandedSvcId((p) => (p === svc.id ? null : svc.id))}
                        style={{ marginTop: 6, border: `1px solid ${C.g200}`, background: C.white, borderRadius: 6, padding: '3px 7px', fontSize: 11, cursor: 'pointer', color: C.g600 }}
                      >
                        {(svc.providers ?? []).length} rooms ▼
                      </button>
                    </div>
                    <button onClick={() => setEditId(editId === svc.id ? null : svc.id)} style={{ width: 24, height: 24, borderRadius: 6, border: `1px solid ${C.g200}`, background: C.white, cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✏️</button>
                    <button onClick={() => removeSvc(svc.id)} style={{ width: 24, height: 24, borderRadius: 6, border: '1px solid #FECACA', background: '#FEF2F2', cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🗑</button>
                    <button
                      onClick={() => toggleSvc(svc.id)}
                      style={{ width: 38, height: 20, borderRadius: 10, border: 'none', cursor: 'pointer', background: svc.active ? svc.color : C.g300, transition: 'background 0.2s', position: 'relative', flexShrink: 0 }}
                    >
                      <div style={{ width: 14, height: 14, borderRadius: '50%', background: C.white, position: 'absolute', top: 3, left: svc.active ? 21 : 3, transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
                    </button>
                  </div>
                ))}
              </div>
              {expandedSvcId && (
                <div style={{ marginTop: 6, background: C.g50, borderRadius: 10, padding: 10, border: `1px solid ${C.g200}` }}>
                  {services
                    .filter((s) => s.id === expandedSvcId)
                    .map((svc) => (
                      <div key={svc.id} style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                        {(svc.providers ?? []).map((provider, providerIdx) => (
                          <div key={providerIdx} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                            <input
                              value={provider}
                              onChange={(e) => updateProviderName(svc.id, providerIdx, e.target.value)}
                              placeholder={`Room ${providerIdx + 1} / Doctor`}
                              style={{ flex: 1, fontSize: 12, border: `1px solid ${C.g200}`, borderRadius: 7, padding: '6px 8px', outline: 'none', color: C.ink }}
                            />
                            <button onClick={() => removeProvider(svc.id, providerIdx)} style={{ border: '1px solid #FECACA', background: '#FEF2F2', borderRadius: 6, padding: '6px 9px', cursor: 'pointer' }}>🗑</button>
                          </div>
                        ))}
                        <button onClick={() => addProvider(svc.id)} style={{ border: `1px dashed ${svc.color}`, background: svc.color + '10', color: svc.color, borderRadius: 7, padding: '7px 9px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>+ Add Room</button>
                      </div>
                    ))}
                </div>
              )}
              <div style={{ fontSize: 11, color: C.g400, textAlign: 'center' }}>{active.length} of {services.length} services active</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 }}>
            <Btn variant="ghost" onClick={() => setStep(0)}>← Change Type</Btn>
            <button
              onClick={handleSetupNext}
              style={{ padding: '12px 28px', borderRadius: 11, border: 'none', background: `linear-gradient(135deg,${btype.color},${btype.color}cc)`, color: C.white, fontSize: 15, fontWeight: 700, cursor: 'pointer' }}
            >
              Review Setup →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2 && setupData && btype) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#F0F7FF,#FAFAFA 60%,#F5F3FF)', padding: '48px 24px 80px', fontFamily: "'DM Sans',sans-serif" }}>
        <style>{FONT_STYLE}</style>
        <div style={{ maxWidth: 680, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 36 }}>
            <QmaticLogo dark />
            <Badge color={C.green}>SETUP · STEP 3 OF 3</Badge>
          </div>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ fontSize: 52, marginBottom: 8 }}>🎉</div>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(24px,4vw,36px)', fontWeight: 800, color: C.ink, letterSpacing: '-0.03em', marginBottom: 8 }}>Everything looks great!</h2>
            <p style={{ color: C.g500, fontSize: 15 }}>Review your setup before going live.</p>
          </div>

          <div style={{ background: C.white, borderRadius: 20, padding: 32, boxShadow: '0 2px 20px rgba(0,0,0,0.07)', border: `1px solid ${C.g100}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingBottom: 22, borderBottom: `1px solid ${C.g100}`, marginBottom: 22 }}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: btype.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>{btype.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: C.ink }}>{setupData.bizName}</div>
                <div style={{ fontSize: 13, color: C.g500, marginTop: 2 }}>{setupData.tagline || btype.desc}</div>
                <div style={{ marginTop: 6 }}>
                  <Badge color={btype.color}>{btype.label}</Badge>
                </div>
              </div>
              <Btn size="sm" variant="ghost" onClick={() => setStep(1)}>Edit</Btn>
            </div>
            <div style={{ marginBottom: 22 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.g700, marginBottom: 12 }}>Active Services ({setupData.services.length})</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {setupData.services.map((svc) => (
                  <div key={svc.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', borderRadius: 10, background: svc.color + '10', border: `1px solid ${svc.color}28` }}>
                    <div style={{ width: 34, height: 34, borderRadius: 8, background: svc.color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17 }}>{svc.icon}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: C.ink }}>{svc.name}</div>
                      <div style={{ fontSize: 10, color: C.g400 }}>
                        Tickets: <strong style={{ color: svc.color }}>{svc.prefix}001+</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ background: C.g50, borderRadius: 12, padding: 16, marginBottom: 22 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.g700, marginBottom: 10 }}>✅ You'll have access to</div>
              {[
                `Customer kiosk with your ${setupData.services.length} services`,
                'Real-time staff dashboard with queue controls',
                'Waiting room TV display',
                `Ticket prefixes: ${setupData.services.slice(0, 3).map((s) => s.prefix + '001').join(', ')}${setupData.services.length > 3 ? '…' : ''}`,
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: C.g600, marginBottom: 6 }}>
                  <span style={{ color: C.green }}>✓</span>
                  {item}
                </div>
              ))}
            </div>
            <button
              onClick={() => onComplete({ businessType: btype, ...setupData })}
              style={{ width: '100%', padding: 15, borderRadius: 12, border: 'none', background: `linear-gradient(135deg,${btype.color},${btype.color}cc)`, color: C.white, fontSize: 16, fontWeight: 700, cursor: 'pointer', boxShadow: `0 4px 20px ${btype.color}44` }}
            >
              🚀 Launch My Queue System
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
