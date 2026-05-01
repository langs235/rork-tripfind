import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Shield, Check, Info, Star, Users, Award } from 'lucide-react-native';
import { useColors, RADIUS, SPACING } from '@/constants/design';

type TrustBadgeVariant = 'verified' | 'secure' | 'popular' | 'trusted' | 'rated';

interface TrustBadgeProps {
  variant: TrustBadgeVariant;
  label?: string;
  size?: 'small' | 'medium' | 'large';
  onPress?: () => void;
}

export function TrustBadge({ variant, label, size = 'medium', onPress }: TrustBadgeProps) {
  const colors = useColors();

  const VARIANTS = {
    verified: { icon: Check,  color: colors.success, defaultLabel: 'Verified Partner' },
    secure:   { icon: Shield, color: colors.accent,  defaultLabel: 'Secure Booking' },
    popular:  { icon: Users,  color: colors.warning, defaultLabel: 'Popular Choice' },
    trusted:  { icon: Award,  color: colors.accent,  defaultLabel: 'Trusted Provider' },
    rated:    { icon: Star,   color: colors.warning, defaultLabel: 'Top Rated' },
  };

  const config = VARIANTS[variant];
  const IconComponent = config.icon;

  const iconSize = size === 'small' ? 12 : size === 'large' ? 18 : 14;
  const fontSize = size === 'small' ? 10 : size === 'large' ? 14 : 12;
  const paddingH = size === 'small' ? SPACING.sm : size === 'large' ? SPACING.lg : SPACING.sm + 2;
  const paddingV = size === 'small' ? SPACING.xs : size === 'large' ? SPACING.sm : SPACING.xs + 2;

  const content = (
    <View style={[
      styles.badge,
      { backgroundColor: config.color + '22', paddingHorizontal: paddingH, paddingVertical: paddingV }
    ]}>
      <IconComponent size={iconSize} color={config.color} />
      <Text style={[styles.label, { color: config.color, fontSize }]}>
        {label || config.defaultLabel}
      </Text>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

interface PriceDisclaimerProps {
  compact?: boolean;
}

export function PriceDisclaimer({ compact = false }: PriceDisclaimerProps) {
  const colors = useColors();
  return (
    <View style={[styles.disclaimer, { backgroundColor: compact ? 'transparent' : colors.surfaceRaised }, compact && styles.disclaimerCompact]}>
      <Info size={compact ? 12 : 14} color={colors.textMuted} />
      <Text style={[styles.disclaimerText, { color: colors.textMuted }, compact && styles.disclaimerTextCompact]}>
        {compact
          ? 'Prices are estimates and may vary'
          : "Prices shown are estimates based on average costs. Final prices are confirmed on the provider's website."}
      </Text>
    </View>
  );
}

interface ProviderBadgeProps {
  name: string;
  logoUrl?: string;
  verified?: boolean;
}

export function ProviderBadge({ name, verified = true }: ProviderBadgeProps) {
  const colors = useColors();
  return (
    <View style={styles.providerBadge}>
      <Text style={[styles.providerText, { color: colors.textMuted }]}>via {name}</Text>
      {verified && (
        <View style={[styles.verifiedDot, { backgroundColor: colors.success }]}>
          <Check size={8} color={colors.textPrimary} />
        </View>
      )}
    </View>
  );
}

interface CommissionDisclaimerProps {
  providerName?: string;
}

export function CommissionDisclaimer({ providerName }: CommissionDisclaimerProps) {
  const colors = useColors();
  return (
    <View style={[styles.commissionDisclaimer, { backgroundColor: colors.surfaceRaised }]}>
      <Shield size={14} color={colors.textMuted} />
      <Text style={[styles.commissionText, { color: colors.textMuted }]}>
        TripFind may earn a commission from {providerName || 'this booking'} at no extra cost to you.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
  },
  label: {
    fontWeight: '600',
  },
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.small,
  },
  disclaimerCompact: {
    padding: SPACING.sm,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  disclaimerTextCompact: {
    fontSize: 11,
  },
  providerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  providerText: {
    fontSize: 12,
  },
  verifiedDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commissionDisclaimer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.small,
  },
  commissionText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
  },
});
