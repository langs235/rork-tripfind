import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Calendar, DollarSign, Sparkles, MapPin } from 'lucide-react-native';
import type { TripStoryData } from '@/types/album';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 80;

interface TripStoryCardProps {
  story: TripStoryData;
}

export default function TripStoryCard({ story }: TripStoryCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.imageSection}>
        <Image source={{ uri: story.coverImage }} style={styles.coverImage} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.75)']}
          style={styles.gradient}
        />
        <View style={styles.badge}>
          <Sparkles size={9} color="#fff" />
          <Text style={styles.badgeText}>Made with TripFind</Text>
        </View>
        <View style={styles.titleOverlay}>
          <Text style={styles.title}>{story.title}</Text>
          <View style={styles.locationRow}>
            <MapPin size={12} color="rgba(255,255,255,0.8)" />
            <Text style={styles.locationText}>{story.destination}</Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Calendar size={14} color="#7C5AE2" />
            <Text style={styles.metaText}>{story.duration}</Text>
          </View>
          <View style={styles.metaDot} />
          <View style={styles.metaItem}>
            <DollarSign size={14} color="#7C5AE2" />
            <Text style={styles.metaText}>{story.budget}</Text>
          </View>
        </View>

        {story.highlights.length > 0 && (
          <View style={styles.highlights}>
            {story.highlights.map((h, idx) => (
              <View key={idx} style={styles.highlightRow}>
                <View style={styles.highlightDot} />
                <Text style={styles.highlightText} numberOfLines={1}>{h}</Text>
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
              <View key={idx} style={styles.vibePill}>
                <Text style={styles.vibePillText}>{v}</Text>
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
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#EDE8F5',
    shadowColor: '#7C5AE2',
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
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(124,90,226,0.88)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700' as const,
    color: '#fff',
    letterSpacing: 0.2,
  },
  titleOverlay: {
    position: 'absolute',
    bottom: 16,
    left: 18,
    right: 18,
  },
  title: {
    fontSize: 26,
    fontWeight: '800' as const,
    color: '#fff',
    letterSpacing: -0.6,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  locationText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: 'rgba(255,255,255,0.85)',
  },
  body: {
    padding: 18,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#D1CBD9',
  },
  metaText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#4B5563',
  },
  highlights: {
    marginBottom: 14,
    gap: 8,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  highlightDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#7C5AE2',
  },
  highlightText: {
    fontSize: 13,
    color: '#374151',
    flex: 1,
  },
  photosRow: {
    marginBottom: 14,
    marginHorizontal: -4,
  },
  photosContent: {
    gap: 6,
    paddingHorizontal: 4,
  },
  miniPhoto: {
    width: 56,
    height: 56,
    borderRadius: 10,
  },
  vibesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  vibePill: {
    backgroundColor: '#F0ECFF',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 8,
  },
  vibePillText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#7C5AE2',
  },
});
