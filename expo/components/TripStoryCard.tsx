import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Calendar, DollarSign, Sparkles, MapPin } from 'lucide-react-native';
import type { TripStoryData } from '@/types/album';
import { useColors, OVERLAYS, RADIUS, SPACING, SHADOWS } from '@/constants/design';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 80;

interface TripStoryCardProps {
  story: TripStoryData;
}

export default function TripStoryCard({ story }: TripStoryCardProps) {
  const colors = useColors();

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, ...SHADOWS.card }]}>
      <View style={styles.imageSection}>
        <Image source={{ uri: story.coverImage }} style={styles.coverImage} />
        <LinearGradient colors={['transparent', OVERLAYS.scrimPhoto]} style={styles.gradient} />
        <View style={[styles.badge, { backgroundColor: colors.accent + 'E0' }]}>
          <Sparkles size={9} color={colors.textPrimary} />
          <Text style={[styles.badgeText, { color: colors.textPrimary }]}>Made with TripFind</Text>
        </View>
        <View style={styles.titleOverlay}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{story.title}</Text>
          <View style={styles.locationRow}>
            <MapPin size={12} color={OVERLAYS.glassDim} />
            <Text style={[styles.locationText, { color: colors.textPrimary }]}>{story.destination}</Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Calendar size={14} color={colors.accent} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>{story.duration}</Text>
          </View>
          <View style={[styles.metaDot, { backgroundColor: colors.border }]} />
          <View style={styles.metaItem}>
            <DollarSign size={14} color={colors.accent} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>{story.budget}</Text>
          </View>
        </View>

        {story.highlights.length > 0 && (
          <View style={styles.highlights}>
            {story.highlights.map((h, idx) => (
              <View key={idx} style={styles.highlightRow}>
                <View style={[styles.highlightDot, { backgroundColor: colors.accent }]} />
                <Text style={[styles.highlightText, { color: colors.textSecondary }]} numberOfLines={1}>{h}</Text>
              </View>
            ))}
          </View>
        )}

        {story.photos.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.photosRow}
            contentContainerStyle={styles.photosContent}
          >
            {story.photos.slice(0, 4).map((url, idx) => (
              <Image key={idx} source={{ uri: url }} style={styles.miniPhoto} />
            ))}
          </ScrollView>
        )}

        {story.vibes.length > 0 && (
          <View style={styles.vibesRow}>
            {story.vibes.slice(0, 4).map((v, idx) => (
              <View key={idx} style={[styles.vibePill, { backgroundColor: colors.accent + '1A' }]}>
                <Text style={[styles.vibePillText, { color: colors.accent }]}>{v}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 6,
    alignSelf: 'center',
  },
  imageSection: {
    height: CARD_WIDTH * 0.7,
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  badge: {
    position: 'absolute',
    top: SPACING.lg,
    right: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADIUS.medium,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  titleOverlay: {
    position: 'absolute',
    bottom: SPACING.lg,
    left: SPACING.lg + 2,
    right: SPACING.lg + 2,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.6,
    textShadowColor: OVERLAYS.scrimLight,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  locationText: {
    fontSize: 13,
    fontWeight: '500',
    opacity: 0.85,
  },
  body: {
    padding: SPACING.lg + 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 1,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
  },
  metaText: {
    fontSize: 14,
    fontWeight: '600',
  },
  highlights: {
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
  },
  highlightDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  highlightText: {
    fontSize: 13,
    flex: 1,
  },
  photosRow: {
    marginBottom: SPACING.lg,
    marginHorizontal: -SPACING.xs,
  },
  photosContent: {
    gap: SPACING.xs + 2,
    paddingHorizontal: SPACING.xs,
  },
  miniPhoto: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.small + 2,
  },
  vibesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
  },
  vibePill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADIUS.small,
  },
  vibePillText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
