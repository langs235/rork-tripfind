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
  Share,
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
  Lock,
  ImageIcon,
  Users,
  Share2,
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
  photos?: string[];
  memberCount?: number;
  privacy?: 'private' | 'link_view' | 'link_clone';
  allowClone?: boolean;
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
    photos: [
      'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=300',
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=300',
      'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=300',
      'https://images.unsplash.com/photo-1580849355682-87d9c7a59a2f?w=300',
    ],
    memberCount: 3,
    privacy: 'link_clone',
    allowClone: true,
  },
  private: {
    title: 'Private Trip',
    destination: 'Unknown',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    duration: '',
    budget: '',
    vibes: [],
    reason: '',
    itinerary: [],
    privacy: 'private',
    allowClone: false,
  },
};

export default function SharedTripScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tripId?: string }>();
  const [isSaved, setIsSaved] = useState(false);

  const trip = DEMO_SHARED_TRIPS[params.tripId ?? 'default'] ?? DEMO_SHARED_TRIPS['default'];
  const isPrivate = trip.privacy === 'private';
  const canClone = trip.allowClone !== false;

  const handleCloneTrip = useCallback(() => {
    if (!canClone) {
      Alert.alert('Not Available', 'The trip owner has disabled cloning for this trip.');
      return;
    }
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    console.log('[SharedTrip] Clone trip:', trip.title);
    Alert.alert('Trip Cloned!', `"${trip.title}" has been added to your trips.`, [
      { text: 'View My Trips', onPress: () => router.push('/(tabs)/(trips)') },
      { text: 'OK' },
    ]);
  }, [trip.title, router, canClone]);

  const handleOpenInApp = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push('/(tabs)/(trips)');
    console.log('[SharedTrip] Open in app');
  }, [router]);

  const handleShareLink = useCallback(async () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Share', 'Link copied to clipboard!');
      } else {
        await Share.share({
          title: `${trip.title} - TripFind`,
          message: `Check out this trip: ${trip.title}\n${trip.destination}\n\ntripfind.app/trip/${params.tripId ?? 'default'}`,
        });
      }
    } catch (e) {
      console.log('[SharedTrip] Share error:', e);
    }
  }, [trip, params.tripId]);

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
          {isPrivate ? (
            <View style={styles.privateState}>
              <View style={styles.privateIcon}>
                <Lock size={32} color="#9CA3AF" />
              </View>
              <Text style={styles.privateTitle}>This trip is private</Text>
              <Text style={styles.privateSubtitle}>
                The trip owner has not shared this trip publicly. Request access from the owner.
              </Text>
              <TouchableOpacity style={styles.openAppButton} onPress={handleOpenInApp}>
                <Text style={styles.openAppText}>Open TripFind</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {trip.memberCount && (
                <View style={styles.membersBadge}>
                  <Users size={13} color="#7C3AED" />
                  <Text style={styles.membersBadgeText}>
                    {trip.memberCount} traveler{trip.memberCount > 1 ? 's' : ''}
                  </Text>
                </View>
              )}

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

              {trip.photos && trip.photos.length > 0 && (
                <View style={styles.photosSection}>
                  <View style={styles.photosSectionHeader}>
                    <ImageIcon size={16} color="#7C3AED" />
                    <Text style={styles.photosSectionTitle}>Trip Photos</Text>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photosScroll}>
                    {trip.photos.map((photo, idx) => (
                      <Image key={idx} source={{ uri: photo }} style={styles.photoThumb} />
                    ))}
                  </ScrollView>
                </View>
              )}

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

              <View style={styles.ctaRow}>
                <TouchableOpacity style={styles.openAppButton} onPress={handleOpenInApp} activeOpacity={0.85}>
                  <Sparkles size={16} color="#7C3AED" />
                  <Text style={styles.openAppText}>Open in TripFind</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.shareButton} onPress={handleShareLink} activeOpacity={0.85}>
                  <Share2 size={16} color="#fff" />
                  <Text style={styles.shareButtonText}>Share</Text>
                </TouchableOpacity>
              </View>

              {canClone && (
                <TouchableOpacity style={styles.cloneButton} onPress={handleCloneTrip} activeOpacity={0.85}>
                  <Sparkles size={18} color="#fff" />
                  <Text style={styles.cloneButtonText}>Clone This Trip</Text>
                </TouchableOpacity>
              )}
            </>
          )}

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F8FC',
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
    backgroundColor: 'rgba(107,78,255,0.85)',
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
    letterSpacing: -0.7,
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
    backgroundColor: '#F9F8FC',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  decisionCard: {
    backgroundColor: 'rgba(107,78,255,0.05)',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#EBE8F2',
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
    color: '#1C1B23',
    letterSpacing: -0.2,
  },
  decisionReason: {
    fontSize: 14,
    color: '#4A4458',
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
    color: '#6E6882',
    fontWeight: '500' as const,
  },
  vibesSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  vibePill: {
    backgroundColor: 'rgba(107,78,255,0.07)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  vibePillText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#6B4EFF',
  },
  itinerarySection: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1C1B23',
    marginBottom: 14,
    letterSpacing: -0.3,
  },
  itineraryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EBE8F2',
  },
  itineraryDayBadge: {
    backgroundColor: '#6B4EFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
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
    color: '#4A4458',
    lineHeight: 20,
  },
  cloneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#6B4EFF',
    paddingVertical: 18,
    borderRadius: 14,
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  cloneButtonText: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: '#fff',
  },
  privateState: {
    alignItems: 'center' as const,
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  privateIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F1EFF6',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginBottom: 20,
  },
  privateTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#1C1B23',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  privateSubtitle: {
    fontSize: 15,
    color: '#6E6882',
    textAlign: 'center' as const,
    lineHeight: 22,
    marginBottom: 24,
  },
  membersBadge: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 6,
    alignSelf: 'flex-start' as const,
    backgroundColor: 'rgba(107,78,255,0.07)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  membersBadgeText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#6B4EFF',
  },
  photosSection: {
    marginBottom: 24,
  },
  photosSectionHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
    marginBottom: 12,
  },
  photosSectionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#1C1B23',
    letterSpacing: -0.2,
  },
  photosScroll: {
    marginHorizontal: -4,
  },
  photoThumb: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  ctaRow: {
    flexDirection: 'row' as const,
    gap: 12,
    marginBottom: 12,
  },
  openAppButton: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#6B4EFF',
    paddingVertical: 16,
    borderRadius: 14,
  },
  openAppText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#6B4EFF',
  },
  shareButton: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 8,
    backgroundColor: '#6B4EFF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 14,
  },
  shareButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#fff',
  },
});
