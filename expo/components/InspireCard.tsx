import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Plus, Zap } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useColors, SPACING, RADIUS } from '@/constants/design';
import type { InspireItem } from '@/data/inspireContent';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
export const CARD_WIDTH = SCREEN_WIDTH - SPACING.xxl * 2;
export const CARD_HEIGHT = CARD_WIDTH * 1.35;

const VIBE_COLORS: Record<string, string> = {
  beach: '#0EA5E9',
  romantic: '#EC4899',
  culture: '#8B5CF6',
  food: '#F59E0B',
  nature: '#10B981',
  adventure: '#EF4444',
  city: '#6366F1',
  urban: '#6366F1',
  scenic: '#06B6D4',
  budget: '#22C55E',
  nightlife: '#A855F7',
  wellness: '#14B8A6',
};

interface Props {
  item: InspireItem;
  onCheck: (item: InspireItem) => void;
  onSave: (item: InspireItem) => void;
}

export default function InspireCard({ item, onCheck, onSave }: Props) {
  const colors = useColors();

  const handleCheck = useCallback(() => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onCheck(item);
  }, [item, onCheck]);

  const handleSave = useCallback(() => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSave(item);
  }, [item, onSave]);

  const tags = item.vibe_tags.slice(0, 2);

  return (
    <View style={[styles.card, { width: CARD_WIDTH, height: CARD_HEIGHT }]}>
      <Image
        source={{ uri: item.media_url }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Gradient scrim */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.25)', 'rgba(0,0,0,0.82)']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0.3 }}
        end={{ x: 0, y: 1 }}
      />

      {/* Save button — top right */}
      <TouchableOpacity
        style={styles.saveBtn}
        onPress={handleSave}
        activeOpacity={0.75}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Plus size={18} color="#fff" strokeWidth={2.5} />
      </TouchableOpacity>

      {/* Content — bottom */}
      <View style={styles.content}>
        {/* Vibe tags */}
        <View style={styles.tags}>
          {tags.map((tag) => (
            <View
              key={tag}
              style={[
                styles.tag,
                { backgroundColor: (VIBE_COLORS[tag] ?? colors.accent) + 'CC' },
              ]}
            >
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        {/* Hook title */}
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>

        {/* Location + price */}
        <View style={styles.meta}>
          <Text style={styles.location}>
            {item.city}, {item.country}
          </Text>
          <Text style={styles.price}>
            €{item.estimated_price_min}–€{item.estimated_price_max}/person
          </Text>
        </View>

        {/* CTA */}
        <TouchableOpacity style={styles.checkBtn} onPress={handleCheck} activeOpacity={0.85}>
          <Zap size={15} color="#fff" strokeWidth={2.5} fill="#fff" />
          <Text style={styles.checkBtnText}>Check this trip</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.large + 4,
    overflow: 'hidden',
    backgroundColor: '#111',
  },
  image: {
    ...StyleSheet.absoluteFillObject,
  },
  saveBtn: {
    position: 'absolute',
    top: SPACING.lg,
    right: SPACING.lg,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl,
    gap: SPACING.sm,
  },
  tags: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: 2,
  },
  tag: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.3,
    textTransform: 'capitalize',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  meta: {
    gap: 2,
    marginBottom: 2,
  },
  location: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '500',
  },
  price: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },
  checkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: 'rgba(108,99,255,0.9)',
    borderRadius: RADIUS.medium,
    paddingVertical: SPACING.md,
    marginTop: SPACING.xs,
  },
  checkBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.2,
  },
});
