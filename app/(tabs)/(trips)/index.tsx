import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
  CheckCircle2,
  Sparkles,
  ArrowRight,
  MoreHorizontal,
  Eye,
  ExternalLink,
  AlertCircle,
  Users,
  Clock,
  Filter,
  Search,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAppSettings } from '@/contexts/AppSettingsContext';

const { width } = Dimensions.get('window');

type TripStatus = 'draft' | 'planned' | 'options_selected' | 'booked' | 'completed';
type FilterTab = 'all' | 'exploring' | 'planned' | 'completed';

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
    travelers: 1,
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

export default function TripsScreen() {
  const router = useRouter();
  const { colors, isDarkMode } = useAppSettings();
  const params = useLocalSearchParams<{ newTrip?: string; destinationName?: string }>();
  const [showNewTripBanner, setShowNewTripBanner] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const bannerAnim = React.useRef(new Animated.Value(0)).current;

  const styles = useMemo(() => createStyles(colors, isDarkMode), [colors, isDarkMode]);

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

  const getStatusConfig = useCallback((status: TripStatus) => {
    switch (status) {
      case 'draft':
        return { label: 'Draft', color: '#F59E0B', bgColor: isDarkMode ? '#78350F' : '#FEF3C7' };
      case 'planned':
        return { label: 'Planned', color: '#3B82F6', bgColor: isDarkMode ? '#1E3A5F' : '#DBEAFE' };
      case 'options_selected':
        return { label: 'Ready to Book', color: colors.primary, bgColor: isDarkMode ? '#3B2A6E' : '#EDE9FE' };
      case 'booked':
        return { label: 'Booked', color: '#10B981', bgColor: isDarkMode ? '#064E3B' : '#D1FAE5' };
      case 'completed':
        return { label: 'Completed', color: colors.textTertiary, bgColor: colors.backgroundSecondary };
      default:
        return { label: 'Draft', color: '#F59E0B', bgColor: isDarkMode ? '#78350F' : '#FEF3C7' };
    }
  }, [colors, isDarkMode]);

  const getActionConfig = useCallback((status: TripStatus) => {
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
  }, []);

  const filteredTrips = useMemo(() => {
    switch (activeTab) {
      case 'exploring':
        return TRIPS_DATA.filter(t => t.status === 'draft');
      case 'planned':
        return TRIPS_DATA.filter(t => ['planned', 'options_selected', 'booked'].includes(t.status));
      case 'completed':
        return TRIPS_DATA.filter(t => t.status === 'completed');
      default:
        return TRIPS_DATA;
    }
  }, [activeTab]);

  const nextBestAction = TRIPS_DATA.find(t => t.status === 'draft' || t.status === 'planned');

  const handleTripAction = useCallback((trip: Trip) => {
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
  }, [router]);

  const renderTripCard = useCallback((trip: Trip) => {
    const statusConfig = getStatusConfig(trip.status);
    const actionConfig = getActionConfig(trip.status);
    const ActionIcon = actionConfig.icon;

    return (
      <TouchableOpacity
        key={trip.id}
        style={styles.tripCard}
        activeOpacity={0.95}
        onPress={() => router.push(`/(tabs)/(trips)/${trip.id}`)}
      >
        <View style={styles.cardImageContainer}>
          <Image source={{ uri: trip.image }} style={styles.cardImage} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.cardImageGradient}
          />
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.bgColor }]}>
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>
          {trip.travelers && (
            <View style={styles.travelersBadge}>
              <Users size={12} color="#fff" />
              <Text style={styles.travelersText}>{trip.travelers}</Text>
            </View>
          )}
        </View>

        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>{trip.title}</Text>
              <TouchableOpacity style={styles.moreButton}>
                <MoreHorizontal size={18} color={colors.textTertiary} />
              </TouchableOpacity>
            </View>
            <View style={styles.locationRow}>
              <MapPin size={12} color={colors.textTertiary} />
              <Text style={styles.locationText}>{trip.country}</Text>
              {trip.dates && (
                <>
                  <View style={styles.dotSeparator} />
                  <Calendar size={12} color={colors.textTertiary} />
                  <Text style={styles.locationText}>{trip.dates}</Text>
                </>
              )}
            </View>
          </View>

          <View style={styles.budgetRow}>
            <View style={styles.budgetMain}>
              <DollarSign size={14} color={colors.text} />
              <Text style={styles.budgetAmount}>{trip.budgetEstimate}</Text>
              <Text style={styles.budgetLabel}>estimated</Text>
            </View>
            {trip.budgetBreakdown && (
              <TouchableOpacity style={styles.breakdownButton}>
                <Text style={styles.breakdownText}>Breakdown</Text>
                <ChevronRight size={14} color={colors.primary} />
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
            <View style={styles.updatedRow}>
              <Clock size={12} color={colors.textMuted} />
              <Text style={styles.updatedText}>{trip.updatedAt}</Text>
            </View>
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
                color={actionConfig.highlight ? '#fff' : colors.primary} 
              />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [styles, colors, getStatusConfig, getActionConfig, handleTripAction, router]);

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
              <Sparkles size={18} color={colors.primary} />
              <Text style={styles.nextActionTitle}>Next Best Action</Text>
            </View>
            <TouchableOpacity
              style={styles.nextActionCard}
              onPress={() => handleTripAction(nextBestAction)}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={[colors.primary, colors.primaryLight]}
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
                  <ArrowRight size={18} color={colors.primary} />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.tabsContainer}>
          {(['all', 'exploring', 'planned', 'completed'] as FilterTab[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabButtonText, activeTab === tab && styles.tabButtonTextActive]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.tripsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {activeTab === 'all' ? 'All Trips' : `${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Trips`}
            </Text>
            <Text style={styles.tripCount}>{filteredTrips.length} trips</Text>
          </View>

          {filteredTrips.map((trip) => renderTripCard(trip))}

          {filteredTrips.length === 0 && (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <MapPin size={32} color={colors.textTertiary} />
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
            <AlertCircle size={14} color={colors.textMuted} />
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

const createStyles = (colors: any, isDarkMode: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
    color: colors.text,
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontSize: 14,
    color: colors.textTertiary,
    marginTop: 2,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.text,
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
    color: colors.primary,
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
    color: colors.primary,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 8,
  },
  tabButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabButtonActive: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.textSecondary,
  },
  tabButtonTextActive: {
    color: colors.textInverse,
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
    color: colors.text,
  },
  tripCount: {
    fontSize: 13,
    color: colors.textTertiary,
  },
  tripCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDarkMode ? 0.3 : 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: isDarkMode ? 1 : 0,
    borderColor: colors.border,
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
  travelersBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  travelersText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#fff',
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
    color: colors.text,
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
    color: colors.textTertiary,
  },
  dotSeparator: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.border,
    marginHorizontal: 8,
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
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
    color: colors.text,
  },
  budgetLabel: {
    fontSize: 12,
    color: colors.textTertiary,
    marginLeft: 4,
  },
  breakdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  breakdownText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: colors.primary,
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
    color: colors.textTertiary,
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: colors.primary,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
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
  updatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  updatedText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: isDarkMode ? 'rgba(107,78,255,0.15)' : '#F5F3FF',
  },
  actionButtonHighlight: {
    backgroundColor: colors.primary,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.primary,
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
    backgroundColor: colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textTertiary,
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: colors.primary,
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
    color: colors.textMuted,
  },
});
