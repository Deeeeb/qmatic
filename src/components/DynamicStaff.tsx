import { useState } from 'react';
import { C } from '../constants/tokens';
import type { QmaticConfig } from './types';
import type { DefaultService } from '../constants/businessTypes';
import { Badge } from './Badge';

interface DynamicStaffProps {
  config: QmaticConfig;
}

type QueuePersonStatus = 'serving' | 'waiting' | 'done' | 'skipped';

interface QueuePerson {
  id: string;
  name: string;
  service: string;
  status: QueuePersonStatus;
}

const NAMES_A = ['Alex Rivera', 'Jordan Lee', 'Sam Park', 'Casey Kim', 'Morgan Chen'];
const NAMES_B = ['Taylor Reyes', 'Quinn Santos', 'Avery Lim', 'Blake Wilson', 'Riley Nair'];

function initialQueues(services: DefaultService[]): Record<string, QueuePerson[]> {
  const q: Record<string, QueuePerson[]> = {};
  services.forEach((svc, i) => {
    const names = i % 2 === 0 ? NAMES_A : NAMES_B;
    q[svc.id] = names.map((name, j) => ({
      id: `${svc.prefix}${String(100 + j).padStart(3, '0')}`,
      name,
      service: svc.name,
      status: j === 0 ? 'serving' : 'waiting',
    }));
  });
  return q;
}

export function DynamicStaff({ config }: DynamicStaffProps) {
  const { bizName, services } = config;
  const [aIdx, setAIdx] = useState(0);
  const [queues, setQueues] = useState<Record<string, QueuePerson[]>>(() => initialQueues(services));
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'warn' | 'info' } | null>(null);

  function showToast(msg: string, type: 'success' | 'warn' | 'info' = 'success') {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  }

  const asvc = services[aIdx];
  const aq = asvc ? queues[asvc.id] ?? [] : [];
  const serving = aq.find((q) => q.status === 'serving');
  const waiting = aq.filter((q) => q.status === 'waiting');

  function mutate(fn: (arr: QueuePerson[]) => QueuePerson[]) {
    if (!asvc) return;
    setQueues((p) => ({ ...p, [asvc.id]: fn(p[asvc.id] ?? []) }));
  }

  function callNext() {
    mutate((q) => {
      const c = [...q];
      const si = c.findIndex((x) => x.status === 'serving');
      const wi = c.findIndex((x) => x.status === 'waiting');
      if (si !== -1) c[si].status = 'done';
      if (wi !== -1) {
        c[wi].status = 'serving';
        showToast(`Calling ${c[wi].id} – ${c[wi].name}`);
      } else showToast('Queue is empty!', 'info');
      return c;
    });
  }

  function markDone() {
    if (!serving) return;
    mutate((q) => q.map((x) => (x.id === serving.id ? { ...x, status: 'done' as const } : x)));
    showToast(`${serving.id} marked done ✓`);
  }

  function skip() {
    if (!serving) return;
    mutate((q) => {
      const c = [...q];
      const si = c.findIndex((x) => x.id === serving.id);
      c[si].status = 'skipped';
      const wi = c.findIndex((x) => x.status === 'waiting');
      if (wi !== -1) {
        c[wi].status = 'serving';
        showToast(`Skipped. Now: ${c[wi].id}`, 'warn');
      }
      return c;
    });
  }

  function recall() {
    if (serving) showToast(`Recalling ${serving.id} – ${serving.name}`, 'info');
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', background: C.g100, fontFamily: "'DM Sans',sans-serif" }}>
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: 68,
            right: 20,
            zIndex: 100,
            background: toast.type === 'success' ? C.green : toast.type === 'warn' ? C.amber : C.blue,
            color: C.white,
            padding: '11px 18px',
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 600,
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
          }}
        >
          {toast.type === 'success' ? '✓ ' : toast.type === 'warn' ? '⚠ ' : 'ℹ '}
          {toast.msg}
        </div>
      )}
      <div style={{ maxWidth: 1080, margin: '0 auto', padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: C.g900, letterSpacing: '-0.02em' }}>Staff Dashboard — {bizName}</div>
            <div style={{ fontSize: 12, color: C.g400 }}>Real-time queue management</div>
          </div>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            {services.map((svc, i) => {
              const w = (queues[svc.id] ?? []).filter((x) => x.status === 'waiting').length;
              return (
                <button
                  key={svc.id}
                  onClick={() => setAIdx(i)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '7px 13px',
                    borderRadius: 8,
                    border: `2px solid ${aIdx === i ? svc.color : C.g200}`,
                    background: aIdx === i ? svc.color + '15' : C.white,
                    color: aIdx === i ? svc.color : C.g600,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {svc.icon} {svc.name}
                  {w > 0 && (
                    <span style={{ background: svc.color, color: C.white, borderRadius: '50%', width: 17, height: 17, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700 }}>
                      {w}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div style={{ background: C.white, borderRadius: 16, overflow: 'hidden', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' }}>
              <div style={{ background: `linear-gradient(135deg,${asvc?.color}dd,${asvc?.color})`, padding: '18px 22px' }}>
                <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 7 }}>🔊 Now Serving · {asvc?.name}</div>
                {serving ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                    <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: '9px 16px' }}>
                      <div style={{ color: C.white, fontSize: 32, fontWeight: 900 }}>{serving.id}</div>
                    </div>
                    <div>
                      <div style={{ color: C.white, fontSize: 19, fontWeight: 700 }}>{serving.name}</div>
                      <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 3 }}>{serving.service}</div>
                    </div>
                  </div>
                ) : (
                  <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 14 }}>No patient currently serving</div>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '13px 22px' }}>
                {[
                  ['Waiting', waiting.length, C.blue],
                  ['Served', (queues[asvc?.id ?? ''] ?? []).filter((q) => q.status === 'done').length, C.green],
                  ['Skipped', (queues[asvc?.id ?? ''] ?? []).filter((q) => q.status === 'skipped').length, C.amber],
                ].map(([l, v, col]) => (
                  <div key={l} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: col as string }}>{v}</div>
                    <div style={{ fontSize: 11, color: C.g400 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { label: 'Call Next', icon: '📣', fn: callNext, bg: asvc?.color, col: C.white },
                { label: 'Recall', icon: '🔁', fn: recall, bg: C.white, col: C.g700, bd: C.g200 },
                { label: 'Done', icon: '✅', fn: markDone, bg: C.green, col: C.white },
                { label: 'Skip', icon: '⏭', fn: skip, bg: C.white, col: C.amber, bd: C.amber },
              ].map((btn) => (
                <button
                  key={btn.label}
                  onClick={btn.fn}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '15px 10px',
                    borderRadius: 13,
                    border: `2px solid ${(btn as { bd?: string }).bd ?? btn.bg}`,
                    background: btn.bg,
                    color: btn.col,
                    cursor: 'pointer',
                    gap: 4,
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
                >
                  <span style={{ fontSize: 20 }}>{btn.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{btn.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div style={{ background: C.white, borderRadius: 16, boxShadow: '0 1px 8px rgba(0,0,0,0.06)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '15px 19px', borderBottom: `1px solid ${C.g100}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.g900 }}>Queue · {asvc?.name}</div>
              <Badge color={asvc?.color ?? C.blue}>{waiting.length} waiting</Badge>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', maxHeight: 400 }}>
              {waiting.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 20px', gap: 8 }}>
                  <span style={{ fontSize: 34 }}>🎉</span>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.g500 }}>Queue is clear!</div>
                </div>
              ) : (
                waiting.map((p, idx) => (
                  <div
                    key={p.id}
                    style={{ display: 'flex', alignItems: 'center', padding: '12px 19px', gap: 11, borderBottom: `1px solid ${C.g100}` }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = C.g50)}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <div style={{ width: 27, height: 27, borderRadius: '50%', background: asvc?.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: asvc?.color, flexShrink: 0 }}>{idx + 1}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: C.g900 }}>{p.id}</span>
                        {idx === 0 && <Badge color={C.amber}>NEXT</Badge>}
                      </div>
                      <div style={{ fontSize: 12, color: C.g500 }}>{p.name}</div>
                    </div>
                    <div style={{ fontSize: 11, color: C.g400 }}>~{(idx + 1) * 8}m</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
