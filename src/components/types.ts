import type { BusinessType } from '../constants/businessTypes';

export interface QueueService {
  id: string;
  name: string;
  icon: string;
  color: string;
  prefix: string;
  active: boolean;
}

export interface QmaticConfig {
  businessType: BusinessType;
  bizName: string;
  tagline: string;
  services: QueueService[];
}
