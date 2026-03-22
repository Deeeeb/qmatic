import { supabase } from './supabase';

export type QueueTicketStatus = 'waiting' | 'serving' | 'done' | 'skipped';

export interface QueueTicket {
  id: string;
  company_id: string;
  service_id: string;
  service_name: string;
  ticket_code: string;
  customer_name: string;
  customer_phone: string | null;
  status: QueueTicketStatus;
  created_at: string;
  updated_at: string;
}

function firstRow<T>(data: unknown): T | null {
  if (Array.isArray(data)) return (data[0] as T | undefined) ?? null;
  return (data as T | null) ?? null;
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

export async function getQueueTickets(params: { companyId: string; serviceIds: string[] }) {
  if (!params.serviceIds.length) return [] as QueueTicket[];
  const { data, error } = await supabase
    .from('queue_tickets')
    .select('id, company_id, service_id, service_name, ticket_code, customer_name, customer_phone, status, created_at, updated_at')
    .eq('company_id', params.companyId)
    .in('service_id', params.serviceIds)
    .in('status', ['waiting', 'serving', 'done', 'skipped'])
    .order('created_at', { ascending: true })
    .limit(1000);

  if (error) throw error;
  return (data ?? []) as QueueTicket[];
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

