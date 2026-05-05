import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { ChevronRight, Share2 } from 'lucide-react-native';
import { useColors, SPACING, RADIUS, SHADOWS } from '@/constants/design';

export type TripCategory = 'dream' | 'idea' | 'almost' | 'doable';

export interface TripEntry {
  id: string;
  destination_name: string;
  destination_country: string;
  destination_emoji: string | null;
  category: TripCategory;
  reality_score?: number;        // 0–100
  estimated_min_price?: number;  // per person EUR
  estimated_max_price?: number;
  media_url?: string | null;
  trip_request_id?: string;
}

// Kept for backwards-compat with existing Dreams-only usage
export interface DreamEntry {
  id: string;
  destination_name: string;
  destination_country: string;
  destination_emoji: string | null;
}

interface Props {
  item: TripEntry;
  onCheck?: () => void;
  onPlan?: () => void;
  onGo?: () => void;
  onShare?: () => void;
}

const CATEGORY_CONFIG: Record<
  TripCategory,
  { label: string; tagline: string; color: string; action: string }
> = {
  dream: {
    label: 'Dream',
    tagline: 'Not checked yet',
    color: '#9090A8',
    action: 'Check',
  },
  idea: {
    label: 'Idea',
    tagline: 'Cool, but not now',
    color: '#F59E0B',
    action: 'Plan',
  },
  almost: {
    label: 'Almost',
    tagline: 'Close — possible soon',
    color: '#6C63FF',
    action: 'Plan',
  },
  doable: {
    label: 'Doable',
    tagline: 'You could do this',
    color: '#00D4A0',
    action: 'Go',
  },
};

export function toCategoryFromScore(score: number): TripCategory {
  if (score >= 75) return 'doable';
  if (score >= 50) return 'almost';
  return 'idea';
}

export default function TripCard({ item, onCheck, onPlan, onGo, onShare }: Props) {
  const colors = useColors();
  const cfg = CATEGORY_CONFIG[item.category];
  const isDream = item.category === 'dream';
  const isDoable = item.category === 'doable';

  const handlePrimary = () => {
    if (isDream) onCheck?.();
    else if (isDoable) onGo?.();
    else onPlan?.();
  };

  const showScore = !isDream && item.reality_score !== undefined;
  const showPrice = !isDream && item.estimated_min_price !== undefined;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }, SHADOWS.card]}
      onPress={handlePrimary}
      activeOpacity={0.85}
    >
      {/* Left: image or emoji */}
      {item.media_url ? (
        <Image source={{ uri: item.media_url }} style={styles.thumbnail} resizeMode="cover" />
      ) : (
        <View style={[styles.emojiWrap, { backgroundColor: colors.surface }]}>
          <Text style={styles.emoji}>{item.destination_emoji ?? '🌍'}</Text>
        </View>
      )}

      {/* Center: info */}
      <View style={styles.info}>
        <Text style={[styles.country, { color: colors.textPrimary }]} numberOfLines={1}>
          {item.destination_name}
        </Text>
        <Text style={[styles.name, { color: colors.textSecondary }]} numberOfLines={1}>
          {item.destination_country}
        </Text>

        {/* Score + price row */}
        <View style={styles.metaRow}>
          {showScore && (
            <View style={[styles.scoreBadge, { backgroundColor: cfg.color + '22' }]}>
              <Text style={[styles.scoreText, { color: cfg.color }]}>
                {item.reality_score}
              </Text>
            </View>
          )}
          {showPrice ? (
            <Text style={[styles.price, { color: colors.textMuted }]}>
              €{item.estimated_min_price}–€{item.estimated_max_price}
            </Text>
          ) : (
            <View style={[styles.categoryBadge, { borderColor: cfg.color + '55' }]}>
              <Text style={[styles.categoryText, { color: cfg.color }]}>{cfg.tagline}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Right: actions */}
      <View style={styles.actions}>
        {/* Primary action */}
        <TouchableOpacity
          style={[styles.primaryBtn, { backgroundColor: isDoable ? '#00D4A0' : colors.accent }]}
          onPress={handlePrimary}
          activeOpacity={0.8}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Text style={styles.primaryBtnText}>{cfg.action}</Text>
          {isDream && <ChevronRight size={12} color="#fff" strokeWidth={2.5} />}
        </TouchableOpacity>

        {/* Share — only for checked trips */}
        {!isDream && (
          <TouchableOpacity
            style={[styles.shareBtn, { borderColor: colors.border }]}
            onPress={onShare}
            activeOpacity={0.7}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Share2 size={13} color={colors.textMuted} strokeWidth={2} />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    borderRadius: RADIUS.large,
    borderWidth: 1,
    gap: SPACING.md,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.medium,
    backgroundColor: '#111',
  },
  emojiWrap: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 28 },
  info: { flex: 1, gap: 2 },
  country: { fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  name: { fontSize: 13, marginTop: 1 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  scoreBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    minWidth: 32,
    alignItems: 'center',
  },
  scoreText: { fontSize: 12, fontWeight: '800' },
  price: { fontSize: 12 },
  categoryBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  categoryText: { fontSize: 11, fontWeight: '600' },
  actions: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  primaryBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  shareBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
