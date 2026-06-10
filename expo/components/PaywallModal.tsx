import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  purchasesSupported,
  getOfferingPackages,
  purchasePackage,
  restorePurchases,
  type PurchasesPackage,
} from '@/lib/revenuecat';

export type PaywallLimitType = 'detection' | 'trip' | 'cluster_trip' | 'reality_check';

interface Props {
  visible: boolean;
  onClose: () => void;
  limitType: PaywallLimitType;
  currentTier: string;
  used: number;
  limit: number;
}

const BG = '#07070D';
const ACCENT = '#6C63FF';
const SUCCESS = '#00D4A0';
const WARN = '#FF9500';
const ALMOST = '#a78bfa';
const { width: W } = Dimensions.get('window');

const LIMIT_MESSAGES: Record<PaywallLimitType, { title: string; subtitle: string }> = {
  detection: {
    title: "You've used all your detections",
    subtitle: 'Upgrade to keep detecting locations',
  },
  trip: {
    title: "You've used all your trip generations",
    subtitle: 'Upgrade to generate more trip plans',
  },
  cluster_trip: {
    title: "You've reached your cluster trip limit",
    subtitle: 'Upgrade to unlock more AI-built trips',
  },
  reality_check: {
    title: "You've used all your Reality Checks",
    subtitle: 'Upgrade to keep checking trips',
  },
};

const BASIC_FEATURES = [
  '20 Reality Checks per month',
  '15 trip generations per month',
  '30 detections / month',
];

const PREMIUM_FEATURES = [
  'Unlimited Reality Checks',
  'Unlimited trip generations',
  'Unlimited detections',
  'Priority AI processing',
];

export default function PaywallModal({ visible, onClose, limitType, used, limit }: Props) {
  const insets = useSafeAreaInsets();
  const message = LIMIT_MESSAGES[limitType];

  // Orb + loop animations (native driver)
  const orb1 = useRef(new Animated.Value(0)).current;
  const orb2 = useRef(new Animated.Value(0)).current;
  const shineAnim = useRef(new Animated.Value(0)).current;
  const iconScaleAnim = useRef(new Animated.Value(0)).current;

  // Non-native (shadow + color)
  const premGlowAnim = useRef(new Animated.Value(0)).current;
  const titleColorAnim = useRef(new Animated.Value(0)).current;

  // Entrance animations (native driver)
  const bannerAnim = useRef(new Animated.Value(0)).current;
  const headlineAnim = useRef(new Animated.Value(0)).current;
  const card1Anim = useRef(new Animated.Value(0)).current;
  const card2Anim = useRef(new Animated.Value(0)).current;
  const ctaAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    // Native-driver loops
    const nativeLoop = (anim: Animated.Value, dur: number) =>
      Animated.loop(Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: dur, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: dur, useNativeDriver: true }),
      ]));
    nativeLoop(orb1, 4000).start();
    nativeLoop(orb2, 5000).start();
    nativeLoop(iconScaleAnim, 2000).start();
    Animated.loop(
      Animated.timing(shineAnim, { toValue: 1, duration: 2000, useNativeDriver: true })
    ).start();

    // Non-native loops (shadow / color)
    Animated.loop(Animated.sequence([
      Animated.timing(premGlowAnim, { toValue: 1, duration: 1500, useNativeDriver: false }),
      Animated.timing(premGlowAnim, { toValue: 0, duration: 1500, useNativeDriver: false }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(titleColorAnim, { toValue: 1, duration: 2000, useNativeDriver: false }),
      Animated.timing(titleColorAnim, { toValue: 0, duration: 2000, useNativeDriver: false }),
    ])).start();

    // Staggered entrance
    const enter = (anim: Animated.Value, delay: number) =>
      Animated.spring(anim, {
        toValue: 1, tension: 80, friction: 8, delay, useNativeDriver: true,
      });
    Animated.parallel([
      enter(bannerAnim, 100),
      enter(headlineAnim, 150),
      enter(card1Anim, 200),
      enter(card2Anim, 260),
      enter(ctaAnim, 320),
    ]).start();
  }, [visible]);

  const enterStyle = (anim: Animated.Value, dy = 10) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [dy, 0] }) }],
  });

  const titleColor = titleColorAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [ACCENT, SUCCESS, ACCENT],
  });

  // ── RevenueCat purchase flow ──
  const [offerings, setOfferings] = useState<PurchasesPackage[]>([]);
  const [offeringsLoading, setOfferingsLoading] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      setPurchaseError(null);
      return;
    }
    if (!purchasesSupported) return;
    setOfferingsLoading(true);
    getOfferingPackages()
      .then(setOfferings)
      .catch((e) => console.warn('[PaywallModal] Failed to load offerings:', e))
      .finally(() => setOfferingsLoading(false));
  }, [visible]);

  // Match a tier to a RevenueCat package: product identifier first
  // (e.g. com.tripfind.basic_monthly), price heuristic as fallback.
  const findPackage = useCallback((tier: 'basic' | 'premium'): PurchasesPackage | undefined => {
    return (
      offerings.find((p) => p.product.identifier.toLowerCase().includes(tier)) ??
      offerings.find((p) =>
        tier === 'basic' ? p.product.price < 7 : p.product.price >= 7,
      ) ??
      offerings[0]
    );
  }, [offerings]);

  const handleUpgrade = async (tier: 'basic' | 'premium') => {
    if (purchasing) return;
    if (!purchasesSupported) {
      setPurchaseError('Purchases are only available in the iOS and Android apps.');
      return;
    }
    setPurchasing(true);
    setPurchaseError(null);
    try {
      const pkg = findPackage(tier);
      if (!pkg) {
        setPurchaseError('No packages available. Please try again later.');
        return;
      }

      const { customerInfo } = await purchasePackage(pkg);

      const isActive =
        customerInfo.entitlements.active['premium'] !== undefined ||
        customerInfo.entitlements.active['basic'] !== undefined;

      if (isActive) {
        onClose();
      } else {
        setPurchaseError('Purchase completed but entitlement not found. Contact support.');
      }
    } catch (e) {
      const err = e as { userCancelled?: boolean; message?: string };
      if (!err.userCancelled) {
        setPurchaseError(err.message ?? 'Purchase failed. Please try again.');
      }
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    if (purchasing) return;
    if (!purchasesSupported) {
      setPurchaseError('Purchases are only available in the iOS and Android apps.');
      return;
    }
    setPurchasing(true);
    setPurchaseError(null);
    try {
      const customerInfo = await restorePurchases();
      const isActive = Object.keys(customerInfo.entitlements.active).length > 0;
      if (isActive) {
        onClose();
      } else {
        setPurchaseError('No active subscription found to restore.');
      }
    } catch (e) {
      const err = e as { message?: string };
      setPurchaseError(err.message ?? 'Restore failed.');
    } finally {
      setPurchasing(false);
    }
  };

  // Live store prices when offerings are loaded; fall back to defaults.
  const basicPrice = findPackage('basic')?.product.priceString ?? '€4.99';
  const premiumPrice = findPackage('premium')?.product.priceString ?? '€8.99';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.outer}>
        <TouchableOpacity style={StyleSheet.absoluteFillObject} activeOpacity={1} onPress={onClose} />

        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          {/* Background gradient */}
          <LinearGradient
            colors={['#0f0820', '#12103a', '#0a1a2a', BG]}
            locations={[0, 0.3, 0.7, 1]}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          {/* Orb 1 */}
          <Animated.View
            style={[styles.orb1, {
              transform: [
                { scale: orb1.interpolate({ inputRange: [0, 1], outputRange: [1, 1.2] }) },
                { translateX: orb1.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) },
                { translateY: orb1.interpolate({ inputRange: [0, 1], outputRange: [0, 15] }) },
              ],
            }]}
          >
            <LinearGradient
              colors={['rgba(108,99,255,0.35)', 'transparent']}
              style={StyleSheet.absoluteFill}
              start={{ x: 0.3, y: 0.3 }} end={{ x: 0.7, y: 0.7 }}
            />
          </Animated.View>

          {/* Orb 2 */}
          <Animated.View
            style={[styles.orb2, {
              transform: [
                { scale: orb2.interpolate({ inputRange: [0, 1], outputRange: [1, 1.3] }) },
              ],
            }]}
          >
            <LinearGradient
              colors={['rgba(0,212,160,0.15)', 'transparent']}
              style={StyleSheet.absoluteFill}
              start={{ x: 0.3, y: 0.3 }} end={{ x: 0.7, y: 0.7 }}
            />
          </Animated.View>

          {/* Drag handle */}
          <View style={styles.handle} />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scroll}
          >
            {/* Limit banner */}
            <Animated.View style={[styles.banner, enterStyle(bannerAnim)]}>
              <View style={styles.bannerIconWrap}>
                <Ionicons name="alert-circle-outline" size={16} color={WARN} />
              </View>
              <View style={styles.bannerText}>
                <Text style={styles.bannerTitle}>{message.title}</Text>
                <Text style={styles.bannerSub}>{message.subtitle}</Text>
              </View>
            </Animated.View>

            {/* Headline */}
            <Animated.View style={[styles.headline, enterStyle(headlineAnim)]}>
              <Text style={styles.eyebrow}>UNLOCK TRIPFIND</Text>
              <Text style={styles.headTitle}>Stop guessing.</Text>
              <Animated.Text style={[styles.headTitle, { color: titleColor }]}>
                Start going.
              </Animated.Text>
              <Text style={styles.headSub}>
                Get more checks, more trips,{'\n'}and plan without limits.
              </Text>
            </Animated.View>

            {/* Basic card */}
            <Animated.View style={[styles.basicCard, enterStyle(card1Anim, 15)]}>
              <View style={styles.cardTopRow}>
                <View style={styles.basicIconWrap}>
                  <Ionicons name="flash-outline" size={18} color="rgba(255,255,255,0.6)" />
                </View>
                <View>
                  <Text style={styles.cardName}>Basic</Text>
                  <Text style={styles.cardPrice}>
                    <Text style={styles.cardPriceNum}>{offeringsLoading ? '· · ·' : basicPrice}</Text>
                    <Text style={styles.cardPriceMuted}> / month</Text>
                  </Text>
                </View>
              </View>
              {BASIC_FEATURES.map((f, i) => (
                <View key={i} style={styles.featureRow}>
                  <View style={styles.checkWrapBasic}>
                    <Ionicons name="checkmark-outline" size={11} color="rgba(255,255,255,0.5)" />
                  </View>
                  <Text style={styles.featureText}>{f}</Text>
                </View>
              ))}
            </Animated.View>

            {/* Premium card */}
            <Animated.View style={[styles.premCard, { marginTop: 10 }, enterStyle(card2Anim, 15)]}>
              {/* Shine */}
              <Animated.View
                style={[styles.premShine, {
                  transform: [{
                    translateX: shineAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-W * 0.6, W * 1.6],
                    }),
                  }],
                }]}
                pointerEvents="none"
              >
                <LinearGradient
                  colors={['transparent', 'rgba(108,99,255,0.1)', 'transparent']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={{ flex: 1 }}
                />
              </Animated.View>

              {/* Most popular badge */}
              <View style={styles.popBadgeWrap}>
                <LinearGradient
                  colors={[ACCENT, '#4F46E5']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.popBadge}
                >
                  <Text style={styles.popBadgeText}>Most popular</Text>
                </LinearGradient>
              </View>

              <View style={styles.cardTopRow}>
                <Animated.View
                  style={[styles.premIconWrap, {
                    transform: [{
                      scale: iconScaleAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }),
                    }],
                  }]}
                >
                  <Ionicons name="trophy-outline" size={18} color={ALMOST} />
                </Animated.View>
                <View>
                  <Text style={styles.cardName}>Premium</Text>
                  <Text style={styles.cardPrice}>
                    <Text style={styles.cardPriceNum}>{offeringsLoading ? '· · ·' : premiumPrice}</Text>
                    <Text style={styles.cardPriceMuted}> / month</Text>
                  </Text>
                </View>
              </View>
              {PREMIUM_FEATURES.map((f, i) => (
                <View key={i} style={styles.featureRow}>
                  <View style={styles.checkWrapPrem}>
                    <Ionicons name="checkmark-outline" size={11} color={SUCCESS} />
                  </View>
                  <Text style={styles.featureText}>{f}</Text>
                </View>
              ))}
            </Animated.View>

            {/* CTA buttons */}
            <Animated.View style={[styles.ctaWrap, enterStyle(ctaAnim)]}>
              <Animated.View
                style={{
                  shadowColor: ACCENT,
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: premGlowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.65] }),
                  shadowRadius: 24,
                  elevation: 8,
                  borderRadius: 16,
                }}
              >
                <TouchableOpacity
                  onPress={() => void handleUpgrade('premium')}
                  activeOpacity={0.85}
                  disabled={purchasing}
                >
                  <LinearGradient
                    colors={[ACCENT, '#4F46E5']}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={styles.premBtn}
                  >
                    {purchasing ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Ionicons name="trophy-outline" size={17} color="#fff" />
                        <Text style={styles.premBtnText}>Get Premium — {premiumPrice}/mo</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>

              <TouchableOpacity
                style={styles.basicBtn}
                onPress={() => void handleUpgrade('basic')}
                activeOpacity={0.8}
                disabled={purchasing}
              >
                {purchasing ? (
                  <ActivityIndicator size="small" color="rgba(255,255,255,0.6)" />
                ) : (
                  <Text style={styles.basicBtnText}>Get Basic — {basicPrice}/mo</Text>
                )}
              </TouchableOpacity>

              {purchaseError && (
                <Text style={styles.purchaseError}>{purchaseError}</Text>
              )}

              <TouchableOpacity onPress={() => void handleRestore()} disabled={purchasing}>
                <Text style={styles.restoreText}>Restore purchases</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.dismissBtn} onPress={onClose}>
                <Text style={styles.dismissText}>Maybe later</Text>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(7,7,13,0.75)',
  },
  sheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
    maxHeight: '92%',
  },
  orb1: {
    position: 'absolute', width: 300, height: 300,
    top: -80, right: -60, borderRadius: 150, overflow: 'hidden',
  },
  orb2: {
    position: 'absolute', width: 200, height: 200,
    bottom: 100, left: -40, borderRadius: 100, overflow: 'hidden',
  },
  handle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignSelf: 'center', marginTop: 12,
  },
  scroll: { paddingHorizontal: 20, paddingBottom: 8 },
  banner: {
    marginTop: 20,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(255,149,0,0.1)',
    borderWidth: 1, borderColor: 'rgba(255,149,0,0.25)',
  },
  bannerIconWrap: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: 'rgba(255,149,0,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  bannerText: { flex: 1 },
  bannerTitle: { fontSize: 13, fontWeight: '700', color: '#fff' },
  bannerSub: { fontSize: 11, color: 'rgba(255,149,0,0.8)', marginTop: 2 },
  headline: { marginTop: 22, alignItems: 'center' },
  eyebrow: {
    fontSize: 11, fontWeight: '700', letterSpacing: 2,
    color: 'rgba(108,99,255,0.8)', marginBottom: 8,
  },
  headTitle: {
    fontSize: 28, fontWeight: '900', color: '#fff',
    letterSpacing: -1, lineHeight: 32,
  },
  headSub: {
    fontSize: 14, color: 'rgba(255,255,255,0.45)',
    lineHeight: 21, textAlign: 'center', marginTop: 8,
  },
  basicCard: {
    marginTop: 20,
    borderRadius: 20, padding: 16,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  premCard: {
    borderRadius: 20, padding: 16,
    backgroundColor: 'rgba(108,99,255,0.12)',
    borderWidth: 1.5, borderColor: 'rgba(108,99,255,0.4)',
    overflow: 'hidden', position: 'relative',
  },
  premShine: {
    position: 'absolute', top: 0, bottom: 0, width: '60%',
  },
  popBadgeWrap: {
    position: 'absolute', top: 12, right: 14,
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4, shadowRadius: 10,
    borderRadius: 999, overflow: 'hidden',
  },
  popBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  popBadgeText: { fontSize: 10, fontWeight: '700', color: '#fff' },
  cardTopRow: {
    flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 12,
  },
  basicIconWrap: {
    width: 36, height: 36, borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  premIconWrap: {
    width: 36, height: 36, borderRadius: 11,
    backgroundColor: 'rgba(108,99,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  cardName: { fontSize: 16, fontWeight: '800', color: '#fff' },
  cardPrice: { fontSize: 12, marginTop: 2 },
  cardPriceNum: { fontSize: 14, fontWeight: '700', color: '#fff' },
  cardPriceMuted: { color: 'rgba(255,255,255,0.45)' },
  featureRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6,
  },
  checkWrapBasic: {
    width: 18, height: 18, borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  checkWrapPrem: {
    width: 18, height: 18, borderRadius: 6,
    backgroundColor: 'rgba(0,212,160,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  featureText: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  ctaWrap: { marginTop: 16, gap: 8 },
  premBtn: {
    borderRadius: 16, padding: 15,
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
  },
  premBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  basicBtn: {
    padding: 13, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
  },
  basicBtnText: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.6)' },
  dismissBtn: { alignItems: 'center', paddingVertical: 4 },
  dismissText: { fontSize: 12, color: 'rgba(255,255,255,0.25)' },
  purchaseError: {
    fontSize: 12, color: 'rgba(255,59,48,0.8)',
    textAlign: 'center', marginTop: 4,
  },
  restoreText: {
    fontSize: 12, color: 'rgba(167,139,250,0.6)',
    textAlign: 'center', marginTop: 12,
  },
});
