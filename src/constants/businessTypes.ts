export interface DefaultService {
  id: string;
  name: string;
  icon: string;
  color: string;
  prefix: string;
  active: boolean;
}

export interface BusinessType {
  id: string;
  label: string;
  icon: string;
  color: string;
  bg: string;
  desc: string;
  defaultServices: DefaultService[];
}

export const BUSINESS_TYPES: BusinessType[] = [
  {
    id: 'clinic',
    label: 'General Clinic',
    icon: '🏥',
    color: '#1D6FEB',
    bg: '#EBF2FF',
    desc: 'Primary care & consultations',
    defaultServices: [
      { id: 's1', name: 'Consultation', icon: '🩺', color: '#1D6FEB', prefix: 'A', active: true },
      { id: 's2', name: 'Laboratory', icon: '🔬', color: '#7C3AED', prefix: 'L', active: true },
      { id: 's3', name: 'Pharmacy', icon: '💊', color: '#16A34A', prefix: 'P', active: true },
      { id: 's4', name: 'Billing', icon: '💳', color: '#D97706', prefix: 'B', active: false },
    ],
  },
  {
    id: 'dental',
    label: 'Dental Office',
    icon: '🦷',
    color: '#0891B2',
    bg: '#ECFEFF',
    desc: 'Dental care & orthodontics',
    defaultServices: [
      { id: 's1', name: 'Check-up', icon: '🦷', color: '#0891B2', prefix: 'C', active: true },
      { id: 's2', name: 'Cleaning', icon: '✨', color: '#16A34A', prefix: 'L', active: true },
      { id: 's3', name: 'X-Ray', icon: '📷', color: '#7C3AED', prefix: 'X', active: false },
      { id: 's4', name: 'Payments', icon: '💳', color: '#D97706', prefix: 'P', active: true },
    ],
  },
  {
    id: 'medical',
    label: 'Medical Center',
    icon: '🏨',
    color: '#DC2626',
    bg: '#FEF2F2',
    desc: 'Multi-specialty facility',
    defaultServices: [
      { id: 's1', name: 'General Med', icon: '👨‍⚕️', color: '#1D6FEB', prefix: 'G', active: true },
      { id: 's2', name: 'Cardiology', icon: '❤️', color: '#DC2626', prefix: 'C', active: true },
      { id: 's3', name: 'Pediatrics', icon: '👶', color: '#D97706', prefix: 'P', active: true },
      { id: 's4', name: 'OB-GYN', icon: '🌸', color: '#EC4899', prefix: 'O', active: true },
      { id: 's5', name: 'Laboratory', icon: '🔬', color: '#7C3AED', prefix: 'L', active: true },
      { id: 's6', name: 'Pharmacy', icon: '💊', color: '#16A34A', prefix: 'M', active: true },
    ],
  },
  {
    id: 'restaurant',
    label: 'Restaurant',
    icon: '🍽️',
    color: '#EA580C',
    bg: '#FFF7ED',
    desc: 'Dine-in & takeout queuing',
    defaultServices: [
      { id: 's1', name: 'Dine-In', icon: '🪑', color: '#EA580C', prefix: 'D', active: true },
      { id: 's2', name: 'Take-Out', icon: '🥡', color: '#16A34A', prefix: 'T', active: true },
      { id: 's3', name: 'Reservations', icon: '📅', color: '#0891B2', prefix: 'R', active: false },
    ],
  },
  {
    id: 'government',
    label: "Gov't Office",
    icon: '🏛️',
    color: '#374151',
    bg: '#F9FAFB',
    desc: 'Public services & permits',
    defaultServices: [
      { id: 's1', name: 'Applications', icon: '📋', color: '#374151', prefix: 'A', active: true },
      { id: 's2', name: 'Renewals', icon: '🔄', color: '#1D6FEB', prefix: 'R', active: true },
      { id: 's3', name: 'Payments', icon: '💳', color: '#16A34A', prefix: 'P', active: true },
      { id: 's4', name: 'Inquiries', icon: '❓', color: '#D97706', prefix: 'I', active: false },
    ],
  },
  {
    id: 'salon',
    label: 'Salon & Spa',
    icon: '💅',
    color: '#EC4899',
    bg: '#FDF2F8',
    desc: 'Hair, nails & beauty',
    defaultServices: [
      { id: 's1', name: 'Haircut', icon: '✂️', color: '#EC4899', prefix: 'H', active: true },
      { id: 's2', name: 'Color & Style', icon: '🎨', color: '#7C3AED', prefix: 'C', active: true },
      { id: 's3', name: 'Nails', icon: '💅', color: '#D97706', prefix: 'N', active: true },
      { id: 's4', name: 'Spa', icon: '🧖', color: '#16A34A', prefix: 'S', active: false },
    ],
  },
  {
    id: 'bank',
    label: 'Bank / Finance',
    icon: '🏦',
    color: '#1D4ED8',
    bg: '#EFF6FF',
    desc: 'Banking & financial services',
    defaultServices: [
      { id: 's1', name: 'Transactions', icon: '💰', color: '#1D4ED8', prefix: 'T', active: true },
      { id: 's2', name: 'New Accounts', icon: '📝', color: '#16A34A', prefix: 'A', active: true },
      { id: 's3', name: 'Loans', icon: '🏠', color: '#D97706', prefix: 'L', active: true },
      { id: 's4', name: 'Customer Service', icon: '🎧', color: '#7C3AED', prefix: 'C', active: false },
    ],
  },
  {
    id: 'custom',
    label: 'Custom',
    icon: '⚙️',
    color: '#6B7280',
    bg: '#F9FAFB',
    desc: 'Build from scratch',
    defaultServices: [],
  },
];

export const ICONS = [
  '🩺', '🦷', '💊', '🔬', '💳', '📋', '🎧', '🍽️', '✂️', '💅', '🏦', '🏛️',
  '💰', '📝', '🔄', '🎨', '🧖', '📅', '👶', '❤️', '🌸', '🏠', '⚡', '🚗',
  '📦', '🛒', '🎓', '📞', '🖥️', '🏋️',
];

export const COLORS = [
  '#1D6FEB', '#0891B2', '#DC2626', '#EA580C', '#D97706', '#16A34A',
  '#7C3AED', '#EC4899', '#1D4ED8', '#374151', '#0F766E', '#B45309',
];
