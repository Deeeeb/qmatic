/** Database types for Supabase tables */

/** Stored queue service (active services only; active is implied true in DB) */
export interface StoredQueueService {
  id: string;
  name: string;
  icon: string;
  color: string;
  prefix: string;
  providers?: string[];
}

export interface Company {
  id: string;
  name: string;
  slug: string | null;
  owner_id: string;
  business_type_id: string | null;
  tagline: string | null;
  queue_services: StoredQueueService[] | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url: string | null;
  phone: string | null;
  country: string | null;
  role: string | null;
  company_id: string | null;
  created_at: string;
  updated_at: string;
}

export type ProfileInsert = Omit<Profile, 'created_at' | 'updated_at'> & {
  created_at?: string;
  updated_at?: string;
};

export type ProfileUpdate = Partial<Omit<Profile, 'id' | 'created_at'>>;

export type CompanyInsert = Omit<Company, 'id' | 'created_at' | 'updated_at'> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
  queue_services?: StoredQueueService[];
};

export type CompanyUpdate = Partial<Omit<Company, 'id' | 'created_at'>>;
