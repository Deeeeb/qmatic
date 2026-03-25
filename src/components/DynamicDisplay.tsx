import { useEffect, useMemo, useState } from 'react';
import { C } from '../constants/tokens';
import { TIPS, ANNS } from '../constants/misc';
import type { QmaticConfig } from './types';
import type { QueueTicket } from '../lib/queue';
import { getQueueTickets, sortWaitingTickets, subscribeQueueTickets } from '../lib/queue';

interface DynamicDisplayProps {
  config: QmaticConfig;
  /** App top nav is hidden (customer mode) — use full viewport height. */
  standAloneChrome?: boolean;
}

export function DynamicDisplay({ config, standAloneChrome = false }: DynamicDisplayProps) {
  const { businessType: bt, bizName, services } = config;
  const [time, setTime] = useState(new Date());
  const [annIdx, setAnnIdx] = useState(0);
  const [tipIdx, setTipIdx] = useState(0);
  const [liveTickets, setLiveTickets] = useState<QueueTicket[]>([]);

  const serviceIds = useMemo(() => services.map((s) => s.id), [services]);
  const totalRooms = useMemo(
    () => services.reduce((sum, svc) => sum + Math.max(svc.providers?.length ?? 0, 1), 0),
    [services]
  );

  useEffect(() => {
    const t1 = setInterval(() => setTime(new Date()), 1000);
    const t2 = setInterval(() => setAnnIdx((i) => (i + 1) % ANNS.length), 5000);
    const t3 = setInterval(() => setTipIdx((i) => (i + 1) % TIPS.length), 7000);
    return () => {
      clearInterval(t1);
      clearInterval(t2);
      clearInterval(t3);
    };
  }, []);

  useEffect(() => {
    if (!config.companyId) return;
    let unsub: null | (() => void) = null;

    async function load() {
      const tickets = await getQueueTickets({ companyId: config.companyId!, serviceIds });
      setLiveTickets(tickets);
    }

    load()
      .then(() => {
        unsub = subscribeQueueTickets({ companyId: config.companyId!, onChange: load });
      })
      .catch(() => {
        // Keep TV running even if DB isn't reachable.
      });

    const poll = setInterval(() => {
      load().catch(() => {});
    }, 30_000);

    return () => {
      unsub?.();
      clearInterval(poll);
    };
  }, [config.companyId, serviceIds]);

  return (
    <div
      style={{
        minHeight: standAloneChrome ? '100vh' : 'calc(100vh - 56px)',
        background: '#080C18',
        fontFamily: "'DM Sans',sans-serif",
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ padding: '13px 26px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 33, height: 33, borderRadius: 8, background: bt.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{bt.icon}</div>
          <div>
            <div style={{ color: C.white, fontSize: 15, fontWeight: 800 }}>{bizName}</div>
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 10 }}>Live Queue · Powered by Qmatic</div>
          </div>
        </div>
        <div style={{ color: C.white, fontSize: 24, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</div>
      </div>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '70% 30%' }}>
        <div style={{ padding: '18px 26px', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 13 }}>🔊 Now Serving</div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                totalRooms <= 2
                  ? '1fr'
                  : totalRooms <= 6
                    ? '1fr 1fr'
                    : '1fr 1fr 1fr',
              gap: 13,
              marginBottom: 18,
            }}
          >
            {services.map((svc) => {
              const rooms = svc.providers?.length ? svc.providers : ['Room 1'];
              const servingByRoom = rooms.map((room) => ({
                room,
                ticket: liveTickets.find(
                  (t) => t.service_id === svc.id && t.status === 'serving' && (t.room_id ?? 'Room 1') === room
                ),
              }));
              return (
                <div key={svc.id} style={{ background: 'rgba(255,255,255,0.04)', border: `2px solid ${svc.color}38`, borderRadius: 13, padding: '17px 20px' }}>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 9 }}>{svc.icon} {svc.name}</div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        rooms.length <= 1
                          ? '1fr'
                          : rooms.length <= 4
                            ? '1fr 1fr'
                            : '1fr 1fr 1fr',
                      gap: 8,
                    }}
                  >
                    {servingByRoom.map(({ room, ticket }) => (
                      <div key={room} style={{ border: `1px solid ${svc.color}40`, borderRadius: 9, padding: '8px 10px', background: 'rgba(255,255,255,0.03)' }}>
                        <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 9, fontWeight: 700, marginBottom: 5 }}>{room}</div>
                        {ticket ? (
                          <>
                            <div style={{ color: svc.color, fontSize: 24, fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1 }}>{ticket.ticket_code}</div>
                            <div style={{ color: C.white, fontSize: 12, fontWeight: 600, marginTop: 4 }}>{ticket.customer_name}</div>
                          </>
                        ) : (
                          <div style={{ color: 'rgba(255,255,255,0.22)', fontSize: 12 }}>—</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 11 }}>⏳ Next In Queue</div>
          <div style={{ display: 'grid', gridTemplateColumns: services.length === 1 ? '1fr' : '1fr 1fr', gap: 11 }}>
            {services.map((svc) => {
              const waiting = sortWaitingTickets(liveTickets.filter((t) => t.service_id === svc.id && t.status === 'waiting'));
              return (
                <div key={svc.id}>
                  <div style={{ color: 'rgba(255,255,255,0.22)', fontSize: 9, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600, marginBottom: 5 }}>{svc.name}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {waiting.slice(0, 3).map((p, i) => (
                      <div
                        key={p.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '9px 13px',
                          background: i === 0 ? svc.color + '1E' : 'rgba(255,255,255,0.025)',
                          borderRadius: 8,
                          border: `1px solid ${i === 0 ? svc.color + '45' : 'rgba(255,255,255,0.05)'}`,
                        }}
                      >
                        <span style={{ color: i === 0 ? svc.color : 'rgba(255,255,255,0.25)', fontSize: 18, fontWeight: 800, minWidth: 46 }}>{p.ticket_code}</span>
                        <span style={{ color: i === 0 ? C.white : 'rgba(255,255,255,0.4)', fontSize: 13, fontWeight: i === 0 ? 600 : 400 }}>{p.customer_name}</span>
                        {i === 0 && (
                          <span style={{ marginLeft: 'auto', fontSize: 8, background: '#D9770622', color: '#D97706', fontWeight: 700, padding: '2px 6px', borderRadius: 5 }}>NEXT</span>
                        )}
                      </div>
                    ))}
                    {waiting.length === 0 && <div style={{ color: 'rgba(255,255,255,0.16)', fontSize: 12, padding: '9px 13px' }}>None waiting</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ background: `linear-gradient(135deg,${bt.color}cc,${bt.color})`, padding: '17px 20px' }}>
            <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 9, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 5 }}>📢 Notice</div>
            <div style={{ color: C.white, fontSize: 13, fontWeight: 600, lineHeight: 1.5 }}>{ANNS[annIdx]}</div>
          </div>
          <div style={{ padding: '17px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', flex: 1 }}>
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 9 }}>💡 Health Tip</div>
            <div style={{ fontSize: 30, marginBottom: 7 }}>{TIPS[tipIdx].split(' ')[0]}</div>
            <div style={{ color: 'rgba(255,255,255,0.72)', fontSize: 13, lineHeight: 1.6 }}>{TIPS[tipIdx].slice(TIPS[tipIdx].indexOf(' ') + 1)}</div>
          </div>
          <div style={{ padding: '15px 20px' }}>
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 9 }}>Queue Status</div>
            {services.map((svc) => {
              const w = liveTickets.filter((t) => t.service_id === svc.id && t.status === 'waiting').length;
              return (
                <div key={svc.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 }}>
                  <span style={{ color: 'rgba(255,255,255,0.42)', fontSize: 11 }}>{svc.icon} {svc.name}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ height: 4, width: Math.max(w * 8, 4), maxWidth: 55, borderRadius: 2, background: svc.color }} />
                    <span style={{ color: svc.color, fontWeight: 800, fontSize: 14, minWidth: 18 }}>{w}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ padding: '10px 20px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: C.green }} />
            <span style={{ color: 'rgba(255,255,255,0.18)', fontSize: 10 }}>Qmatic · Live Display</span>
          </div>
        </div>
      </div>
    </div>
  );
}
