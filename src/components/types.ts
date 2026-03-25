import type { BusinessType } from '../constants/businessTypes';

export interface QueueService {
  id: string;
  name: string;
  icon: string;
  color: string;
  prefix: string;
  active: boolean;
  providers?: string[];
}

export interface QmaticConfig {
  businessType: BusinessType;
  bizName: string;
  tagline: string;
  services: QueueService[];
  /**
   * Supabase `companies.id` for the currently configured business.
   * Optional for a few legacy flows, but kiosk/staff/display will require it.
   */
  companyId?: string;
}
