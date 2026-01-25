import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';

const SUBSCRIPTION_KEY = 'tripfind_subscription';

export type PlanType = 'free' | 'premium' | 'pro';

export interface SubscriptionState {
  plan: PlanType;
  isActive: boolean;
  expiresAt: string | null;
  startedAt: string | null;
}

interface SubscriptionContextState {
  subscription: SubscriptionState;
  isLoading: boolean;
  isPremium: boolean;
  isPro: boolean;
  canAccessFeature: (feature: PremiumFeature) => boolean;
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
  | 'hidden_gems';

const FEATURE_ACCESS: Record<PremiumFeature, PlanType[]> = {
  unlimited_ai: ['premium', 'pro'],
  advanced_filters: ['premium', 'pro'],
  ad_free: ['premium', 'pro'],
  exclusive_deals: ['premium', 'pro'],
  priority_support: ['premium', 'pro'],
  group_planning: ['pro'],
  api_access: ['pro'],
  advanced_insights: ['pro'],
  hidden_gems: ['premium', 'pro'],
};

const DEFAULT_SUBSCRIPTION: SubscriptionState = {
  plan: 'free',
  isActive: true,
  expiresAt: null,
  startedAt: null,
};

export const [SubscriptionProvider, useSubscription] = createContextHook(() => {
  const [subscription, setSubscription] = useState<SubscriptionState>(DEFAULT_SUBSCRIPTION);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSubscription();
  }, []);

  const loadSubscription = async () => {
    try {
      console.log('[Subscription] Loading subscription state...');
      const stored = await AsyncStorage.getItem(SUBSCRIPTION_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as SubscriptionState;
        if (parsed.expiresAt && new Date(parsed.expiresAt) < new Date()) {
          console.log('[Subscription] Subscription expired, resetting to free');
          const expired: SubscriptionState = { ...DEFAULT_SUBSCRIPTION };
          await AsyncStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(expired));
          setSubscription(expired);
        } else {
          setSubscription(parsed);
          console.log('[Subscription] Loaded:', parsed.plan);
        }
      }
    } catch (error) {
      console.error('[Subscription] Error loading subscription:', error);
    } finally {
      setIsLoading(false);
    }
  };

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

      await AsyncStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(newSubscription));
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
      await AsyncStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(cancelled));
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

  const isPremium = subscription.plan === 'premium' || subscription.plan === 'pro';
  const isPro = subscription.plan === 'pro';

  const canAccessFeature = useCallback((feature: PremiumFeature): boolean => {
    const allowedPlans = FEATURE_ACCESS[feature];
    return allowedPlans.includes(subscription.plan);
  }, [subscription.plan]);

  return {
    subscription,
    isLoading,
    isPremium,
    isPro,
    canAccessFeature,
    upgradePlan,
    cancelSubscription,
    restoreSubscription,
  };
});

export function getFeatureRequiredPlan(feature: PremiumFeature): PlanType {
  const allowedPlans = FEATURE_ACCESS[feature];
  if (allowedPlans.includes('premium')) return 'premium';
  return 'pro';
}
