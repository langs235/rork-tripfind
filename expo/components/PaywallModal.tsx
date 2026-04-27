import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

export type PaywallLimitType = 'detection' | 'trip' | 'cluster_trip';

interface Props {
  visible: boolean;
  onClose: () => void;
  limitType: PaywallLimitType;
  currentTier: string;
  used: number;
  limit: number;
}

const TIER_FEATURES = {
  basic: {
    price: '€4.99/month',
    color: '#A78BFA',
    features: [
      '30 location detections per month',
      '15 trip generations per month',
      '5 AI-built cluster trips per month',
      'Priority processing',
      'Full itinerary + booking links',
    ],
  },
  premium: {
    price: '€8.99/month',
    color: '#FFD700',
    features: [
      '100 location detections per month',
      '50 trip generations per month',
      'Unlimited AI-built cluster trips',
      'Instant processing',
      'Advanced personalization',
      'Everything in Basic',
    ],
  },
};

const LIMIT_MESSAGES: Record<PaywallLimitType, { title: string; subtitle: string }> = {
  detection: {
    title: "You've used all your detections",
    subtitle: 'Upgrade to detect more locations this month.',
  },
  trip: {
    title: "You've used all your trip generations",
    subtitle: 'Upgrade to generate more trips this month.',
  },
  cluster_trip: {
    title: "You've reached your cluster trip limit",
    subtitle: 'Upgrade to unlock more AI-built trips from your saves.',
  },
};

export default function PaywallModal({
  visible,
  onClose,
  limitType,
  used,
  limit,
}: Props) {
  const message = LIMIT_MESSAGES[limitType];

  const handleUpgrade = (_tier: 'basic' | 'premium') => {
    // TODO: connect to App Store / Stripe when payment is ready
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          <View style={styles.header}>
            <Text style={styles.lockEmoji}>🔒</Text>
            <Text style={styles.title}>{message.title}</Text>
            <Text style={styles.subtitle}>{message.subtitle}</Text>
            <Text style={styles.usageText}>
              Used {used} of {limit} this month
            </Text>
          </View>

          <View style={styles.usageBarBg}>
            <View
              style={[
                styles.usageBarFill,
                { width: `${Math.min((used / Math.max(limit, 1)) * 100, 100)}%` as any },
              ]}
            />
          </View>

          <Text style={styles.upgradeLabel}>Upgrade your plan</Text>

          {/* Basic */}
          <TouchableOpacity
            style={[styles.tierCard, { borderColor: TIER_FEATURES.basic.color }]}
            onPress={() => handleUpgrade('basic')}
            activeOpacity={0.8}
          >
            <View style={styles.tierCardHeader}>
              <View>
                <Text style={styles.tierName}>Basic</Text>
                <Text style={[styles.tierPrice, { color: TIER_FEATURES.basic.color }]}>
                  {TIER_FEATURES.basic.price}
                </Text>
              </View>
              <View style={[styles.tierBadge, { backgroundColor: TIER_FEATURES.basic.color }]}>
                <Text style={styles.tierBadgeText}>Popular</Text>
              </View>
            </View>
            {TIER_FEATURES.basic.features.map((f, i) => (
              <Text key={i} style={styles.featureItem}>
                ✓ {f}
              </Text>
            ))}
            <View style={[styles.upgradeBtn, { backgroundColor: TIER_FEATURES.basic.color }]}>
              <Text style={styles.upgradeBtnText}>Upgrade to Basic</Text>
            </View>
          </TouchableOpacity>

          {/* Premium */}
          <TouchableOpacity
            style={[styles.tierCard, { borderColor: TIER_FEATURES.premium.color }]}
            onPress={() => handleUpgrade('premium')}
            activeOpacity={0.8}
          >
            <View style={styles.tierCardHeader}>
              <View>
                <Text style={styles.tierName}>Premium</Text>
                <Text style={[styles.tierPrice, { color: TIER_FEATURES.premium.color }]}>
                  {TIER_FEATURES.premium.price}
                </Text>
              </View>
            </View>
            {TIER_FEATURES.premium.features.map((f, i) => (
              <Text key={i} style={styles.featureItem}>
                ✓ {f}
              </Text>
            ))}
            <View
              style={[styles.upgradeBtn, { backgroundColor: TIER_FEATURES.premium.color }]}
            >
              <Text style={[styles.upgradeBtnText, { color: '#000' }]}>
                Upgrade to Premium
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>Maybe later</Text>
          </TouchableOpacity>

          <Text style={styles.footer}>
            Resets on the 1st of every month.{'\n'}Cancel anytime.
          </Text>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0D1A' },
  scroll: { padding: 24, paddingBottom: 48 },
  header: { alignItems: 'center', paddingTop: 20, marginBottom: 20 },
  lockEmoji: { fontSize: 48, marginBottom: 12 },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#888',
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 22,
  },
  usageText: { fontSize: 13, color: '#666', textAlign: 'center' },
  usageBarBg: {
    height: 6,
    backgroundColor: '#2A2740',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 28,
  },
  usageBarFill: { height: '100%', backgroundColor: '#E74C3C', borderRadius: 3 },
  upgradeLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  tierCard: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    backgroundColor: '#1A1730',
  },
  tierCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tierName: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 4 },
  tierPrice: { fontSize: 16, fontWeight: '600' },
  tierBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  tierBadgeText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  featureItem: { fontSize: 14, color: '#aaa', marginBottom: 8, lineHeight: 20 },
  upgradeBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  upgradeBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  closeBtn: { alignItems: 'center', paddingVertical: 16 },
  closeBtnText: { fontSize: 15, color: '#555' },
  footer: {
    fontSize: 12,
    color: '#444',
    textAlign: 'center',
    lineHeight: 18,
  },
});
