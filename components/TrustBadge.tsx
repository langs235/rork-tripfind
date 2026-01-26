import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Shield, Check, Info, Star, Users, Award } from 'lucide-react-native';

type TrustBadgeVariant = 'verified' | 'secure' | 'popular' | 'trusted' | 'rated';

interface TrustBadgeProps {
  variant: TrustBadgeVariant;
  label?: string;
  size?: 'small' | 'medium' | 'large';
  onPress?: () => void;
}

const VARIANTS = {
  verified: {
    icon: Check,
    color: '#10B981',
    bgColor: '#D1FAE5',
    defaultLabel: 'Verified Partner',
  },
  secure: {
    icon: Shield,
    color: '#3B82F6',
    bgColor: '#DBEAFE',
    defaultLabel: 'Secure Booking',
  },
  popular: {
    icon: Users,
    color: '#F59E0B',
    bgColor: '#FEF3C7',
    defaultLabel: 'Popular Choice',
  },
  trusted: {
    icon: Award,
    color: '#6B4EFF',
    bgColor: '#F5F3FF',
    defaultLabel: 'Trusted Provider',
  },
  rated: {
    icon: Star,
    color: '#F59E0B',
    bgColor: '#FEF3C7',
    defaultLabel: 'Top Rated',
  },
};

export function TrustBadge({ variant, label, size = 'medium', onPress }: TrustBadgeProps) {
  const config = VARIANTS[variant];
  const IconComponent = config.icon;
  
  const iconSize = size === 'small' ? 12 : size === 'large' ? 18 : 14;
  const fontSize = size === 'small' ? 10 : size === 'large' ? 14 : 12;
  const paddingH = size === 'small' ? 8 : size === 'large' ? 14 : 10;
  const paddingV = size === 'small' ? 4 : size === 'large' ? 8 : 6;

  const content = (
    <View style={[
      styles.badge,
      { backgroundColor: config.bgColor, paddingHorizontal: paddingH, paddingVertical: paddingV }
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
  return (
    <View style={[styles.disclaimer, compact && styles.disclaimerCompact]}>
      <Info size={compact ? 12 : 14} color="#9CA3AF" />
      <Text style={[styles.disclaimerText, compact && styles.disclaimerTextCompact]}>
        {compact 
          ? 'Prices are estimates and may vary'
          : 'Prices shown are estimates based on average costs. Final prices are confirmed on the provider\'s website.'}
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
  return (
    <View style={styles.providerBadge}>
      <Text style={styles.providerText}>via {name}</Text>
      {verified && (
        <View style={styles.verifiedDot}>
          <Check size={8} color="#fff" />
        </View>
      )}
    </View>
  );
}

interface CommissionDisclaimerProps {
  providerName?: string;
}

export function CommissionDisclaimer({ providerName }: CommissionDisclaimerProps) {
  return (
    <View style={styles.commissionDisclaimer}>
      <Shield size={14} color="#6B7280" />
      <Text style={styles.commissionText}>
        TripFind may earn a commission from {providerName || 'this booking'} at no extra cost to you.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    gap: 4,
  },
  label: {
    fontWeight: '600' as const,
  },
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
  },
  disclaimerCompact: {
    padding: 8,
    backgroundColor: 'transparent',
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
  disclaimerTextCompact: {
    fontSize: 11,
  },
  providerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  providerText: {
    fontSize: 12,
    color: '#6B7280',
  },
  verifiedDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  commissionDisclaimer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  commissionText: {
    flex: 1,
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 16,
  },
});
