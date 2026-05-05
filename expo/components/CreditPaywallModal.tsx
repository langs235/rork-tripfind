import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { X, Zap, Gift } from 'lucide-react-native';
import { useColors, SPACING, RADIUS } from '@/constants/design';

interface CreditPack {
  id: string;
  checks: number;
  price: string;
  label: string;
  popular?: boolean;
}

const PACKS: CreditPack[] = [
  { id: 'pack5', checks: 5, price: '€2.99', label: '5 checks', popular: false },
  { id: 'pack15', checks: 15, price: '€6.99', label: '15 checks', popular: true },
  { id: 'pack40', checks: 40, price: '€14.99', label: '40 checks', popular: false },
];

interface Props {
  visible: boolean;
  onClose: () => void;
  checksLeft?: number;
}

export default function CreditPaywallModal({ visible, onClose, checksLeft = 0 }: Props) {
  const colors = useColors();

  const handlePurchase = (_pack: CreditPack) => {
    // Payment integration point — RevenueCat / Stripe
    Alert.alert('Coming soon', 'In-app purchases will be available shortly.');
    onClose();
  };

  const handleSubscribe = () => {
    Alert.alert('Coming soon', 'Subscription will be available shortly.');
    onClose();
  };

  const handleReferral = () => {
    Alert.alert(
      'Invite a friend',
      'Share your invite link. You both get 1 free check when they sign up.',
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* Close */}
          <TouchableOpacity style={styles.closeRow} onPress={onClose} activeOpacity={0.7}>
            <View style={[styles.closeBtn, { backgroundColor: colors.surfaceRaised }]}>
              <X size={18} color={colors.textMuted} />
            </View>
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.iconWrap, { backgroundColor: colors.accent + '22' }]}>
              <Zap size={32} color={colors.accent} strokeWidth={2} />
            </View>
            <Text style={[styles.headline, { color: colors.textPrimary }]}>
              {checksLeft === 0 ? "You're out of checks." : `${checksLeft} check${checksLeft !== 1 ? 's' : ''} left.`}
            </Text>
            <Text style={[styles.sub, { color: colors.textSecondary }]}>
              Want to see if this trip is possible?
            </Text>
          </View>

          {/* Credit packs */}
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>GET CHECKS</Text>
          {PACKS.map(pack => (
            <TouchableOpacity
              key={pack.id}
              style={[
                styles.packCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: pack.popular ? colors.accent : colors.border,
                  borderWidth: pack.popular ? 1.5 : 1,
                },
              ]}
              onPress={() => handlePurchase(pack)}
              activeOpacity={0.8}
            >
              <View style={styles.packLeft}>
                <Text style={[styles.packChecks, { color: colors.textPrimary }]}>
                  {pack.checks} checks
                </Text>
                <Text style={[styles.packPrice, { color: colors.textSecondary }]}>
                  {pack.price}
                  {pack.popular && (
                    <Text style={[styles.packPerUnit, { color: colors.textMuted }]}>
                      {' '}· {(parseFloat(pack.price.replace('€', '')) / pack.checks * 100).toFixed(0)}¢ each
                    </Text>
                  )}
                </Text>
              </View>
              {pack.popular && (
                <View style={[styles.popularBadge, { backgroundColor: colors.accent }]}>
                  <Text style={styles.popularText}>Best value</Text>
                </View>
              )}
              {!pack.popular && (
                <Text style={[styles.packCta, { color: colors.accent }]}>Get →</Text>
              )}
            </TouchableOpacity>
          ))}

          {/* Divider */}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Subscription */}
          <TouchableOpacity
            style={[styles.subCard, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}
            onPress={handleSubscribe}
            activeOpacity={0.8}
          >
            <View style={styles.subLeft}>
              <Text style={[styles.subTitle, { color: colors.textPrimary }]}>
                Premium · €6.99/month
              </Text>
              <Text style={[styles.subSub, { color: colors.textSecondary }]}>
                20 checks/month · Price Watch · Priority processing
              </Text>
            </View>
            <Text style={[styles.subArrow, { color: colors.accent }]}>→</Text>
          </TouchableOpacity>

          {/* Referral */}
          <TouchableOpacity
            style={[styles.referralCard, { backgroundColor: colors.accent + '12', borderColor: colors.accent + '33' }]}
            onPress={handleReferral}
            activeOpacity={0.8}
          >
            <Gift size={18} color={colors.accent} strokeWidth={2} />
            <View style={styles.referralText}>
              <Text style={[styles.referralTitle, { color: colors.textPrimary }]}>
                Invite a friend
              </Text>
              <Text style={[styles.referralSub, { color: colors.textSecondary }]}>
                You both get 1 free check
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.skipBtn} onPress={onClose}>
            <Text style={[styles.skipText, { color: colors.textMuted }]}>Maybe later</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.xxl, paddingBottom: SPACING.huge },
  closeRow: { alignItems: 'flex-end', marginBottom: SPACING.xl },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: { alignItems: 'center', marginBottom: SPACING.xxxl },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  headline: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: SPACING.sm,
  },
  sub: { fontSize: 16, textAlign: 'center', lineHeight: 24 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
  },
  packCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
    borderRadius: RADIUS.large,
    marginBottom: SPACING.sm + 2,
  },
  packLeft: { gap: 2 },
  packChecks: { fontSize: 17, fontWeight: '700' },
  packPrice: { fontSize: 14 },
  packPerUnit: { fontSize: 12 },
  popularBadge: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  popularText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  packCta: { fontSize: 16, fontWeight: '600' },
  divider: { height: 1, marginVertical: SPACING.xl },
  subCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
    borderRadius: RADIUS.large,
    borderWidth: 1,
    marginBottom: SPACING.lg,
  },
  subLeft: { flex: 1, gap: 3 },
  subTitle: { fontSize: 15, fontWeight: '700' },
  subSub: { fontSize: 13, lineHeight: 18 },
  subArrow: { fontSize: 20, fontWeight: '600', marginLeft: SPACING.md },
  referralCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.lg,
    borderRadius: RADIUS.large,
    borderWidth: 1,
    marginBottom: SPACING.xl,
  },
  referralText: { flex: 1, gap: 2 },
  referralTitle: { fontSize: 15, fontWeight: '600' },
  referralSub: { fontSize: 13 },
  skipBtn: { alignItems: 'center', paddingVertical: SPACING.md },
  skipText: { fontSize: 15 },
});
