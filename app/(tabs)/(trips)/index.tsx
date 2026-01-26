import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Animated,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Plus,
  ChevronRight,
  MapPin,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle2,
  Circle,
  Sparkles,
  ArrowRight,
  MoreHorizontal,
  Eye,
  Edit3,
  ExternalLink,
  AlertCircle,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

type TripStatus = 'draft' | 'planned' | 'options_selected' | 'booked' | 'completed';

interface Trip {
  id: string;
  title: string;
  country: string;
  image: string;
  status: TripStatus;
  dates?: string;
  duration: string;
  budgetEstimate: string;
  budgetBreakdown?: { flights: string; hotels: string; activities: string };
  completionPercent: number;
  nextAction: string;
  nextActionLabel: string;
  updatedAt: string;
  travelers?: number;
}

const TRIPS_DATA: Trip[] = [
  {
    id: '1',
    title: 'Tokyo Adventure',
    country: 'Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    status: 'draft',
    duration: '7 days',
    budgetEstimate: '$3,200 - $4,500',
    budgetBreakdown: { flights: '$1,200', hotels: '$1,400', activities: '$600' },
    completionPercent: 25,
    nextAction: 'continue',
    nextActionLabel: 'Continue Planning',
    updatedAt: '2 hours ago',
    travelers: 2,
  },
  {
    id: '2',
    title: 'Santorini Getaway',
    country: 'Greece',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
    status: 'planned',
    dates: 'Jul 15-22, 2024',
    duration: '7 days',
    budgetEstimate: '$4,100',
    budgetBreakdown: { flights: '$1,800', hotels: '$1,600', activities: '$700' },
    completionPercent: 70,
    nextAction: 'options',
    nextActionLabel: 'View Options',
    updatedAt: '1 day ago',
    travelers: 2,
  },
  {
    id: '3',
    title: 'Bali Retreat',
    country: 'Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    status: 'options_selected',
    dates: 'Aug 5-15, 2024',
    duration: '10 days',
    budgetEstimate: '$2,850',
    completionPercent: 90,
    nextAction: 'book',
    nextActionLabel: 'Book Now',
    updatedAt: '3 days ago',
  },
  {
    id: '4',
    title: 'Paris Romance',
    country: 'France',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
    status: 'booked',
    dates: 'Sep 1-7, 2024',
    duration: '6 days',
    budgetEstimate: '$3,600',
    completionPercent: 100,
    nextAction: 'view',
    nextActionLabel: 'View Itinerary',
    updatedAt: '1 week ago',
    travelers: 2,
  },
];

const getStatusConfig = (status: TripStatus) => {
  switch (status) {
    case 'draft':
      return { label: 'Draft', color: '#F59E0B', bgColor: '#FEF3C7' };
    case 'planned':
      return { label: 'Planned', color: '#3B82F6', bgColor: '#DBEAFE' };
    case 'options_selected':
      return { label: 'Ready to Book', color: '#8B5CF6', bgColor: '#EDE9FE' };
    case 'booked':
      return { label: 'Booked', color: '#10B981', bgColor: '#D1FAE5' };
    case 'completed':
      return { label: 'Completed', color: '#6B7280', bgColor: '#F3F4F6' };
    default:
      return { label: 'Draft', color: '#F59E0B', bgColor: '#FEF3C7' };
  }
};

const getActionConfig = (status: TripStatus) => {
  switch (status) {
    case 'draft':
      return { primary: true, icon: ArrowRight };
    case 'planned':
      return { primary: true, icon: Eye };
    case 'options_selected':
      return { primary: true, icon: ExternalLink, highlight: true };
    case 'booked':
      return { primary: false, icon: Eye };
    default:
      return { primary: true, icon: ArrowRight };
  }
};

export default function TripsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ newTrip?: string; destinationName?: string }>();
  const [showNewTripBanner, setShowNewTripBanner] = useState(false);
  const bannerAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (params.newTrip === 'true') {
      console.log('[Trips] New trip created:', params.destinationName);
      setShowNewTripBanner(true);
      
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      Animated.spring(bannerAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }).start();

      const timer = setTimeout(() => {
        Animated.timing(bannerAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => setShowNewTripBanner(false));
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [params.newTrip]);

  const nextBestAction = TRIPS_DATA.find(t => t.status === 'draft' || t.status === 'planned');

  const handleTripAction = (trip: Trip) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    switch (trip.nextAction) {
      case 'continue':
        router.push(`/(tabs)/(trips)/${trip.id}`);
        break;
      case 'options':
        router.push({ pathname: '/(tabs)/(trips)/booking-options', params: { tripId: trip.id } });
        break;
      case 'book':
        router.push({ pathname: '/(tabs)/(trips)/booking-redirect', params: { tripId: trip.id } });
        break;
      case 'view':
        router.push(`/(tabs)/(trips)/${trip.id}`);
        break;
    }
  };

  const renderTripCard = (trip: Trip, isHighlighted: boolean = false) => {
    const statusConfig = getStatusConfig(trip.status);
    const actionConfig = getActionConfig(trip.status);
    const ActionIcon = actionConfig.icon;

    return (
      <TouchableOpacity
        key={trip.id}
        style={[styles.tripCard, isHighlighted && styles.tripCardHighlighted]}
        activeOpacity={0.95}
        onPress={() => router.push(`/(tabs)/(trips)/${trip.id}`)}
      >
        <View style={styles.cardImageContainer}>
          <Image source={{ uri: trip.image }} style={styles.cardImage} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.6)']}
            style={styles.cardImageGradient}
          />
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.bgColor }]}>
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>
        </View>

        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>{trip.title}</Text>
              <TouchableOpacity style={styles.moreButton}>
                <MoreHorizontal size={18} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
            <View style={styles.locationRow}>
              <MapPin size={12} color="#6B7280" />
              <Text style={styles.locationText}>{trip.country}</Text>
              {trip.dates && (
                <>
                  <View style={styles.dotSeparator} />
                  <Calendar size={12} color="#6B7280" />
                  <Text style={styles.locationText}>{trip.dates}</Text>
                </>
              )}
            </View>
          </View>

          <View style={styles.budgetRow}>
            <View style={styles.budgetMain}>
              <DollarSign size={14} color="#1A1A1A" />
              <Text style={styles.budgetAmount}>{trip.budgetEstimate}</Text>
              <Text style={styles.budgetLabel}>estimated total</Text>
            </View>
            {trip.budgetBreakdown && (
              <TouchableOpacity style={styles.breakdownButton}>
                <Text style={styles.breakdownText}>See breakdown</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Trip completion</Text>
              <Text style={styles.progressPercent}>{trip.completionPercent}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${trip.completionPercent}%` },
                  trip.completionPercent === 100 && styles.progressFillComplete
                ]} 
              />
            </View>
          </View>

          <View style={styles.cardFooter}>
            <Text style={styles.updatedText}>Updated {trip.updatedAt}</Text>
            <TouchableOpacity
              style={[
                styles.actionButton,
                actionConfig.highlight && styles.actionButtonHighlight
              ]}
              onPress={() => handleTripAction(trip)}
            >
              <Text style={[
                styles.actionButtonText,
                actionConfig.highlight && styles.actionButtonTextHighlight
              ]}>
                {trip.nextActionLabel}
              </Text>
              <ActionIcon 
                size={16} 
                color={actionConfig.highlight ? '#fff' : '#6B4EFF'} 
              />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.pageTitle}>Your Trips</Text>
            <Text style={styles.pageSubtitle}>Plan, book, and travel</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push('/(tabs)/(discover)')}
          >
            <Plus size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {showNewTripBanner && (
          <Animated.View 
            style={[
              styles.newTripBanner,
              {
                opacity: bannerAnim,
                transform: [{
                  translateY: bannerAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-20, 0],
                  })
                }]
              }
            ]}
          >
            <LinearGradient
              colors={['#10B981', '#059669']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.newTripBannerGradient}
            >
              <CheckCircle2 size={20} color="#fff" />
              <View style={styles.newTripBannerContent}>
                <Text style={styles.newTripBannerTitle}>Trip Created!</Text>
                <Text style={styles.newTripBannerText}>
                  Your {params.destinationName} trip is ready to plan
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>
        )}

        {nextBestAction && (
          <View style={styles.nextActionSection}>
            <View style={styles.nextActionHeader}>
              <Sparkles size={18} color="#6B4EFF" />
              <Text style={styles.nextActionTitle}>Next Best Action</Text>
            </View>
            <TouchableOpacity
              style={styles.nextActionCard}
              onPress={() => handleTripAction(nextBestAction)}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['#6B4EFF', '#8B5CF6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.nextActionGradient}
              >
                <View style={styles.nextActionContent}>
                  <Text style={styles.nextActionLabel}>
                    Finish your {nextBestAction.title} in 2 minutes
                  </Text>
                  <Text style={styles.nextActionSubtext}>
                    {nextBestAction.status === 'draft' 
                      ? 'Pick your dates and finalize your itinerary'
                      : 'Select hotels and activities to unlock booking'}
                  </Text>
                </View>
                <View style={styles.nextActionButton}>
                  <Text style={styles.nextActionButtonText}>
                    {nextBestAction.nextActionLabel}
                  </Text>
                  <ArrowRight size={18} color="#6B4EFF" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.tripsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>All Trips</Text>
            <Text style={styles.tripCount}>{TRIPS_DATA.length} trips</Text>
          </View>

          {TRIPS_DATA.map((trip) => renderTripCard(trip))}

          {TRIPS_DATA.length === 0 && (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <MapPin size={32} color="#9CA3AF" />
              </View>
              <Text style={styles.emptyTitle}>No trips yet</Text>
              <Text style={styles.emptySubtitle}>
                Start planning your first adventure
              </Text>
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => router.push('/(tabs)/(discover)')}
              >
                <Text style={styles.emptyButtonText}>Discover Destinations</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.trustFooter}>
          <View style={styles.trustItem}>
            <AlertCircle size={14} color="#9CA3AF" />
            <Text style={styles.trustText}>
              Price estimates updated daily from trusted partners
            </Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#1A1A1A',
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  newTripBanner: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  newTripBannerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  newTripBannerContent: {
    flex: 1,
  },
  newTripBannerTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
  },
  newTripBannerText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 2,
  },
  nextActionSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  nextActionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  nextActionTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B4EFF',
  },
  nextActionCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  nextActionGradient: {
    padding: 20,
  },
  nextActionContent: {
    marginBottom: 16,
  },
  nextActionLabel: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#fff',
    marginBottom: 6,
  },
  nextActionSubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 20,
  },
  nextActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  nextActionButtonText: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#6B4EFF',
  },
  tripsSection: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1A1A1A',
  },
  tripCount: {
    fontSize: 13,
    color: '#6B7280',
  },
  tripCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  tripCardHighlighted: {
    borderWidth: 2,
    borderColor: '#6B4EFF',
  },
  cardImageContainer: {
    height: 140,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardImageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  statusBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    marginBottom: 14,
  },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1A1A1A',
  },
  moreButton: {
    padding: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 13,
    color: '#6B7280',
  },
  dotSeparator: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#D1D5DB',
    marginHorizontal: 8,
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  budgetMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  budgetAmount: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#1A1A1A',
  },
  budgetLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  breakdownButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  breakdownText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#6B4EFF',
  },
  progressSection: {
    marginBottom: 14,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6B4EFF',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6B4EFF',
    borderRadius: 3,
  },
  progressFillComplete: {
    backgroundColor: '#10B981',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  updatedText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#F5F3FF',
  },
  actionButtonHighlight: {
    backgroundColor: '#6B4EFF',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B4EFF',
  },
  actionButtonTextHighlight: {
    color: '#fff',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1A1A1A',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#6B4EFF',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  emptyButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#fff',
  },
  trustFooter: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  trustText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});
