import { useState, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useSubscription, PremiumFeature, getFeatureRequiredPlan, PlanType } from '@/contexts/SubscriptionContext';

type PremiumContext = 'ai' | 'budget' | 'filters' | 'general';

interface UsePremiumGateOptions {
  feature: PremiumFeature;
  context?: PremiumContext;
  onAccessGranted?: () => void;
  onAccessDenied?: () => void;
}

interface UsePremiumGateReturn {
  canAccess: boolean;
  isShowingPrompt: boolean;
  showPrompt: () => void;
  hidePrompt: () => void;
  checkAccess: () => boolean;
  gatedAction: <T>(action: () => T) => T | undefined;
  requiredPlan: PlanType;
  promptContext: PremiumContext;
}

export function usePremiumGate(options: UsePremiumGateOptions): UsePremiumGateReturn {
  const { feature, context = 'general', onAccessGranted, onAccessDenied } = options;
  const { canAccessFeature } = useSubscription();
  const [isShowingPrompt, setIsShowingPrompt] = useState(false);

  const canAccess = canAccessFeature(feature);
  const requiredPlan = getFeatureRequiredPlan(feature);

  const showPrompt = useCallback(() => {
    console.log(`[PremiumGate] Showing prompt for feature: ${feature}`);
    setIsShowingPrompt(true);
    onAccessDenied?.();
  }, [feature, onAccessDenied]);

  const hidePrompt = useCallback(() => {
    setIsShowingPrompt(false);
  }, []);

  const checkAccess = useCallback((): boolean => {
    if (canAccess) {
      console.log(`[PremiumGate] Access granted for feature: ${feature}`);
      onAccessGranted?.();
      return true;
    }
    console.log(`[PremiumGate] Access denied for feature: ${feature}, requires: ${requiredPlan}`);
    showPrompt();
    return false;
  }, [canAccess, feature, requiredPlan, onAccessGranted, showPrompt]);

  const gatedAction = useCallback(<T,>(action: () => T): T | undefined => {
    if (checkAccess()) {
      return action();
    }
    return undefined;
  }, [checkAccess]);

  const promptContext: PremiumContext = context;

  return {
    canAccess,
    isShowingPrompt,
    showPrompt,
    hidePrompt,
    checkAccess,
    gatedAction,
    requiredPlan,
    promptContext,
  };
}

export function useQuickUpgrade() {
  const router = useRouter();

  const goToSubscription = useCallback(() => {
    console.log('[QuickUpgrade] Navigating to subscription');
    router.push('/subscription');
  }, [router]);

  const goToPlanComparison = useCallback(() => {
    console.log('[QuickUpgrade] Navigating to plan comparison');
    router.push('/plan-comparison');
  }, [router]);

  return {
    goToSubscription,
    goToPlanComparison,
  };
}
