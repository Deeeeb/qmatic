import { useEffect, useMemo, useState } from 'react';
import { C } from '../constants/tokens';
import type { QmaticConfig } from './types';
import { Badge } from './Badge';
import { Btn } from './Btn';
import { updateCompany } from '../lib/db';
import type { QueueTicket } from '../lib/queue';
import {
  getQueueHistoryCounts,
  getQueueTickets,
  queueAppointmentCheckIn,
  queueCreateAppointment,
  queueCallNextShared,
  queueMarkTicketDone,
  queueRecallTicket,
  queueSkipServingTicket,
  sortWaitingTickets,
  subscribeQueueTickets,
} from '../lib/queue';

interface DynamicStaffProps {
  config: QmaticConfig;
}

export function DynamicStaff({ config }: DynamicStaffProps) {
  const { bizName, services } = config;
  const [aIdx, setAIdx] = useState(0);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'warn' | 'info' } | null>(null);
  const [liveTickets, setLiveTickets] = useState<QueueTicket[]>([]);
  const [historyCounts, setHistoryCounts] = useState<{ doneCount: number; skippedCount: number } | null>(null);
  const [ticketRoomMap, setTicketRoomMap] = useState<Record<string, string>>({});
  const [apptName, setApptName] = useState('');
  const [apptPhone, setApptPhone] = useState('');
  const [apptWhen, setApptWhen] = useState<string>(() => {
    const d = new Date(Date.now() + 60 * 60_000);
    const pad = (n: number) => String(n).padStart(2, '0');
    // datetime-local expects `YYYY-MM-DDTHH:mm` (local time, no timezone)
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });
  const [roomMap, setRoomMap] = useState<Record<string, string[]>>(
    Object.fromEntries(services.map((s) => [s.id, s.providers?.length ? s.providers : ['Room 1']]))
  );
  const [showManageRooms, setShowManageRooms] = useState(false);
  const [showCreateAppointmentModal, setShowCreateAppointmentModal] = useState(false);
  const [creatingAppointment, setCreatingAppointment] = useState(false);

  function showToast(msg: string, type: 'success' | 'warn' | 'info' = 'success') {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  }

  const asvc = services[aIdx];
  const serviceIds = useMemo(() => services.map((s) => s.id), [services]);
  const rooms = asvc ? roomMap[asvc.id] ?? ['Room 1'] : ['Room 1'];
  const activeServiceId = asvc?.id;

  const serviceTickets = useMemo(() => {
    if (!asvc) return [] as QueueTicket[];
    return liveTickets.filter((t) => t.service_id === asvc.id);
  }, [asvc, liveTickets]);

  const serving = serviceTickets.filter((t) => t.status === 'serving');
  const waiting = useMemo(
    () => sortWaitingTickets(serviceTickets.filter((t) => t.status === 'waiting')),
    [serviceTickets]
  );

  const upcoming = useMemo(
    () =>
      [...serviceTickets.filter((t) => t.status === 'upcoming')].sort((a, b) => {
        const at = a.appointment_at ? new Date(a.appointment_at).getTime() : Number.POSITIVE_INFINITY;
        const bt = b.appointment_at ? new Date(b.appointment_at).getTime() : Number.POSITIVE_INFINITY;
        return at - bt;
      }),
    [serviceTickets]
  );

  const waitingCountByService = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of services) counts[s.id] = 0;
    for (const t of liveTickets) {
      if (t.status === 'waiting') counts[t.service_id] = (counts[t.service_id] ?? 0) + 1;
    }
    return counts;
  }, [liveTickets, services]);

  const upcomingCountByService = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of services) counts[s.id] = 0;
    for (const t of liveTickets) {
      if (t.status === 'upcoming') counts[t.service_id] = (counts[t.service_id] ?? 0) + 1;
    }
    return counts;
  }, [liveTickets, services]);

  async function refreshTickets() {
    if (!config.companyId || !serviceIds.length) return;
    const tickets = await getQueueTickets({ companyId: config.companyId, serviceIds });
    setLiveTickets(tickets);
    return tickets;
  }

  async function refreshHistory() {
    if (!config.companyId || !activeServiceId) return;
    const counts = await getQueueHistoryCounts({ companyId: config.companyId, serviceId: activeServiceId });
    setHistoryCounts(counts);
  }

  useEffect(() => {
    if (!config.companyId) return;
    let unsub: null | (() => void) = null;
    refreshTickets()
      .then(() => {
        unsub = subscribeQueueTickets({ companyId: config.companyId!, onChange: refreshTickets });
      })
      .catch(() => {});
    const poll = setInterval(() => {
      refreshTickets().catch(() => {});
    }, 30_000);
    return () => {
      unsub?.();
      clearInterval(poll);
    };
  }, [config.companyId, serviceIds]);

  useEffect(() => {
    if (!config.companyId || !activeServiceId) return;
    refreshHistory().catch(() => setHistoryCounts(null));
  }, [config.companyId, activeServiceId]);

  const servingByRoom = useMemo(() => {
    const map: Record<string, QueueTicket | null> = {};
    for (const room of rooms) map[room] = null;
    const roomSet = new Set(rooms);
    const unassigned: QueueTicket[] = [];
    for (const t of serving) {
      const owner = t.room_id ?? ticketRoomMap[t.id];
      if (owner && roomSet.has(owner) && !map[owner]) map[owner] = t;
      else unassigned.push(t);
    }
    for (const room of rooms) if (!map[room]) map[room] = unassigned.shift() ?? null;
    return map;
  }, [rooms, serving, ticketRoomMap]);

  function isAppointment(t: QueueTicket) {
    return t.appointment_at != null;
  }

  function isRisk(t: QueueTicket) {
    if (!isAppointment(t)) return false;
    if (t.appointment_no_show_risk_at != null) return true;
    const at = t.appointment_at ? new Date(t.appointment_at).getTime() : null;
    if (at == null) return false;
    const confirmed = t.appointment_confirmed_at != null || t.appointment_boosted_at != null;
    return !confirmed && at <= Date.now();
  }

  async function callNext(room: string) {
    if (!config.companyId || !asvc) return;
    try {
      const current = servingByRoom[room];
      if (current) {
        // Advance flow: treat "Call Next" as done + next when room is occupied.
        await queueMarkTicketDone({ ticketId: current.id });
        setTicketRoomMap((p) => {
          const n = { ...p };
          delete n[current.id];
          return n;
        });
      }
      const row = await queueCallNextShared({ companyId: config.companyId, serviceId: asvc.id, roomId: room });
      if (!row) {
        if (current) {
          showToast(`${room}: current patient completed. Queue is now empty.`, 'info');
          await Promise.all([refreshTickets(), refreshHistory()]);
          return;
        }
        return showToast('Queue is empty', 'info');
      }
      setTicketRoomMap((p) => ({ ...p, [row.id]: room }));
      showToast(`${room}: calling ${row.ticket_code} – ${row.customer_name}`);
      await Promise.all([refreshTickets(), refreshHistory()]);
    } catch (e) {
      const msg = (e as { message?: string })?.message ?? '';
      if (msg.includes('queue_tickets_one_serving_per_service')) {
        showToast('Another room is currently serving. Finish/skip that patient first.', 'info');
        await refreshTickets();
        return;
      }
      showToast('Failed to call next', 'warn');
    }
  }

  async function markDone(room: string) {
    const current = servingByRoom[room];
    if (!current) return;
    try {
      const row = await queueMarkTicketDone({ ticketId: current.id });
      if (!row) return showToast('Already updated elsewhere', 'info');
      setTicketRoomMap((p) => {
        const n = { ...p };
        delete n[current.id];
        return n;
      });
      showToast(`${room}: ${row.ticket_code} done`);
      await Promise.all([refreshTickets(), refreshHistory()]);
    } catch {
      showToast('Failed to mark done', 'warn');
    }
  }

  async function skip(room: string) {
    if (!config.companyId || !asvc) return;
    const current = servingByRoom[room];
    if (!current) return;
    try {
      const skipped = await queueSkipServingTicket({ ticketId: current.id });
      setTicketRoomMap((p) => {
        const n = { ...p };
        delete n[current.id];
        return n;
      });
      if (!skipped) return showToast('Already updated elsewhere', 'info');
      const next = await queueCallNextShared({ companyId: config.companyId, serviceId: asvc.id, roomId: room });
      if (next) {
        setTicketRoomMap((p) => ({ ...p, [next.id]: room }));
        showToast(`${room}: skipped ${skipped.ticket_code}, now ${next.ticket_code}`, 'warn');
      } else {
        showToast(`${room}: skipped ${skipped.ticket_code}`, 'warn');
      }
      await Promise.all([refreshTickets(), refreshHistory()]);
    } catch {
      showToast('Failed to skip', 'warn');
    }
  }

  async function recall(room: string) {
    const current = servingByRoom[room];
    if (!current) return;
    try {
      const row = await queueRecallTicket({ ticketId: current.id });
      if (!row) return showToast('No patient to recall', 'info');
      showToast(`${room}: recalling ${row.ticket_code}`, 'info');
    } catch {
      showToast('Failed to recall', 'warn');
    }
  }

  async function createAppointment(): Promise<string | null> {
    if (!config.companyId || !asvc) return null;
    if (!apptName.trim()) {
      showToast('Customer name is required', 'warn');
      return null;
    }
    if (!apptWhen) {
      showToast('Pick an appointment time', 'warn');
      return null;
    }

    setCreatingAppointment(true);
    try {
      const appointmentAt = new Date(apptWhen).toISOString();
      const created = await queueCreateAppointment({
        companyId: config.companyId,
        serviceId: asvc.id,
        serviceName: asvc.name,
        ticketPrefix: asvc.prefix,
        customerName: apptName.trim(),
        customerPhone: apptPhone.trim() ? apptPhone.trim() : null,
        appointmentAt,
      });

      setApptName('');
      setApptPhone('');
      showToast(`Appointment created · ${created.ticket_code}`, 'success');
      await Promise.all([refreshTickets(), refreshHistory()]);
      return created.ticket_code;
    } catch (e) {
      showToast((e as { message?: string })?.message ?? 'Failed to create appointment', 'warn');
      return null;
    } finally {
      setCreatingAppointment(false);
    }
  }

  async function checkInAppointment(ticketCode: string) {
    if (!config.companyId) return;
    try {
      const row = await queueAppointmentCheckIn({ companyId: config.companyId, ticketCode });
      if (!row) return showToast('Appointment not found (or already processed)', 'warn');
      showToast(`Checked in · ${row.ticket_code}`, 'success');
      await Promise.all([refreshTickets(), refreshHistory()]);
    } catch {
      showToast('Check-in failed', 'warn');
    }
  }

  async function saveRooms() {
    if (!config.companyId) return;
    try {
      const queueServices = services.map((svc) => ({
        id: svc.id,
        name: svc.name,
        icon: svc.icon,
        color: svc.color,
        prefix: svc.prefix,
        providers: (roomMap[svc.id] ?? svc.providers ?? ['Room 1'])
          .map((r) => r.trim())
          .filter(Boolean),
      }));
      await updateCompany(config.companyId, { queue_services: queueServices });
      showToast('Rooms saved', 'success');
      setShowManageRooms(false);
    } catch {
      showToast('Failed to save rooms', 'warn');
    }
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', background: C.g100, fontFamily: "'DM Sans',sans-serif" }}>
      {toast && (
        <div style={{ position: 'fixed', top: 68, right: 20, zIndex: 100, background: toast.type === 'success' ? C.green : toast.type === 'warn' ? C.amber : C.blue, color: C.white, padding: '11px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600 }}>
          {toast.type === 'success' ? '✓ ' : toast.type === 'warn' ? '⚠ ' : 'ℹ '}
          {toast.msg}
        </div>
      )}
      <div style={{ maxWidth: 1240, margin: '0 auto', padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: C.g900 }}>Staff Dashboard — {bizName}</div>
            <div style={{ fontSize: 12, color: C.g400 }}>Shared queue per service, independent room calls</div>
          </div>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            {services.map((svc, i) => (
              <button key={svc.id} onClick={() => setAIdx(i)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 13px', borderRadius: 8, border: `2px solid ${aIdx === i ? svc.color : C.g200}`, background: aIdx === i ? svc.color + '15' : C.white, color: aIdx === i ? svc.color : C.g600, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                {svc.icon} {svc.name}
                {(waitingCountByService[svc.id] ?? 0) + (upcomingCountByService[svc.id] ?? 0) > 0 && (
                  <span style={{ background: svc.color, color: C.white, borderRadius: '50%', width: 17, height: 17, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700 }}>
                    {(waitingCountByService[svc.id] ?? 0) + (upcomingCountByService[svc.id] ?? 0)}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1.4fr', gap: 16 }}>
          <div style={{ background: C.white, borderRadius: 16, overflow: 'hidden' }}>
            <div style={{ padding: '15px 19px', borderBottom: `1px solid ${C.g100}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.g900 }}>Shared Queue · {asvc?.name}</div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Badge color={asvc?.color ?? C.blue}>{waiting.length} waiting</Badge>
                {upcoming.length > 0 && <Badge color={C.g700}>+{upcoming.length} upcoming</Badge>}
              </div>
            </div>
            <div style={{ maxHeight: 560, overflowY: 'auto' }}>
              {waiting.length === 0 ? <div style={{ padding: 30, textAlign: 'center', color: C.g500 }}>Queue is clear</div> : waiting.map((p, idx) => (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', padding: '12px 19px', gap: 11, borderBottom: `1px solid ${C.g100}` }}>
                  <div style={{ width: 27, height: 27, borderRadius: '50%', background: asvc?.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: asvc?.color }}>{idx + 1}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: C.g900 }}>{p.ticket_code}</span>
                      {idx === 0 && <Badge color={C.amber}>NEXT</Badge>}
                      {isAppointment(p) && (
                        <Badge color={p.appointment_confirmed_at || p.appointment_boosted_at ? C.green : isRisk(p) ? C.amber : C.blue}>
                          {p.appointment_confirmed_at || p.appointment_boosted_at ? 'CHECKED IN' : isRisk(p) ? 'NO-SHOW RISK' : 'APPT · SOFT'}
                        </Badge>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: C.g500 }}>{p.customer_name}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <div style={{ fontSize: 11, color: C.g400 }}>~{(idx + 1) * 8}m</div>
                    {isAppointment(p) && !p.appointment_confirmed_at && !p.appointment_boosted_at && (
                      <button
                        onClick={() => checkInAppointment(p.ticket_code)}
                        style={{
                          padding: '6px 9px',
                          borderRadius: 8,
                          border: `1px solid ${C.g200}`,
                          background: C.g50,
                          color: C.g700,
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Check-in
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {upcoming.length > 0 && (
              <div style={{ padding: '14px 19px 18px', borderTop: `1px solid ${C.g100}` }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: C.g700 }}>Pending / Pre-Arrival</div>
                  <Badge color={C.g700}>{upcoming.length}</Badge>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {upcoming.slice(0, 6).map((p) => (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 26, height: 26, borderRadius: '50%', background: C.blue + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: C.blue }}>
                        ⏳
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          <span style={{ fontSize: 12, fontWeight: 800, color: C.g900 }}>{p.ticket_code}</span>
                          <Badge color={C.blue}>UPCOMING</Badge>
                        </div>
                        <div style={{ fontSize: 11, color: C.g500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {p.customer_name}
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                        <div style={{ fontSize: 11, color: C.g400 }}>
                          {p.appointment_at ? new Date(p.appointment_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                        </div>
                        <button
                          onClick={() => checkInAppointment(p.ticket_code)}
                          style={{ padding: '6px 9px', borderRadius: 8, border: `1px solid ${C.g200}`, background: C.white, color: C.g700, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                        >
                          Check-in
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ background: C.white, borderRadius: 16, overflow: 'hidden' }}>
              <div style={{ background: `linear-gradient(135deg,${asvc?.color}dd,${asvc?.color})`, padding: '16px 18px' }}>
                <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: 700 }}>{asvc?.name} · Rooms</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    onClick={() => setShowManageRooms(true)}
                    style={{
                      marginTop: 8,
                      padding: '7px 12px',
                      borderRadius: 10,
                      border: `1px solid ${asvc?.color ? asvc.color + '55' : 'rgba(255,255,255,0.35)'}`,
                      background: asvc?.color ? asvc.color + '22' : 'rgba(255,255,255,0.14)',
                      color: C.white,
                      fontSize: 11,
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    ⚙️ Manage Rooms
                  </button>
                  <button
                    onClick={() => {
                      setApptName('');
                      setApptPhone('');
                      setShowCreateAppointmentModal(true);
                    }}
                    style={{
                      marginTop: 8,
                      padding: '7px 12px',
                      borderRadius: 10,
                      border: `1px solid ${asvc?.color ? asvc.color + '55' : 'rgba(255,255,255,0.35)'}`,
                      background: asvc?.color ? asvc.color + '22' : 'rgba(255,255,255,0.14)',
                      color: C.white,
                      fontSize: 11,
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    📅 Create Appointment
                  </button>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', padding: '12px 18px' }}>
                {[
                  ['Waiting', waiting.length, C.blue],
                  ['Serving', serving.length, asvc?.color ?? C.blue],
                  ['Done', historyCounts?.doneCount ?? 0, C.green],
                  ['Skipped', historyCounts?.skippedCount ?? 0, C.amber],
                ].map(([l, v, col]) => (
                  <div key={l} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: col as string }}>{v}</div>
                    <div style={{ fontSize: 11, color: C.g500 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: rooms.length > 1 ? '1fr 1fr' : '1fr', gap: 10 }}>
              {rooms.map((room) => {
                const current = servingByRoom[room];
                return (
                  <div key={room} style={{ background: C.white, border: `1px solid ${C.g200}`, borderRadius: 13, padding: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: C.g800 }}>{room}</div>
                      {current ? <Badge color={asvc?.color ?? C.blue}>{current.ticket_code}</Badge> : <Badge color={C.g400}>Idle</Badge>}
                    </div>
                    <div style={{ minHeight: 18, fontSize: 12, color: C.g500, marginBottom: 10 }}>{current ? current.customer_name : 'No patient currently serving'}</div>
                    <button
                      onClick={() => callNext(room)}
                      disabled={false}
                      style={{
                        width: '100%',
                        padding: '11px 8px',
                        borderRadius: 10,
                        border: 'none',
                        background: asvc?.color ?? C.blue,
                        color: C.white,
                        fontWeight: 800,
                        cursor: 'pointer',
                        marginBottom: 8,
                      }}
                    >
                      📣 Call Next
                    </button>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 7 }}>
                      {[
                        { label: 'Done', fn: () => markDone(room), color: C.green },
                        { label: 'Skip', fn: () => skip(room), color: C.amber },
                        { label: 'Recall', fn: () => recall(room), color: C.g700 },
                      ].map((x) => (
                        <button key={x.label} onClick={x.fn} disabled={!current} style={{ padding: '8px 4px', borderRadius: 8, border: `1px solid ${!current ? C.g200 : x.color}`, background: !current ? C.g100 : C.white, color: !current ? C.g400 : x.color, cursor: !current ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: 12 }}>
                          {x.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      {showManageRooms && asvc && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 150, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 'min(620px, calc(100vw - 30px))', maxHeight: '80vh', overflowY: 'auto', background: C.white, borderRadius: 14, padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: C.g900 }}>Manage Rooms · {asvc.name}</div>
              <button onClick={() => setShowManageRooms(false)} style={{ border: `1px solid ${C.g200}`, background: C.white, borderRadius: 8, cursor: 'pointer', padding: '4px 8px' }}>✕</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {rooms.map((room, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 8 }}>
                  <input value={room} onChange={(e) => { const next = [...rooms]; next[idx] = e.target.value; setRoomMap((p) => ({ ...p, [asvc.id]: next })); }} style={{ flex: 1, padding: '9px 11px', border: `1px solid ${C.g200}`, borderRadius: 8 }} />
                  <button onClick={() => setRoomMap((p) => { const next = rooms.filter((_, i) => i !== idx); return { ...p, [asvc.id]: next.length ? next : ['Room 1'] }; })} style={{ border: '1px solid #FECACA', background: '#FEF2F2', borderRadius: 8, cursor: 'pointer', padding: '9px 11px' }}>Remove</button>
                </div>
              ))}
              <button onClick={() => setRoomMap((p) => ({ ...p, [asvc.id]: [...rooms, `Room ${rooms.length + 1}`] }))} style={{ marginTop: 4, border: `1px dashed ${asvc.color}`, background: asvc.color + '12', color: asvc.color, borderRadius: 8, cursor: 'pointer', padding: '10px 11px', fontWeight: 700 }}>+ Add Room</button>
              <button onClick={saveRooms} style={{ marginTop: 4, border: 'none', background: asvc.color, color: C.white, borderRadius: 8, cursor: 'pointer', padding: '10px 11px', fontWeight: 700 }}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {showCreateAppointmentModal && asvc && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 160, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowCreateAppointmentModal(false);
          }}
        >
          <div style={{ width: 'min(520px, calc(100vw - 30px))', background: C.white, borderRadius: 14, padding: 18, boxShadow: '0 12px 60px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: C.g900 }}>Create Appointment · {asvc.name}</div>
              <button onClick={() => setShowCreateAppointmentModal(false)} style={{ border: `1px solid ${C.g200}`, background: C.white, borderRadius: 8, cursor: 'pointer', padding: '4px 8px' }}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: C.g600, marginBottom: 6 }}>Customer name</div>
                <input
                  value={apptName}
                  onChange={(e) => setApptName(e.target.value)}
                  placeholder="e.g. Mark Santos"
                  style={{ width: '100%', padding: '11px 14px', fontSize: 13, border: `2px solid ${C.g200}`, borderRadius: 11, outline: 'none', color: C.ink, boxSizing: 'border-box' }}
                  autoFocus
                />
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: C.g600, marginBottom: 6 }}>Phone (optional)</div>
                <input
                  value={apptPhone}
                  onChange={(e) => setApptPhone(e.target.value)}
                  placeholder="e.g. 0917 123 4567"
                  style={{ width: '100%', padding: '11px 14px', fontSize: 13, border: `2px solid ${C.g200}`, borderRadius: 11, outline: 'none', color: C.ink, boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: C.g600, marginBottom: 6 }}>Appointment date & time</div>
                <input
                  type="datetime-local"
                  value={apptWhen}
                  onChange={(e) => setApptWhen(e.target.value)}
                  style={{ width: '100%', padding: '11px 14px', fontSize: 13, border: `2px solid ${C.g200}`, borderRadius: 11, outline: 'none', color: C.ink, boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 2 }}>
                <Btn variant="ghost" onClick={() => setShowCreateAppointmentModal(false)} sx={{ flex: 1, justifyContent: 'center' }}>
                  Cancel
                </Btn>
                <button
                  onClick={async () => {
                    if (!config.companyId) return;
                    try {
                      const code = await createAppointment();
                      if (code) setShowCreateAppointmentModal(false);
                    } finally {
                      // `createAppointment` owns the loading state.
                    }
                  }}
                  disabled={creatingAppointment || !config.companyId}
                  style={{ flex: 2, padding: '11px 14px', borderRadius: 11, border: 'none', background: asvc?.color ?? C.blue, color: C.white, fontWeight: 800, cursor: creatingAppointment ? 'not-allowed' : 'pointer' }}
                >
                  {creatingAppointment ? 'Creating…' : '+ Create Appointment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
