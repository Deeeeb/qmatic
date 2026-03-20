import { C } from './tokens';

export interface PlanPrice {
  monthly: number;
  yearly: number;
}

export interface Plan {
  id: string;
  name: string;
  price: PlanPrice;
  color: string;
  accent: string;
  badge: string | null;
  popular: boolean;
  desc: string;
  features: string[];
  limits: string[];
}

export const PLANS: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: { monthly: 29, yearly: 23 },
    color: '#6B7280',
    accent: '#F3F4F6',
    badge: null,
    popular: false,
    desc: 'Perfect for single-location small businesses.',
    features: [
      '1 service counter',
      'Up to 100 tickets/day',
      'Customer kiosk',
      'Waiting room display',
      'Email support',
    ],
    limits: ['No analytics', 'No SMS notifications', '1 admin user'],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: { monthly: 79, yearly: 63 },
    color: C.blue,
    accent: C.blueL,
    badge: 'MOST POPULAR',
    popular: true,
    desc: 'Ideal for growing clinics and multi-service offices.',
    features: [
      '5 service counters',
      'Unlimited tickets',
      'Customer kiosk + TV display',
      'Staff dashboard',
      'Basic analytics',
      '3 admin users',
      'Priority support',
    ],
    limits: ['No custom branding', 'No API access'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: { monthly: 149, yearly: 119 },
    color: '#7C3AED',
    accent: '#F5F3FF',
    badge: 'BEST VALUE',
    popular: false,
    desc: 'For large centers needing full control.',
    features: [
      'Unlimited counters',
      'Unlimited tickets',
      'All interfaces',
      'Advanced analytics',
      'SMS notifications',
      'Custom branding',
      'Unlimited admins',
      'API access',
      'Dedicated support',
      'White-label option',
    ],
    limits: [],
  },
];
