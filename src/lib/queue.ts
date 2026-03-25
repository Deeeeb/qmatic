import { supabase } from './supabase';

export interface QueueTicket {
  id: string;
  company_id: string;
  service_id: string;
  service_name: string;
  room_id?: string | null;
  ticket_code: string;
  customer_name: string;
  customer_phone: string | null;
  status: QueueTicketStatus;
  /**
   * Appointment scheduling support.
   * If `appointment_at` is set, this ticket represents an appointment.
   */
  appointment_at?: string | null;
  appointment_confirmed_at?: string | null;
  appointment_boosted_at?: string | null;
  appointment_soft_added_at?: string | null;
  appointment_no_show_risk_at?: string | null;
  created_at: string;
  updated_at: string;
}

export type QueueTicketStatus = 'upcoming' | 'waiting' | 'serving' | 'done' | 'skipped';

const APPOINTMENT_SELECT = ', appointment_at, appointment_confirmed_at, appointment_boosted_at, appointment_soft_added_at, appointment_no_show_risk_at';

const QUEUE_TICKET_SELECT_WITH_ROOM =
  'id, company_id, service_id, service_name, room_id, ticket_code, customer_name, customer_phone, status' + APPOINTMENT_SELECT + ', created_at, updated_at';
const QUEUE_TICKET_SELECT_BASE =
  'id, company_id, service_id, service_name, ticket_code, customer_name, customer_phone, status' + APPOINTMENT_SELECT + ', created_at, updated_at';

function isMissingRoomIdColumnError(error: unknown): boolean {
  const msg = (error as { message?: string })?.message?.toLowerCase() ?? '';
  return msg.includes('room_id') && (msg.includes('column') || msg.includes('does not exist'));
}

function isAppointmentLike(ticket: QueueTicket): boolean {
  // Backward-compatible heuristic: older DB rows (or views) might tag appointment tickets this way.
  const t = ticket as QueueTicket & {
    is_appointment?: boolean;
    appointment?: boolean;
    source?: string;
    ticket_type?: string;
  };
  return (
    t.is_appointment === true ||
    t.appointment === true ||
    t.source === 'appointment' ||
    t.ticket_type === 'appointment' ||
    t.appointment_at != null
  );
}

function toTimeMs(v: string | null | undefined): number | null {
  if (!v) return null;
  const ms = new Date(v).getTime();
  if (!Number.isFinite(ms)) return null;
  return ms;
}

export function sortWaitingTickets(tickets: QueueTicket[]): QueueTicket[] {
  const now = Date.now();

  function rank(t: QueueTicket): { r: number; tieA: number; tieB: number } {
    const apptAtMs = toTimeMs(t.appointment_at ?? null);
    const appt = apptAtMs != null || isAppointmentLike(t);

    const boostedMs = toTimeMs(t.appointment_boosted_at ?? null) ?? toTimeMs(t.appointment_confirmed_at ?? null);
    const confirmed = boostedMs != null;

    const riskMs = toTimeMs(t.appointment_no_show_risk_at ?? null);
    const isRisk = riskMs != null || (appt && !confirmed && apptAtMs != null && apptAtMs <= now);

    // Priority:
    // 0. Boosted appointments (customer checked in)
    // 1. Walk-ins
    // 2. Soft-added appointments (lower priority until boosted)
    // 3. No-show risk (keep low)
    if (confirmed) {
      return { r: 0, tieA: apptAtMs ?? Number.POSITIVE_INFINITY, tieB: boostedMs ?? 0 };
    }
    if (!appt) {
      return { r: 1, tieA: toTimeMs(t.created_at) ?? 0, tieB: 0 };
    }
    if (isRisk) {
      return { r: 3, tieA: apptAtMs ?? Number.POSITIVE_INFINITY, tieB: toTimeMs(t.created_at) ?? 0 };
    }

    // Soft stage: appointment but not confirmed yet.
    return { r: 2, tieA: apptAtMs ?? Number.POSITIVE_INFINITY, tieB: toTimeMs(t.appointment_soft_added_at ?? null) ?? toTimeMs(t.created_at) ?? 0 };
  }

  return [...tickets].sort((a, b) => {
    const ra = rank(a);
    const rb = rank(b);
    if (ra.r !== rb.r) return ra.r - rb.r;
    if (ra.tieA !== rb.tieA) return ra.tieA - rb.tieA;
    return ra.tieB - rb.tieB;
  });
}

function firstRow<T>(data: unknown): T | null {
  if (Array.isArray(data)) return (data[0] as T | undefined) ?? null;
  return (data as T | null) ?? null;
}

export async function queueRefreshAppointments(params: {
  companyId: string;
  serviceId?: string | null;
  /**
   * How far ahead we should move `status='upcoming'` appointments into `status='waiting'`.
   * Default: 15 minutes (covers your 10–15 minute window).
   */
  softAddMinutes?: number;
  /**
   * If a ticket is still 'upcoming' and we're slightly past the scheduled time, we'll still
   * move it to waiting to keep the queue functional.
   */
  lateGraceMinutes?: number;
}) {
  const now = new Date();
  const softAddMinutes = params.softAddMinutes ?? 15;
  const lateGraceMinutes = params.lateGraceMinutes ?? 5;

  // 1) Promote upcoming appointments into waiting (soft-add).
  const softAddUpper = new Date(now.getTime() + softAddMinutes * 60_000).toISOString();
  const softAddLower = new Date(now.getTime() - lateGraceMinutes * 60_000).toISOString();
  const nowIso = now.toISOString();

  const promoQ = supabase
    .from('queue_tickets')
    .update({
      status: 'waiting',
      appointment_soft_added_at: nowIso,
    })
    .eq('company_id', params.companyId)
    .eq('status', 'upcoming')
    .not('appointment_at', 'eq', null)
    .lte('appointment_at', softAddUpper)
    .gte('appointment_at', softAddLower);

  if (params.serviceId) promoQ.eq('service_id', params.serviceId);

  await promoQ.select('id');

  // 2) Mark no-show risk for unconfirmed appointments at/after exact time.
  let riskQ = supabase
    .from('queue_tickets')
    .update({ appointment_no_show_risk_at: nowIso })
    .eq('company_id', params.companyId)
    .eq('status', 'waiting')
    .not('appointment_at', 'eq', null)
    .lte('appointment_at', nowIso)
    .is('appointment_confirmed_at', null)
    .is('appointment_no_show_risk_at', null);

  if (params.serviceId) riskQ = riskQ.eq('service_id', params.serviceId);

  await riskQ.select('id');
}

export async function queueCreateAppointment(params: {
  companyId: string;
  serviceId: string;
  serviceName: string;
  ticketPrefix: string;
  customerName: string;
  customerPhone: string | null;
  appointmentAt: string; // ISO string
}) {
  // Reuse the existing ticket code generator (queue_add_ticket) and then convert
  // the new ticket into the appointment "upcoming" stage.
  const created = await queueAddTicket({
    companyId: params.companyId,
    serviceId: params.serviceId,
    serviceName: params.serviceName,
    ticketPrefix: params.ticketPrefix,
    customerName: params.customerName,
    customerPhone: params.customerPhone,
  });

  const { data: updated, error } = await supabase
    .from('queue_tickets')
    .update({
      status: 'upcoming',
      appointment_at: params.appointmentAt,
      appointment_confirmed_at: null,
      appointment_boosted_at: null,
      appointment_soft_added_at: null,
      appointment_no_show_risk_at: null,
    })
    .eq('company_id', params.companyId)
    .eq('service_id', params.serviceId)
    .eq('ticket_code', created.ticket_code)
    .select(QUEUE_TICKET_SELECT_BASE)
    .maybeSingle();

  if (error) throw error;
  if (!updated) throw new Error('Failed to create appointment ticket');

  return updated as unknown as QueueTicket;
}

export async function queueAppointmentCheckIn(params: { companyId: string; ticketCode: string }) {
  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from('queue_tickets')
    .update({
      status: 'waiting',
      appointment_confirmed_at: nowIso,
      appointment_boosted_at: nowIso,
      appointment_soft_added_at: nowIso,
      appointment_no_show_risk_at: null,
    })
    .eq('company_id', params.companyId)
    .eq('ticket_code', params.ticketCode)
    .in('status', ['upcoming', 'waiting'])
    .not('appointment_at', 'eq', null)
    .select(QUEUE_TICKET_SELECT_BASE)
    .maybeSingle();

  if (error) throw error;
  return (data as unknown as QueueTicket | null) ?? null;
}

export async function queueAddTicket(params: {
  companyId: string;
  serviceId: string;
  serviceName: string;
  ticketPrefix: string;
  customerName: string;
  customerPhone: string | null;
}) {
  const { data, error } = await supabase.rpc('queue_add_ticket', {
    p_company_id: params.companyId,
    p_service_id: params.serviceId,
    p_service_name: params.serviceName,
    p_ticket_prefix: params.ticketPrefix,
    p_customer_name: params.customerName,
    p_customer_phone: params.customerPhone,
  });
  if (error) throw error;

  const row = firstRow<{ ticket_code: string; status: QueueTicketStatus; queue_position: number }>(data);
  if (!row) throw new Error('Failed to add ticket');
  return row;
}

export async function queueCallNext(params: { companyId: string; serviceId: string }) {
  const { data, error } = await supabase.rpc('queue_call_next', {
    p_company_id: params.companyId,
    p_service_id: params.serviceId,
  });
  if (error) throw error;
  const row = firstRow<{ ticket_code: string; customer_name: string; status: QueueTicketStatus }>(data);
  return row; // may be null if queue is empty
}

export async function queueSkipNext(params: { companyId: string; serviceId: string }) {
  const { data, error } = await supabase.rpc('queue_skip_next', {
    p_company_id: params.companyId,
    p_service_id: params.serviceId,
  });
  if (error) throw error;
  const row = firstRow<{ ticket_code: string; customer_name: string; status: QueueTicketStatus }>(data);
  return row;
}

export async function queueMarkDone(params: { companyId: string; serviceId: string }) {
  const { data, error } = await supabase.rpc('queue_mark_done', {
    p_company_id: params.companyId,
    p_service_id: params.serviceId,
  });
  if (error) throw error;
  const row = firstRow<{ ticket_code: string; customer_name: string; status: QueueTicketStatus }>(data);
  return row;
}

export async function queueRecallServing(params: { companyId: string; serviceId: string }) {
  const { data, error } = await supabase.rpc('queue_recall_serving', {
    p_company_id: params.companyId,
    p_service_id: params.serviceId,
  });
  if (error) throw error;
  const row = firstRow<{ ticket_code: string; customer_name: string; status: QueueTicketStatus }>(data);
  return row;
}

export async function queueCallNextShared(params: { companyId: string; serviceId: string; roomId: string }) {
  await queueRefreshAppointments({ companyId: params.companyId, serviceId: params.serviceId, softAddMinutes: 15 });
  for (let i = 0; i < 3; i += 1) {
    let waitingRows: QueueTicket[] | null = null;
    let waitingErr: unknown = null;
    const withRoomRes = await supabase
      .from('queue_tickets')
      .select(QUEUE_TICKET_SELECT_WITH_ROOM)
      .eq('company_id', params.companyId)
      .eq('service_id', params.serviceId)
      .eq('status', 'waiting')
      .order('created_at', { ascending: true })
      .limit(200);
    waitingRows = (withRoomRes.data as QueueTicket[] | null) ?? null;
    waitingErr = withRoomRes.error;

    if (waitingErr && isMissingRoomIdColumnError(waitingErr)) {
      const baseRes = await supabase
        .from('queue_tickets')
        .select(QUEUE_TICKET_SELECT_BASE)
        .eq('company_id', params.companyId)
        .eq('service_id', params.serviceId)
        .eq('status', 'waiting')
        .order('created_at', { ascending: true })
        .limit(200);
      waitingRows = (baseRes.data as QueueTicket[] | null) ?? null;
      waitingErr = baseRes.error;
    }

    if (waitingErr) throw waitingErr;
    const waiting = sortWaitingTickets(((waitingRows ?? []) as QueueTicket[]))[0];
    if (!waiting) return null;

    const { data: claimed, error: claimErr } = await supabase
      .from('queue_tickets')
      .update({ status: 'serving', room_id: params.roomId })
      .eq('id', waiting.id)
      .eq('status', 'waiting')
      .select('id, company_id, service_id, service_name, room_id, ticket_code, customer_name, customer_phone, status, created_at, updated_at')
      .maybeSingle();

    if (claimErr) throw claimErr;
    if (claimed) return claimed as QueueTicket;
  }

  return null;
}

export async function queueMarkTicketDone(params: { ticketId: string }) {
  const { data, error } = await supabase
    .from('queue_tickets')
    .update({ status: 'done' })
    .eq('id', params.ticketId)
    .eq('status', 'serving')
    .select('id, company_id, service_id, service_name, room_id, ticket_code, customer_name, customer_phone, status, created_at, updated_at')
    .maybeSingle();
  if (error) throw error;
  return (data as QueueTicket | null) ?? null;
}

export async function queueSkipServingTicket(params: { ticketId: string }) {
  const { data, error } = await supabase
    .from('queue_tickets')
    .update({ status: 'skipped' })
    .eq('id', params.ticketId)
    .eq('status', 'serving')
    .select('id, company_id, service_id, service_name, room_id, ticket_code, customer_name, customer_phone, status, created_at, updated_at')
    .maybeSingle();
  if (error) throw error;
  return (data as QueueTicket | null) ?? null;
}

export async function queueRecallTicket(params: { ticketId: string }) {
  const { data, error } = await supabase
    .from('queue_tickets')
    .select('id, company_id, service_id, service_name, room_id, ticket_code, customer_name, customer_phone, status, created_at, updated_at')
    .eq('id', params.ticketId)
    .eq('status', 'serving')
    .maybeSingle();
  if (error) throw error;
  return (data as QueueTicket | null) ?? null;
}

export async function getQueueTickets(params: { companyId: string; serviceIds: string[] }) {
  if (!params.serviceIds.length) return [] as QueueTicket[];

  await queueRefreshAppointments({ companyId: params.companyId, softAddMinutes: 15 });

  const withRoomRes = await supabase
    .from('queue_tickets')
    .select(QUEUE_TICKET_SELECT_WITH_ROOM)
    .eq('company_id', params.companyId)
    .in('service_id', params.serviceIds)
    .in('status', ['upcoming', 'waiting', 'serving', 'done', 'skipped'])
    .order('created_at', { ascending: true })
    .limit(1000);

  if (!withRoomRes.error) return (withRoomRes.data ?? []) as unknown as QueueTicket[];
  if (!isMissingRoomIdColumnError(withRoomRes.error)) throw withRoomRes.error;

  const baseRes = await supabase
    .from('queue_tickets')
    .select(QUEUE_TICKET_SELECT_BASE)
    .eq('company_id', params.companyId)
    .in('service_id', params.serviceIds)
    .in('status', ['upcoming', 'waiting', 'serving', 'done', 'skipped'])
    .order('created_at', { ascending: true })
    .limit(1000);
  if (baseRes.error) throw baseRes.error;
  return (baseRes.data ?? []) as unknown as QueueTicket[];
}

export async function getQueueHistoryCounts(params: { companyId: string; serviceId: string }) {
  const [doneRes, skippedRes] = await Promise.all([
    supabase
      .from('queue_tickets')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', params.companyId)
      .eq('service_id', params.serviceId)
      .eq('status', 'done'),
    supabase
      .from('queue_tickets')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', params.companyId)
      .eq('service_id', params.serviceId)
      .eq('status', 'skipped'),
  ]);

  if (doneRes.error) throw doneRes.error;
  if (skippedRes.error) throw skippedRes.error;

  return {
    doneCount: doneRes.count ?? 0,
    skippedCount: skippedRes.count ?? 0,
  };
}

export function subscribeQueueTickets(params: { companyId: string; onChange: () => void }) {
  const channel = supabase
    .channel(`queue_tickets:${params.companyId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'queue_tickets',
        filter: `company_id=eq.${params.companyId}`,
      },
      () => params.onChange()
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

