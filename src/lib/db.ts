import { supabase } from './supabase';
import type { Profile, ProfileUpdate, CompanyInsert, Company, CompanyUpdate, StoredQueueService } from './types';

/** Get profile for the current user (by id) */
export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  return { data: data as Profile | null, error };
}

/** Update current user's profile */
export async function updateProfile(userId: string, updates: ProfileUpdate) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  return { data: data as Profile | null, error };
}

/** Create a company (owner = current user); optional business setup for registration */
export async function createCompany(
  name: string,
  ownerId: string,
  options?: { business_type_id?: string; tagline?: string; queue_services?: StoredQueueService[] }
) {
  const slug = name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
  const insert: CompanyInsert = {
    name,
    slug: slug || null,
    owner_id: ownerId,
    business_type_id: options?.business_type_id ?? null,
    tagline: options?.tagline ?? null,
    queue_services: options?.queue_services ?? [],
  };
  const { data, error } = await supabase
    .from('companies')
    .insert(insert)
    .select()
    .single();
  return { data: data as Company | null, error };
}

/** Update company (e.g. business setup from onboarding or Settings) */
export async function updateCompany(companyId: string, updates: CompanyUpdate) {
  const { data, error } = await supabase
    .from('companies')
    .update(updates)
    .eq('id', companyId)
    .select()
    .single();
  return { data: data as Company | null, error };
}

/** Get company by id */
export async function getCompany(companyId: string) {
  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .eq('id', companyId)
    .single();
  return { data: data as Company | null, error };
}

/** Get companies owned by user */
export async function getCompaniesByOwner(ownerId: string) {
  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });
  return { data: (data ?? []) as Company[], error };
}
