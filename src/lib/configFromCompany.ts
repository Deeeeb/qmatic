import { BUSINESS_TYPES } from '../constants/businessTypes';
import type { Company } from './types';
import type { QmaticConfig } from '../components/types';
import type { QueueService } from '../components/types';

/**
 * Build app config from a company row (for login / after registration).
 * Returns null if company has no business setup yet (legacy or incomplete).
 */
export function getConfigFromCompany(company: Company): QmaticConfig | null {
  const { business_type_id, tagline, queue_services, name } = company;
  const servicesList = Array.isArray(queue_services) ? queue_services : [];
  if (!business_type_id || !servicesList.length) return null;
  const businessType = BUSINESS_TYPES.find((bt) => bt.id === business_type_id);
  if (!businessType) return null;
  const services: QueueService[] = servicesList.map((s) => ({
    ...s,
    active: true,
    providers: Array.isArray(s.providers) && s.providers.length ? s.providers : ['Room 1'],
  }));
  return {
    companyId: company.id,
    businessType,
    bizName: name,
    tagline: tagline ?? '',
    services,
  };
}
