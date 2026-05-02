import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { useColors, SPACING, RADIUS, SHADOWS } from '@/constants/design';
export interface DreamEntry {
  id: string;
  destination_name: string;
  destination_country: string;
  destination_emoji: string | null;
}

interface Props {
  item: DreamEntry;
  onCheck: () => void;
}

export default function TripCard({ item, onCheck }: Props) {
  const colors = useColors();

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }, SHADOWS.card]}
      onPress={onCheck}
      activeOpacity={0.85}
    >
      <View style={[styles.emojiWrap, { backgroundColor: colors.surface }]}>
        <Text style={styles.emoji}>{item.destination_emoji ?? '🌍'}</Text>
      </View>

      <View style={styles.info}>
        <Text style={[styles.country, { color: colors.textPrimary }]} numberOfLines={1}>
          {item.destination_country}
        </Text>
        <Text style={[styles.name, { color: colors.textSecondary }]} numberOfLines={1}>
          {item.destination_name}
        </Text>
        <Text style={[styles.status, { color: colors.textMuted }]}>Not checked yet</Text>
      </View>

      <TouchableOpacity
        style={[styles.checkBtn, { backgroundColor: colors.accent }]}
        onPress={onCheck}
        activeOpacity={0.8}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={[styles.checkBtnText, { color: colors.textPrimary }]}>Check</Text>
        <ChevronRight size={13} color={colors.textPrimary} strokeWidth={2.5} />
      </TouchableOpacity>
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
  emojiWrap: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 28 },
  info: { flex: 1, gap: 2 },
  country: { fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  name: { fontSize: 13, marginTop: 1 },
  status: { fontSize: 12, marginTop: 3 },
  checkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  checkBtnText: { fontSize: 13, fontWeight: '600' },
});
