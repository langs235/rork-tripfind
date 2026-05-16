import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors, SPACING, RADIUS } from '@/constants/design';

export type PaywallLimitType = 'detection' | 'trip' | 'cluster_trip' | 'reality_check';

interface Props {
  visible: boolean;
  onClose: () => void;
  limitType: PaywallLimitType;
  currentTier: string;
  used: number;
  limit: number;
}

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
  reality_check: {
    title: "You've used all your Reality Checks",
    subtitle: 'Upgrade to check more trips this month.',
  },
};

// TODO: wire handleUpgrade to RevenueCat purchase flow once SDK is integrated
const BASIC_FEATURES = [
  '30 location detections per month',
  '15 trip generations per month',
  '20 Reality Checks per month',
  '5 AI-built cluster trips per month',
  'Priority processing',
  'Full itinerary + booking links',
];

const PREMIUM_FEATURES = [
  '100 location detections per month',
  '50 trip generations per month',
  'Unlimited Reality Checks',
  'Unlimited AI-built cluster trips',
  'Instant processing',
  'Advanced personalization',
  'Everything in Basic',
];

export default function PaywallModal({ visible, onClose, limitType, used, limit }: Props) {
  const colors = useColors();
  const message = LIMIT_MESSAGES[limitType];

  const handleUpgrade = (_tier: 'basic' | 'premium') => {
    onClose();
  };

  const basicColor = colors.accent;
  const premiumColor = colors.warning;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <View style={[styles.lockIcon, { backgroundColor: colors.accent + '22' }]}>
              <Ionicons name="lock-closed" size={32} color={colors.accent} />
            </View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{message.title}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{message.subtitle}</Text>
            <Text style={[styles.usageText, { color: colors.textMuted }]}>
              Used {used} of {limit} this month
            </Text>
          </View>

          <View style={[styles.usageBarBg, { backgroundColor: colors.surfaceRaised }]}>
            <View
              style={[
                styles.usageBarFill,
                {
                  width: `${Math.min((used / Math.max(limit, 1)) * 100, 100)}%` as any,
                  backgroundColor: colors.danger,
                },
              ]}
            />
          </View>

          <Text style={[styles.upgradeLabel, { color: colors.textMuted }]}>Upgrade your plan</Text>

          <TouchableOpacity
            style={[styles.tierCard, { borderColor: basicColor, backgroundColor: colors.surface }]}
            onPress={() => handleUpgrade('basic')}
            activeOpacity={0.8}
          >
            <View style={styles.tierCardHeader}>
              <View>
                <Text style={[styles.tierName, { color: colors.textPrimary }]}>Basic</Text>
                <Text style={[styles.tierPrice, { color: basicColor }]}>€4.99/month</Text>
              </View>
              <View style={[styles.tierBadge, { backgroundColor: basicColor }]}>
                <Text style={[styles.tierBadgeText, { color: colors.textPrimary }]}>Popular</Text>
              </View>
            </View>
            {BASIC_FEATURES.map((f, i) => (
              <Text key={i} style={[styles.featureItem, { color: colors.textSecondary }]}>✓ {f}</Text>
            ))}
            <View style={[styles.upgradeBtn, { backgroundColor: basicColor }]}>
              <Text style={[styles.upgradeBtnText, { color: colors.textPrimary }]}>Upgrade to Basic</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tierCard, { borderColor: premiumColor, backgroundColor: colors.surface }]}
            onPress={() => handleUpgrade('premium')}
            activeOpacity={0.8}
          >
            <View style={styles.tierCardHeader}>
              <View>
                <Text style={[styles.tierName, { color: colors.textPrimary }]}>Premium</Text>
                <Text style={[styles.tierPrice, { color: premiumColor }]}>€8.99/month</Text>
              </View>
            </View>
            {PREMIUM_FEATURES.map((f, i) => (
              <Text key={i} style={[styles.featureItem, { color: colors.textSecondary }]}>✓ {f}</Text>
            ))}
            <View style={[styles.upgradeBtn, { backgroundColor: premiumColor }]}>
              <Text style={[styles.upgradeBtnText, { color: colors.background }]}>Upgrade to Premium</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={[styles.closeBtnText, { color: colors.textMuted }]}>Maybe later</Text>
          </TouchableOpacity>

          <Text style={[styles.footer, { color: colors.textMuted }]}>
            Resets on the 1st of every month.{'\n'}Cancel anytime.
          </Text>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: SPACING.xxl, paddingBottom: SPACING.huge },
  header: { alignItems: 'center', paddingTop: SPACING.xl, marginBottom: SPACING.xl },
  lockIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: SPACING.md,
    lineHeight: 22,
  },
  usageText: { fontSize: 13, textAlign: 'center' },
  usageBarBg: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: SPACING.xxl + 4,
  },
  usageBarFill: { height: '100%', borderRadius: 3 },
  upgradeLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
  },
  tierCard: {
    borderWidth: 1.5,
    borderRadius: RADIUS.large,
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  tierCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  tierName: { fontSize: 18, fontWeight: '700', marginBottom: SPACING.xs },
  tierPrice: { fontSize: 16, fontWeight: '600' },
  tierBadge: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  tierBadgeText: { fontSize: 11, fontWeight: '700' },
  featureItem: { fontSize: 14, marginBottom: SPACING.sm, lineHeight: 20 },
  upgradeBtn: {
    borderRadius: RADIUS.medium,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  upgradeBtnText: { fontSize: 15, fontWeight: '700' },
  closeBtn: { alignItems: 'center', paddingVertical: SPACING.lg },
  closeBtnText: { fontSize: 15 },
  footer: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});
