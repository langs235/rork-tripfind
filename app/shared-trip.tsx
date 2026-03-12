import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  MapPin,
  Calendar,
  DollarSign,
  Sparkles,
  ChevronLeft,
  Copy,
  Heart,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

interface SharedTripPreview {
  title: string;
  destination: string;
  image: string;
  duration: string;
  budget: string;
  vibes: string[];
  reason: string;
  itinerary: { day: string; activity: string }[];
}

const DEMO_SHARED_TRIPS: Record<string, SharedTripPreview> = {
  default: {
    title: 'Santorini Getaway',
    destination: 'Santorini, Greece',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800',
    duration: '6 days',
    budget: '$2,200 – $3,500',
    vibes: ['Romantic', 'Photography', 'Culture', 'Beach'],
    reason: 'Romantic ambiance, photography spots, and culinary experiences make this a perfect getaway.',
    itinerary: [
      { day: 'Day 1', activity: 'Arrive in Oia, explore blue-domed streets' },
      { day: 'Day 2', activity: 'Wine tasting with caldera views' },
      { day: 'Day 3', activity: 'Catamaran cruise around the caldera' },
      { day: 'Day 4', activity: 'Red Beach and Akrotiri ruins' },
      { day: 'Day 5', activity: 'Free day – Fira town exploration' },
      { day: 'Day 6', activity: 'Final sunset, departure' },
    ],
  },
};

export default function SharedTripScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tripId?: string }>();
  const [isSaved, setIsSaved] = useState(false);

  const trip = DEMO_SHARED_TRIPS[params.tripId ?? 'default'] ?? DEMO_SHARED_TRIPS['default'];

  const handleCloneTrip = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    console.log('[SharedTrip] Clone trip:', trip.title);
    router.push({
      pathname: '/(tabs)/(trips)/create-trip',
    });
  }, [trip.title, router]);

  const handleCopyLink = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    Alert.alert('Link Copied', 'Share link copied to clipboard.');
    console.log('[SharedTrip] Link copied');
  }, []);

  const handleSave = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsSaved(prev => !prev);
    console.log('[SharedTrip] Save toggled');
  }, []);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <Image source={{ uri: trip.image }} style={styles.heroImage} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.6)']}
        style={styles.heroGradient}
      />

      <SafeAreaView style={styles.headerSafe} edges={['top']}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
            <ChevronLeft size={22} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.headerBtn} onPress={handleSave}>
              <Heart size={20} color={isSaved ? '#EF4444' : '#fff'} fill={isSaved ? '#EF4444' : 'none'} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerBtn} onPress={handleCopyLink}>
              <Copy size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      <View style={styles.heroContent}>
        <View style={styles.brandBadge}>
          <Sparkles size={10} color="#fff" />
          <Text style={styles.brandBadgeText}>Generated with TripFind</Text>
        </View>
        <Text style={styles.heroTitle}>{trip.title}</Text>
        <View style={styles.heroMeta}>
          <View style={styles.heroMetaItem}>
            <MapPin size={13} color="rgba(255,255,255,0.85)" />
            <Text style={styles.heroMetaText}>{trip.destination}</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          <View style={styles.decisionCard}>
            <View style={styles.decisionHeader}>
              <Sparkles size={15} color="#7C3AED" />
              <Text style={styles.decisionTitle}>Why this trip works</Text>
            </View>
            <Text style={styles.decisionReason}>{trip.reason}</Text>
            <View style={styles.decisionMeta}>
              <View style={styles.decisionMetaItem}>
                <Calendar size={14} color="#6B7280" />
                <Text style={styles.decisionMetaText}>{trip.duration}</Text>
              </View>
              <View style={styles.decisionMetaItem}>
                <DollarSign size={14} color="#6B7280" />
                <Text style={styles.decisionMetaText}>{trip.budget}</Text>
              </View>
            </View>
          </View>

          <View style={styles.vibesSection}>
            {trip.vibes.map((v, idx) => (
              <View key={idx} style={styles.vibePill}>
                <Text style={styles.vibePillText}>{v}</Text>
              </View>
            ))}
          </View>

          <View style={styles.itinerarySection}>
            <Text style={styles.sectionTitle}>Itinerary Preview</Text>
            {trip.itinerary.map((item, idx) => (
              <View key={idx} style={styles.itineraryItem}>
                <View style={styles.itineraryDayBadge}>
                  <Text style={styles.itineraryDayText}>{item.day}</Text>
                </View>
                <Text style={styles.itineraryActivity}>{item.activity}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity style={styles.cloneButton} onPress={handleCloneTrip} activeOpacity={0.85}>
            <Sparkles size={18} color="#fff" />
            <Text style={styles.cloneButtonText}>Clone This Trip</Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
  },
  heroGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
  },
  headerSafe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroContent: {
    position: 'absolute',
    top: 200,
    left: 20,
    right: 20,
    zIndex: 5,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(124,58,237,0.85)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    marginBottom: 8,
  },
  brandBadgeText: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: '#fff',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  heroMeta: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  heroMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heroMetaText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: 'rgba(255,255,255,0.9)',
  },
  scrollContent: {
    flex: 1,
    marginTop: 260,
  },
  body: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  decisionCard: {
    backgroundColor: '#F5F3FF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
  },
  decisionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  decisionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
  },
  decisionReason: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 21,
    marginBottom: 14,
  },
  decisionMeta: {
    flexDirection: 'row',
    gap: 18,
  },
  decisionMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  decisionMetaText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  vibesSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  vibePill: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
  },
  vibePillText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
  itinerarySection: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 14,
  },
  itineraryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  itineraryDayBadge: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    minWidth: 55,
    alignItems: 'center',
  },
  itineraryDayText: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: '#fff',
  },
  itineraryActivity: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  cloneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#7C3AED',
    paddingVertical: 18,
    borderRadius: 14,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  cloneButtonText: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: '#fff',
  },
});
