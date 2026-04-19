import { useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { supabase } from '@/lib/supabase';

const SUBSCRIPTION_KEY = 'tripfind_subscription';
const GENERATION_KEY = 'tripfind_generations';

export type PlanType = 'free' | 'starter' | 'plus' | 'premium' | 'ultimate';

export interface SubscriptionState {
  plan: PlanType;
  isActive: boolean;
  expiresAt: string | null;
  startedAt: string | null;
}

export interface GenerationState {
  count: number;
  resetAt: string;
}

export type PremiumFeature = 
  | 'unlimited_ai'
  | 'advanced_filters'
  | 'ad_free'
  | 'exclusive_deals'
  | 'priority_support'
  | 'group_planning'
  | 'api_access'
  | 'advanced_insights'
  | 'hidden_gems'
  | 'full_preferences'
  | 'in_app_payment';

const FEATURE_ACCESS: Record<PremiumFeature, PlanType[]> = {
  unlimited_ai: ['premium', 'ultimate'],
  advanced_filters: ['plus', 'premium', 'ultimate'],
  ad_free: ['starter', 'plus', 'premium', 'ultimate'],
  exclusive_deals: ['plus', 'premium', 'ultimate'],
  priority_support: ['premium', 'ultimate'],
  group_planning: ['ultimate'],
  api_access: ['ultimate'],
  advanced_insights: ['premium', 'ultimate'],
  hidden_gems: ['plus', 'premium', 'ultimate'],
  full_preferences: ['premium', 'ultimate'],
  in_app_payment: ['ultimate'],
};

export const PLAN_GENERATION_LIMITS: Record<PlanType, number> = {
  free: 9999,
  starter: 9999,
  plus: 9999,
  premium: 9999,
  ultimate: 9999,
};

export const FREE_BASELINE_GENERATIONS = 3;
export const FREE_MONTHLY_BONUS = 1;

export interface PlanInfo {
  id: PlanType;
  name: string;
  price: string;
  priceValue: number;
  period: string;
  monthlyGenerations: number;
  description: string;
  features: string[];
}

export const PLANS: PlanInfo[] = [
  {
    id: 'free',
    name: 'Free',
    price: '€0',
    priceValue: 0,
    period: 'forever',
    monthlyGenerations: 3,
    description: 'Get started with basic features',
    features: [
      '3 baseline + 1/month after',
      'Basic destination search',
      'Community access',
      'Affiliate-based booking',
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    price: '€1.99',
    priceValue: 1.99,
    period: '/month',
    monthlyGenerations: 8,
    description: '+5 extra trip generations',
    features: [
      '8 trip generations/month',
      'Basic destination search',
      'Ad-free experience',
      'Affiliate-based booking',
    ],
  },
  {
    id: 'plus',
    name: 'Plus',
    price: '€4.99',
    priceValue: 4.99,
    period: '/month',
    monthlyGenerations: 23,
    description: '+20 extra trip generations',
    features: [
      '23 trip generations/month',
      'Advanced filters',
      'Hidden gems access',
      'Exclusive deals',
      'Affiliate-based booking',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '€7.99',
    priceValue: 7.99,
    period: '/month',
    monthlyGenerations: 53,
    description: 'Full preferences + 50 generations',
    features: [
      '53 trip generations/month',
      'Full preference list unlocked',
      'Advanced insights',
      'Priority support',
      'Affiliate-based booking',
    ],
  },
  {
    id: 'ultimate',
    name: 'Ultimate',
    price: '€9.99',
    priceValue: 9.99,
    period: '/month',
    monthlyGenerations: 103,
    description: 'Everything + in-app checkout',
    features: [
      '103 trip generations/month',
      'Full preference list unlocked',
      'In-app payment / checkout',
      'Group trip planning',
      'Dedicated support',
      'API access',
    ],
  },
];

const DEFAULT_SUBSCRIPTION: SubscriptionState = {
  plan: 'free',
  isActive: true,
  expiresAt: null,
  startedAt: null,
};

function getDefaultGenerationState(): GenerationState {
  const resetAt = new Date();
  resetAt.setMonth(resetAt.getMonth() + 1);
  resetAt.setDate(1);
  resetAt.setHours(0, 0, 0, 0);
  return { count: 0, resetAt: resetAt.toISOString() };
}

export const [SubscriptionProvider, useSubscription] = createContextHook(() => {
  const [subscription, setSubscription] = useState<SubscriptionState>(DEFAULT_SUBSCRIPTION);
  const [generations, setGenerations] = useState<GenerationState>(getDefaultGenerationState());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void loadSubscription();
    void loadGenerations();

    const { data: { subscription: authSub } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        void loadSubscription();
        void loadGenerations();
      }
    });
    return () => authSub.unsubscribe();
  }, []);

  const loadSubscription = async () => {
    try {
      console.log('[Subscription] Loading subscription state...');
      const [stored, { data: { session } }] = await Promise.all([
        AsyncStorage.getItem(SUBSCRIPTION_KEY),
        supabase.auth.getSession(),
      ]);

      // Supabase user_metadata is cross-device source of truth
      const remote = session?.user?.user_metadata?.subscription as SubscriptionState | undefined;
      const local: SubscriptionState | null = stored ? JSON.parse(stored) : null;
      const raw = remote ?? local;

      if (raw) {
        if (raw.expiresAt && new Date(raw.expiresAt) < new Date()) {
          console.log('[Subscription] Subscription expired, resetting to free');
          const expired: SubscriptionState = { ...DEFAULT_SUBSCRIPTION };
          await Promise.all([
            AsyncStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(expired)),
            supabase.auth.updateUser({ data: { subscription: expired } }),
          ]);
          setSubscription(expired);
        } else {
          if (remote) await AsyncStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(raw));
          setSubscription(raw);
          console.log('[Subscription] Loaded:', raw.plan);
        }
      }
    } catch (error) {
      console.error('[Subscription] Error loading subscription:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadGenerations = async () => {
    try {
      const [stored, { data: { session } }] = await Promise.all([
        AsyncStorage.getItem(GENERATION_KEY),
        supabase.auth.getSession(),
      ]);

      const remote = session?.user?.user_metadata?.generations as GenerationState | undefined;
      const local: GenerationState | null = stored ? JSON.parse(stored) : null;
      const raw = remote ?? local;

      if (raw) {
        if (new Date(raw.resetAt) < new Date()) {
          console.log('[Subscription] Generation count reset');
          const fresh = getDefaultGenerationState();
          await Promise.all([
            AsyncStorage.setItem(GENERATION_KEY, JSON.stringify(fresh)),
            supabase.auth.updateUser({ data: { generations: fresh } }),
          ]);
          setGenerations(fresh);
        } else {
          if (remote) await AsyncStorage.setItem(GENERATION_KEY, JSON.stringify(raw));
          setGenerations(raw);
          console.log('[Subscription] Generations loaded:', raw.count);
        }
      }
    } catch (error) {
      console.error('[Subscription] Error loading generations:', error);
    }
  };

  const incrementGenerations = useCallback(async () => {
    try {
      const updated: GenerationState = { ...generations, count: generations.count + 1 };
      await Promise.all([
        AsyncStorage.setItem(GENERATION_KEY, JSON.stringify(updated)),
        supabase.auth.updateUser({ data: { generations: updated } }),
      ]);
      setGenerations(updated);
      console.log('[Subscription] Generation count:', updated.count);
      return true;
    } catch (error) {
      console.error('[Subscription] Error incrementing generations:', error);
      return false;
    }
  }, [generations]);

  const upgradePlan = useCallback(async (plan: PlanType) => {
    try {
      console.log('[Subscription] Upgrading to:', plan);
      const now = new Date();
      const expiresAt = new Date(now);
      expiresAt.setMonth(expiresAt.getMonth() + 1);

      const newSubscription: SubscriptionState = {
        plan,
        isActive: true,
        startedAt: now.toISOString(),
        expiresAt: plan === 'free' ? null : expiresAt.toISOString(),
      };

      await Promise.all([
        AsyncStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(newSubscription)),
        supabase.auth.updateUser({ data: { subscription: newSubscription } }),
      ]);
      setSubscription(newSubscription);
      console.log('[Subscription] Upgrade complete:', plan);
      return true;
    } catch (error) {
      console.error('[Subscription] Error upgrading:', error);
      return false;
    }
  }, []);

  const cancelSubscription = useCallback(async () => {
    try {
      console.log('[Subscription] Canceling subscription...');
      const cancelled: SubscriptionState = {
        ...subscription,
        isActive: false,
      };
      await Promise.all([
        AsyncStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(cancelled)),
        supabase.auth.updateUser({ data: { subscription: cancelled } }),
      ]);
      setSubscription(cancelled);
      console.log('[Subscription] Subscription cancelled');
      return true;
    } catch (error) {
      console.error('[Subscription] Error canceling:', error);
      return false;
    }
  }, [subscription]);

  const restoreSubscription = useCallback(async () => {
    console.log('[Subscription] Restoring subscription (placeholder)...');
    await loadSubscription();
    return true;
  }, []);

  const isPremium = subscription.plan !== 'free';
  const isPro = subscription.plan === 'premium' || subscription.plan === 'ultimate';

  const generationLimit = PLAN_GENERATION_LIMITS[subscription.plan];
  const generationsUsed = generations.count;
  const generationsRemaining = Math.max(0, generationLimit - generationsUsed);
  const canGenerate = generationsRemaining > 0;
  const hasInAppPayment = subscription.plan === 'ultimate';
  const hasFullPreferences = subscription.plan === 'premium' || subscription.plan === 'ultimate';

  const canAccessFeature = useCallback((feature: PremiumFeature): boolean => {
    const allowedPlans = FEATURE_ACCESS[feature];
    return allowedPlans.includes(subscription.plan);
  }, [subscription.plan]);

  return useMemo(() => ({
    subscription,
    isLoading,
    isPremium,
    isPro,
    canAccessFeature,
    upgradePlan,
    cancelSubscription,
    restoreSubscription,
    generationsUsed,
    generationsRemaining,
    generationLimit,
    canGenerate,
    incrementGenerations,
    hasInAppPayment,
    hasFullPreferences,
  }), [subscription, isLoading, isPremium, isPro, canAccessFeature, upgradePlan, cancelSubscription, restoreSubscription, generationsUsed, generationsRemaining, generationLimit, canGenerate, incrementGenerations, hasInAppPayment, hasFullPreferences]);
});

export function getFeatureRequiredPlan(feature: PremiumFeature): PlanType {
  const allowedPlans = FEATURE_ACCESS[feature];
  if (allowedPlans.includes('starter')) return 'starter';
  if (allowedPlans.includes('plus')) return 'plus';
  if (allowedPlans.includes('premium')) return 'premium';
  return 'ultimate';
}
