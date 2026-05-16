export type Tier = 'free' | 'basic' | 'premium';

export interface TierLimits {
  detections_per_month: number;
  trips_per_month: number;
  reality_checks_per_month: number | null; // null = unlimited
  cluster_trips_per_month: number | null;  // null = unlimited
  priority_processing: boolean;
}

// Keep in sync with supabase/functions/process-reality-check/index.ts TIER_LIMITS + WHITELISTED_USER_IDS
export const TIER_LIMITS: Record<Tier, TierLimits> = {
  free: {
    detections_per_month: 5,
    trips_per_month: 2,
    reality_checks_per_month: 2,
    cluster_trips_per_month: 1,
    priority_processing: false,
  },
  basic: {
    detections_per_month: 30,
    trips_per_month: 15,
    reality_checks_per_month: 20,
    cluster_trips_per_month: 5,
    priority_processing: true,
  },
  premium: {
    detections_per_month: 100,
    trips_per_month: 50,
    reality_checks_per_month: null,
    cluster_trips_per_month: null,
    priority_processing: true,
  },
};

// Users who bypass all limits (developers, testers).
export const WHITELISTED_USER_IDS: string[] = [
  'bed9f095-9e1c-4be2-b96a-29684a9795c9',
];

export function isWhitelisted(userId: string): boolean {
  return WHITELISTED_USER_IDS.includes(userId);
}

export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
