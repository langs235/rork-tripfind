// RevenueCat SDK wrapper. All access goes through here so web (where the
// native module doesn't exist) and missing-key setups degrade gracefully
// instead of crashing at startup.
import { Platform } from 'react-native';
import Purchases, {
  type PurchasesPackage,
  type CustomerInfo,
} from 'react-native-purchases';

export type { PurchasesPackage, CustomerInfo };

export const purchasesSupported = Platform.OS === 'ios' || Platform.OS === 'android';

let configured = false;

export function configurePurchases(): boolean {
  if (!purchasesSupported) return false;
  if (configured) return true;

  const apiKey = Platform.select({
    ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '',
    android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '',
  }) ?? '';

  if (!apiKey) {
    console.warn('[revenuecat] No API key set for this platform — purchases disabled');
    return false;
  }

  try {
    Purchases.configure({ apiKey });
    configured = true;
  } catch (e) {
    console.warn('[revenuecat] configure failed:', e);
  }
  return configured;
}

export function isPurchasesConfigured(): boolean {
  return configured;
}

export async function logInPurchases(userId: string): Promise<void> {
  if (!configured) return;
  try {
    await Purchases.logIn(userId);
  } catch (e) {
    console.warn('[revenuecat] logIn failed:', e);
  }
}

export async function getOfferingPackages(): Promise<PurchasesPackage[]> {
  if (!configured) return [];
  const offerings = await Purchases.getOfferings();
  return offerings.current?.availablePackages ?? [];
}

export async function purchasePackage(
  pkg: PurchasesPackage,
): Promise<{ customerInfo: CustomerInfo }> {
  return Purchases.purchasePackage(pkg);
}

export async function restorePurchases(): Promise<CustomerInfo> {
  return Purchases.restorePurchases();
}
