import { useState, useEffect } from 'react';
import { C } from '../constants/tokens';
import type { QmaticConfig } from './types';
import type { DefaultService } from '../constants/businessTypes';
import { Btn } from './Btn';
import { queueAddTicket, queueAppointmentCheckIn } from '../lib/queue';

interface DynamicKioskProps {
  config: QmaticConfig;
  /** App top nav is hidden (customer mode) — use full viewport, not 100vh−56px. */
  standAloneChrome?: boolean;
}

export function DynamicKiosk({ config, standAloneChrome = false }: DynamicKioskProps) {
  const { businessType: bt, bizName, tagline, services } = config;
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState<DefaultService | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [ticket, setTicket] = useState<string | null>(null);
  const [qpos, setQpos] = useState<number | null>(null);
  const [apptCode, setApptCode] = useState('');
  const [apptTicket, setApptTicket] = useState<string | null>(null);
  const [cd, setCd] = useState(8);
  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(document.fullscreenElement));
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'warn' | 'error' | 'info' } | null>(null);

  function showToast(msg: string, type: 'success' | 'warn' | 'error' | 'info' = 'success') {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  useEffect(() => {
    if (step === 2) {
      const t = setInterval(
        () =>
          setCd((c) => {
            if (c <= 1) {
              clearInterval(t);
              reset();
              return 8;
            }
            return c - 1;
          }),
        1000
      );
      return () => clearInterval(t);
    }
  }, [step]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isFullscreen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [isFullscreen]);

  function reset() {
    setStep(0);
    setSel(null);
    setName('');
    setPhone('');
    setTicket(null);
    setQpos(null);
    setApptCode('');
    setApptTicket(null);
    setCd(8);
    setLoading(false);
  }

  async function submit() {
    if (!config.companyId) {
      showToast('Queue not configured for this business.', 'error');
      return;
    }
    if (!sel) return;
    if (!name.trim()) return;

    try {
      setLoading(true);
      const res = await queueAddTicket({
        companyId: config.companyId,
        serviceId: sel.id,
        serviceName: sel.name,
        ticketPrefix: sel.prefix,
        customerName: name.trim(),
        customerPhone: phone.trim() || null,
      });
      setTicket(res.ticket_code);
      setQpos(res.queue_position);
      setStep(2);
    } catch (e) {
      const msg = (e as { message?: string })?.message ?? 'Failed to add ticket';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: isFullscreen || standAloneChrome ? '100vh' : 'calc(100vh - 56px)',
        background: C.g50,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        fontFamily: "'DM Sans',sans-serif",
        position: 'relative',
      }}
    >
      <div style={{ width: '100%', maxWidth: 660, background: C.white, borderRadius: 20, boxShadow: '0 4px 40px rgba(0,0,0,0.09)', overflow: 'hidden' }}>
        {toast && (
          <div
            style={{
              position: 'absolute',
              top: 80,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 200,
              background: toast.type === 'error' ? C.red : toast.type === 'warn' ? C.amber : toast.type === 'info' ? C.blue : C.green,
              color: C.white,
              padding: '11px 18px',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 700,
              boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
              width: 'min(520px, calc(100% - 30px))',
              textAlign: 'center',
            }}
          >
            {toast.type === 'error' ? '⚠ ' : toast.type === 'warn' ? '⚠ ' : toast.type === 'info' ? 'ℹ ' : '✓ '}
            {toast.msg}
          </div>
        )}
        <div style={{ background: `linear-gradient(135deg,${bt.color}dd,${bt.color})`, padding: '26px 34px', display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 12, width: 50, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{bt.icon}</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ color: C.white, fontSize: 21, fontWeight: 700, letterSpacing: '-0.02em' }}>Welcome to {bizName}</div>
            <div style={{ color: 'rgba(255,255,255,0.72)', fontSize: 13, marginTop: 2 }}>{tagline || "Join the queue — we'll be with you shortly"}</div>
          </div>
        </div>
        <div style={{ display: 'flex', padding: '13px 34px', gap: 8, borderBottom: `1px solid ${C.g100}` }}>
          {['Select Service', 'Your Details', 'Confirmation'].map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7, flex: 1 }}>
              <div
                style={{
                  width: 23,
                  height: 23,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 10,
                  fontWeight: 700,
                  flexShrink: 0,
                  background: step > i ? C.green : step === i ? bt.color : C.g200,
                  color: step >= i ? C.white : C.g400,
                }}
              >
                {step > i ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: 11, fontWeight: 500, color: step === i ? C.g800 : C.g400, whiteSpace: 'nowrap' }}>{s}</span>
              {i < 2 && <div style={{ flex: 1, height: 1, background: step > i ? C.green : C.g200 }} />}
            </div>
          ))}
        </div>
        <div style={{ padding: '26px 34px' }}>
          {step === 0 && (
            <div>
              <div style={{ fontSize: 17, fontWeight: 700, color: C.g900, marginBottom: 4 }}>What do you need today?</div>
              <div style={{ fontSize: 13, color: C.g500, marginBottom: 18 }}>Tap a service to get started</div>
              <div style={{ display: 'grid', gridTemplateColumns: services.length <= 3 ? '1fr' : '1fr 1fr', gap: 11 }}>
                {services.map((svc) => (
                  <button
                    key={svc.id}
                    onClick={() => {
                      setSel(svc);
                      setStep(1);
                    }}
                    style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '15px 18px', borderRadius: 13, border: `2px solid ${C.g200}`, background: C.white, cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = svc.color;
                      e.currentTarget.style.background = svc.color + '08';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = C.g200;
                      e.currentTarget.style.background = C.white;
                      e.currentTarget.style.transform = 'none';
                    }}
                  >
                    <div style={{ width: 46, height: 46, borderRadius: 11, background: svc.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{svc.icon}</div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: C.g900 }}>{svc.name}</div>
                      <div style={{ fontSize: 11, color: C.g400, marginTop: 1 }}>
                        Ticket: <strong style={{ color: svc.color }}>{svc.prefix}###</strong>
                      </div>
                    </div>
                    <span style={{ marginLeft: 'auto', color: C.g300, fontSize: 17 }}>›</span>
                  </button>
                ))}
              </div>
              <div style={{ marginTop: 18, paddingTop: 14, borderTop: `1px solid ${C.g100}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  onClick={() => {
                    setApptCode('');
                    setApptTicket(null);
                    setStep(3);
                  }}
                  style={{ width: '100%', padding: 13, borderRadius: 11, border: `2px solid ${C.g200}`, background: C.white, color: C.g700, fontSize: 14, fontWeight: 800, cursor: 'pointer' }}
                >
                  I have an appointment
                </button>
                <div style={{ fontSize: 12, color: C.g400, textAlign: 'center' }}>Enter your ticket code to check in.</div>
              </div>
            </div>
          )}
          {step === 1 && sel && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 20, padding: '11px 14px', background: sel.color + '10', borderRadius: 10, border: `1px solid ${sel.color}28` }}>
                <span style={{ fontSize: 20 }}>{sel.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: C.g500 }}>Selected service</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: C.g900 }}>{sel.name}</div>
                </div>
                <Btn size="sm" variant="ghost" onClick={() => setStep(0)}>Change</Btn>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { label: 'Your Name *', key: 'name' as const, val: name, set: setName, ph: 'Enter your full name', type: 'text' as const },
                  { label: 'Phone (optional)', key: 'phone' as const, val: phone, set: setPhone, ph: 'e.g. 0917 123 4567', type: 'tel' as const },
                ].map((f) => (
                  <div key={f.key}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.g700, marginBottom: 7 }}>{f.label}</label>
                    <input
                      autoFocus={f.key === 'name'}
                      type={f.type}
                      value={f.val}
                      onChange={(e) => f.set(e.target.value)}
                      placeholder={f.ph}
                      style={{ width: '100%', padding: '12px 14px', fontSize: 14, border: `2px solid ${C.g200}`, borderRadius: 11, outline: 'none', color: C.ink, boxSizing: 'border-box' }}
                      onFocus={(e) => (e.target.style.borderColor = bt.color)}
                      onBlur={(e) => (e.target.style.borderColor = C.g200)}
                    />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 11, marginTop: 22 }}>
                <Btn variant="ghost" onClick={() => setStep(0)} sx={{ flex: 1, justifyContent: 'center' }}>← Back</Btn>
                <button
                  onClick={submit}
                  disabled={loading || !name.trim() || !config.companyId}
                  style={{
                    flex: 2,
                    padding: 13,
                    borderRadius: 11,
                    border: 'none',
                    background: loading || !name.trim() || !config.companyId ? C.g200 : bt.color,
                    color: loading || !name.trim() || !config.companyId ? C.g400 : C.white,
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: loading || !name.trim() || !config.companyId ? 'not-allowed' : 'pointer',
                  }}
                >
                  {loading ? 'Please wait…' : 'Get My Ticket →'}
                </button>
              </div>
            </div>
          )}
          {step === 2 && ticket && sel && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 46, marginBottom: 6 }}>🎉</div>
              <div style={{ fontSize: 19, fontWeight: 700, color: C.g900, marginBottom: 4 }}>You're in the queue!</div>
              <div style={{ fontSize: 13, color: C.g500, marginBottom: 26 }}>Please take a seat. We'll call your number soon.</div>
              <div style={{ background: `linear-gradient(135deg,${bt.color}dd,${bt.color})`, borderRadius: 18, padding: 22, margin: '0 auto 22px', maxWidth: 270, boxShadow: `0 8px 32px ${bt.color}44` }}>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>You're checked in · {bizName}</div>
                <div style={{ color: C.white, fontSize: 32, fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1.08, wordBreak: 'break-word' }}>{name}</div>
                <div style={{ color: 'rgba(255,255,255,0.82)', fontSize: 14, marginTop: 8, fontWeight: 600 }}>
                  Ticket <span style={{ color: C.white }}>{ticket}</span>
                </div>
                <div style={{ display: 'flex', gap: 14, marginTop: 13, paddingTop: 13, borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                  {[
                    ['Service', sel.name],
                    ['Position', '#' + (qpos ?? 0)],
                    ['Est. Wait', '~' + ((qpos ?? 1) * 8) + 'm'],
                  ].map(([l, v]) => (
                    <div key={l}>
                      <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 9, textTransform: 'uppercase' }}>{l}</div>
                      <div style={{ color: C.white, fontSize: 12, fontWeight: 600 }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
              <button onClick={reset} style={{ width: '100%', padding: 11, borderRadius: 10, border: 'none', background: C.g100, color: C.g600, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                Start Over ({cd}s)
              </button>
            </div>
          )}

          {step === 3 && (
            <div>
              <div style={{ fontSize: 17, fontWeight: 700, color: C.g900, marginBottom: 6 }}>Appointment check-in</div>
              <div style={{ fontSize: 13, color: C.g500, marginBottom: 18 }}>Use your appointment ticket code</div>
              <input
                value={apptCode}
                onChange={(e) => setApptCode(e.target.value)}
                placeholder="e.g. Q12###"
                autoFocus
                style={{ width: '100%', padding: '12px 14px', fontSize: 14, border: `2px solid ${C.g200}`, borderRadius: 11, outline: 'none', color: C.ink, boxSizing: 'border-box', marginBottom: 16 }}
              />
              <div style={{ display: 'flex', gap: 11 }}>
                <Btn variant="ghost" onClick={reset} sx={{ flex: 1, justifyContent: 'center' }}>
                  ← Back
                </Btn>
                <button
                  onClick={async () => {
                    if (!config.companyId) {
                      showToast('Queue not configured for this business.', 'error');
                      return;
                    }
                    if (!apptCode.trim()) return;
                    try {
                      setLoading(true);
                      const row = await queueAppointmentCheckIn({ companyId: config.companyId, ticketCode: apptCode.trim() });
                      if (!row) {
                        showToast('Appointment not found (or already processed)', 'error');
                        return;
                      }
                      setApptTicket(row.ticket_code);
                      setStep(4);
                    } catch (e) {
                      showToast((e as { message?: string })?.message ?? 'Check-in failed', 'error');
                    } finally {
                      setLoading(false);
                    }
                  }}
                  disabled={loading || !apptCode.trim() || !config.companyId}
                  style={{
                    flex: 2,
                    padding: 13,
                    borderRadius: 11,
                    border: 'none',
                    background: loading || !apptCode.trim() || !config.companyId ? C.g200 : C.blue,
                    color: loading || !apptCode.trim() || !config.companyId ? C.g400 : C.white,
                    fontSize: 14,
                    fontWeight: 800,
                    cursor: loading || !apptCode.trim() || !config.companyId ? 'not-allowed' : 'pointer',
                  }}
                >
                  {loading ? 'Checking…' : 'Check in →'}
                </button>
              </div>
            </div>
          )}

          {step === 4 && apptTicket && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 46, marginBottom: 6 }}>✅</div>
              <div style={{ fontSize: 19, fontWeight: 800, color: C.g900, marginBottom: 4 }}>You're checked in</div>
              <div style={{ fontSize: 13, color: C.g500, marginBottom: 22 }}>Please wait to be called.</div>
              <div style={{ background: `linear-gradient(135deg,${bt.color}dd,${bt.color})`, borderRadius: 18, padding: 22, margin: '0 auto 22px', maxWidth: 310, boxShadow: `0 8px 32px ${bt.color}44` }}>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>
                  Appointment check-in
                </div>
                <div style={{ color: C.white, fontSize: 32, fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1.08, wordBreak: 'break-word' }}>
                  Ticket <span style={{ color: 'rgba(255,255,255,0.95)' }}>{apptTicket}</span>
                </div>
              </div>
              <button onClick={reset} style={{ width: '100%', padding: 11, borderRadius: 10, border: 'none', background: C.g100, color: C.g600, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
