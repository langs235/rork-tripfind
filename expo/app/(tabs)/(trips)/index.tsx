import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Animated,
  Platform,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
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
  Plane,
  Hotel,
  Activity,
  Pencil,
  Share2,
  Trash2,
} from 'lucide-react-native';
import { Modal } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { getDestinationImage } from '@/lib/destinationImage';
import { TripRequest } from '@/types/supabase';
import { getTakenTripIds, markTripTaken } from '@/lib/tripStatus';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';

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
  createdFrom?: string;
}

function mapRequestToTrip(req: TripRequest): Trip {
  return {
    id: req.id,
    title: req.destination_name.split('(')[0].trim(),
    country: req.destination_country,
    image: getDestinationImage(req.destination_name, req.destination_country),
    status: 'planned',
    dates: req.filter_start_date && req.filter_end_date
      ? `${req.filter_start_date} – ${req.filter_end_date}`
      : undefined,
    duration: 'Multiple options',
    budgetEstimate: req.filter_budget_eur ? `€${req.filter_budget_eur}` : 'Flexible',
    completionPercent: 100,
    nextAction: 'view',
    nextActionLabel: 'View Trip Options',
    updatedAt: new Date(req.created_at).toLocaleDateString(),
    createdFrom: req.created_from ?? undefined,
  };
}

export default function TripsScreen() {
  const router = useRouter();
  const { colors, isDarkMode } = useAppSettings();
  const { isLoggedIn, user } = useAuth();
  const params = useLocalSearchParams<{ newTrip?: string; destinationName?: string }>();
  const [showNewTripBanner, setShowNewTripBanner] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const bannerAnim = useRef(new Animated.Value(0)).current;

  const [tripsData, setTripsData] = useState<Trip[]>([]);
  const [takenTripIds, setTakenTripIds] = useState<Set<string>>(new Set());
  const [breakdownTrip, setBreakdownTrip] = useState<Trip | null>(null);
  const [menuTrip, setMenuTrip] = useState<Trip | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [showRenameInput, setShowRenameInput] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [userGroups, setUserGroups] = useState<Array<{ id: string; name: string }>>([]);
  const [shareTrip, setShareTrip] = useState<Trip | null>(null);
  const [shareGroupPickerVisible, setShareGroupPickerVisible] = useState(false);

  useEffect(() => {
    getTakenTripIds().then(ids => setTakenTripIds(ids));
  }, []);

  const styles = useMemo(() => createStyles(colors, isDarkMode), [colors, isDarkMode]);

  useEffect(() => {
    if (params.newTrip === 'true') {
      console.log('[Trips] New trip created:', params.destinationName);
      setShowNewTripBanner(true);

      if (Platform.OS !== 'web') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.newTrip]);

  const fetchTrips = useCallback(async (silent = false) => {
    if (!user) { if (!silent) setIsLoading(false); return; }
    if (!silent) setIsLoading(true);
    setHasError(false);
    const { data, error } = await supabase
      .from('trip_requests')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) {
      console.error('[Trips] Fetch error:', error);
      setHasError(true);
    } else {
      const takenIds = await getTakenTripIds();
      setTakenTripIds(takenIds);
      setTripsData((data ?? []).map((req) => {
        const trip = mapRequestToTrip(req);
        if (takenIds.has(req.id)) trip.status = 'completed';
        return trip;
      }));
    }
    if (!silent) setIsLoading(false);
    if (silent) setRefreshing(false);
  }, [user]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    void fetchTrips(true);
  }, [fetchTrips]);

  useEffect(() => {
    void fetchTrips();
  }, [fetchTrips]);

  useEffect(() => {
    if (!user?.id) return;
    supabase
      .from('group_members')
      .select('groups(id, name)')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (data) setUserGroups((data as any[]).map(m => m.groups).filter(Boolean));
      });
  }, [user?.id]);

  const handleOpenBreakdown = useCallback((trip: Trip) => {
    setBreakdownTrip(trip);
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    console.log('[Trips] Opening breakdown for:', trip.title);
  }, []);

  const handleOpenMenu = useCallback((trip: Trip) => {
    setMenuTrip(trip);
    setShowRenameInput(false);
    setRenameValue(trip.title);
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    console.log('[Trips] Opening menu for:', trip.title);
  }, []);

  const handleMenuViewDetails = useCallback(() => {
    if (!menuTrip) return;
    setMenuTrip(null);
    router.push({ pathname: '/(tabs)/(trips)/trip-results', params: { tripRequestId: menuTrip.id } });
  }, [menuTrip, router]);

  const handleMenuMarkTaken = useCallback(async () => {
    if (!menuTrip) return;
    const newSet = await markTripTaken(menuTrip.id);
    setTakenTripIds(newSet);
    setTripsData(prev => prev.map(t => t.id === menuTrip.id ? { ...t, status: 'completed' as TripStatus } : t));
    setMenuTrip(null);
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [menuTrip, takenTripIds]);

  const handleMenuRename = useCallback(() => {
    setShowRenameInput(true);
  }, []);

  const handleMenuRenameSubmit = useCallback(async () => {
    if (!menuTrip || !renameValue.trim()) return;
    const newName = renameValue.trim();
    setTripsData(prev => prev.map(t => t.id === menuTrip.id ? { ...t, title: newName } : t));
    setMenuTrip(null);
    setShowRenameInput(false);
    await supabase
      .from('trip_requests')
      .update({ destination_name: newName })
      .eq('id', menuTrip.id);
  }, [menuTrip, renameValue]);

  const handleMenuShare = useCallback(() => {
    if (!menuTrip) return;
    Alert.alert('Share Trip', `Share link for "${menuTrip.title}" copied to clipboard.`);
    setMenuTrip(null);
    console.log('[Trips] Shared trip:', menuTrip.title);
  }, [menuTrip]);

  const handleShareTripToGroup = useCallback((trip: Trip) => {
    setShareTrip(trip);
    setShareGroupPickerVisible(true);
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const handleShareToGroup = useCallback(async (groupId: string) => {
    if (!shareTrip || !user?.id) return;
    setShareGroupPickerVisible(false);
    await supabase.from('group_trips').insert({
      group_id: groupId,
      trip_request_id: shareTrip.id,
      shared_by: user.id,
      destination_name: shareTrip.title,
      destination_country: shareTrip.country,
      photo_url: shareTrip.image,
    });
    if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShareTrip(null);
  }, [shareTrip, user?.id]);

  const handleMenuDelete = useCallback(() => {
    if (!menuTrip) return;
    Alert.alert(
      'Delete Trip',
      `Are you sure you want to delete "${menuTrip.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setTripsData(prev => prev.filter(t => t.id !== menuTrip.id));
            setMenuTrip(null);
            await supabase.from('trip_requests').delete().eq('id', menuTrip.id);
          },
        },
      ]
    );
  }, [menuTrip]);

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
        return tripsData.filter(t => t.status === 'draft');
      case 'planned':
        return tripsData.filter(t => ['planned', 'options_selected', 'booked'].includes(t.status));
      case 'completed':
        return tripsData.filter(t => t.status === 'completed');
      default:
        return tripsData;
    }
  }, [activeTab, tripsData]);

  const handleRetry = useCallback(() => {
    void fetchTrips();
  }, [fetchTrips]);

  const handleTripAction = useCallback((trip: Trip) => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    switch (trip.nextAction) {
      case 'continue':
        router.push(`/(tabs)/(trips)/${trip.id}`);
        break;
      case 'options':
        router.push({ pathname: '/(tabs)/(trips)/booking-options', params: { tripId: trip.id } });
        break;
      case 'book':
        router.push({ pathname: '/(tabs)/(trips)/booking-options', params: { tripId: trip.id, destination: trip.title, budget: trip.budgetEstimate, duration: trip.duration } });
        break;
      case 'view':
        router.push({
          pathname: '/(tabs)/(trips)/trip-results',
          params: { tripRequestId: trip.id },
        });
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
        onPress={() => router.push({ pathname: '/(tabs)/(trips)/trip-results', params: { tripRequestId: trip.id } })}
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
          {trip.createdFrom === 'cluster' && (
            <View style={styles.clusterBadge}>
              <Text style={styles.clusterBadgeText}>✨ Built from your saves</Text>
            </View>
          )}
        </View>

        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>{trip.title}</Text>
              <View style={styles.cardActions}>
                <TouchableOpacity style={styles.moreButton} onPress={(e) => { e.stopPropagation(); handleShareTripToGroup(trip); }}>
                  <Share2 size={16} color={colors.textTertiary} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.moreButton} onPress={(e) => { e.stopPropagation(); handleOpenMenu(trip); }}>
                  <MoreHorizontal size={18} color={colors.textTertiary} />
                </TouchableOpacity>
              </View>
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
            <View style={styles.budgetSpacer} />
            {trip.budgetBreakdown && (
              <TouchableOpacity style={styles.breakdownButton} onPress={(e) => { e.stopPropagation(); handleOpenBreakdown(trip); }}>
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
  }, [styles, colors, getStatusConfig, getActionConfig, handleTripAction, handleOpenBreakdown, handleOpenMenu, handleShareTripToGroup, router]);

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, gap: 16 }}>
          <Text style={[styles.pageTitle, { textAlign: 'center' }]}>My Trips</Text>
          <Text style={{ color: colors.textSecondary, textAlign: 'center', fontSize: 15 }}>
            Sign in to see your saved trips
          </Text>
          <TouchableOpacity
            style={{ backgroundColor: colors.primary, paddingHorizontal: 32, paddingVertical: 14, borderRadius: 12, marginTop: 8 }}
            onPress={() => router.push('/(auth)/register')}
          >
            <Text style={{ color: '#fff', fontSize: 15, fontWeight: '600' }}>Create Account</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={{ color: colors.primary, fontSize: 15 }}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <LoadingState message="Loading your trips..." />
      </SafeAreaView>
    );
  }

  if (hasError) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ErrorState
          title="Failed to load trips"
          message="We couldn't load your trips. Please try again."
          onRetry={handleRetry}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#6B4EFF" />
        }
      >
        <View style={styles.header}>
          <Text style={styles.pageTitle}>My Trips</Text>
          <Text style={styles.pageSubtitle}>{tripsData.length} trip{tripsData.length !== 1 ? 's' : ''}</Text>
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
          {filteredTrips.length === 0 ? (
            <View style={styles.emptyContainer}>
              {activeTab === 'completed' ? (
                <>
                  <EmptyState
                    title="No completed trips"
                    message="Once you've taken a trip, open it and tap ⋯ → Mark as taken"
                    icon="map"
                  />
                </>
              ) : (
                <>
                  <EmptyState
                    title="No trips yet"
                    message="Start planning your first adventure"
                    icon="map"
                  />
                  <TouchableOpacity
                    style={styles.emptyCreateButton}
                    onPress={() => router.push('/(tabs)/create')}
                    activeOpacity={0.8}
                    testID="empty-create-trip"
                  >
                    <Sparkles size={18} color="#fff" />
                    <Text style={styles.emptyCreateText}>Create your first trip</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          ) : (
            filteredTrips.map((trip) => renderTripCard(trip))
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <Modal
        visible={breakdownTrip !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setBreakdownTrip(null)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setBreakdownTrip(null)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.breakdownSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.breakdownSheetTitle}>Cost Breakdown</Text>
            {breakdownTrip && (
              <View style={styles.breakdownSheetContent}>
                <Text style={styles.breakdownTripName}>{breakdownTrip.title}</Text>
                <Text style={styles.breakdownTripMeta}>
                  {breakdownTrip.duration}{breakdownTrip.travelers ? ` · ${breakdownTrip.travelers} traveler${breakdownTrip.travelers > 1 ? 's' : ''}` : ''}
                </Text>

                <View style={styles.breakdownTotalRow}>
                  <Text style={styles.breakdownTotalLabel}>Estimated Total</Text>
                  <Text style={styles.breakdownTotalValue}>{breakdownTrip.budgetEstimate}</Text>
                </View>

                {breakdownTrip.budgetBreakdown ? (
                  <View style={styles.breakdownCategories}>
                    <View style={styles.breakdownCategoryRow}>
                      <View style={styles.breakdownCategoryLeft}>
                        <View style={[styles.breakdownCategoryIcon, { backgroundColor: '#DBEAFE' }]}>
                          <Plane size={14} color="#3B82F6" />
                        </View>
                        <Text style={styles.breakdownCategoryName}>Flights</Text>
                      </View>
                      <Text style={styles.breakdownCategoryAmount}>{breakdownTrip.budgetBreakdown.flights}</Text>
                    </View>
                    <View style={styles.breakdownDivider} />
                    <View style={styles.breakdownCategoryRow}>
                      <View style={styles.breakdownCategoryLeft}>
                        <View style={[styles.breakdownCategoryIcon, { backgroundColor: '#FCE7F3' }]}>
                          <Hotel size={14} color="#EC4899" />
                        </View>
                        <Text style={styles.breakdownCategoryName}>Hotels</Text>
                      </View>
                      <Text style={styles.breakdownCategoryAmount}>{breakdownTrip.budgetBreakdown.hotels}</Text>
                    </View>
                    <View style={styles.breakdownDivider} />
                    <View style={styles.breakdownCategoryRow}>
                      <View style={styles.breakdownCategoryLeft}>
                        <View style={[styles.breakdownCategoryIcon, { backgroundColor: '#D1FAE5' }]}>
                          <Activity size={14} color="#10B981" />
                        </View>
                        <Text style={styles.breakdownCategoryName}>Activities</Text>
                      </View>
                      <Text style={styles.breakdownCategoryAmount}>{breakdownTrip.budgetBreakdown.activities}</Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.breakdownFallback}>
                    <AlertCircle size={16} color={colors.textTertiary} />
                    <Text style={styles.breakdownFallbackText}>
                      Detailed breakdown not available yet. Continue planning to get a full cost estimate.
                    </Text>
                  </View>
                )}

                <Text style={styles.breakdownDisclaimer}>
                  Estimates based on average prices. Actual costs may vary.
                </Text>
              </View>
            )}
            <TouchableOpacity style={styles.breakdownCloseButton} onPress={() => setBreakdownTrip(null)}>
              <Text style={styles.breakdownCloseText}>Close</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <Modal
        visible={menuTrip !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuTrip(null)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuTrip(null)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.menuSheet}>
            <View style={styles.sheetHandle} />
            {menuTrip && (
              <>
                <Text style={styles.menuSheetTitle}>{menuTrip.title}</Text>

                {showRenameInput ? (
                  <View style={styles.renameRow}>
                    <TextInput
                      style={styles.renameInput}
                      value={renameValue}
                      onChangeText={setRenameValue}
                      autoFocus
                      selectTextOnFocus
                      placeholder="Trip name"
                      placeholderTextColor={colors.textMuted}
                    />
                    <TouchableOpacity style={styles.renameSaveButton} onPress={handleMenuRenameSubmit}>
                      <Text style={styles.renameSaveText}>Save</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.menuOptions}>
                    <TouchableOpacity style={styles.menuOption} onPress={handleMenuViewDetails}>
                      <View style={[styles.menuOptionIcon, { backgroundColor: isDarkMode ? '#1E3A5F' : '#DBEAFE' }]}>
                        <Eye size={16} color="#3B82F6" />
                      </View>
                      <Text style={styles.menuOptionText}>View details</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.menuOption} onPress={handleMenuRename}>
                      <View style={[styles.menuOptionIcon, { backgroundColor: isDarkMode ? '#3B2A6E' : '#EDE9FE' }]}>
                        <Pencil size={16} color={colors.primary} />
                      </View>
                      <Text style={styles.menuOptionText}>Rename trip</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.menuOption} onPress={handleMenuShare}>
                      <View style={[styles.menuOptionIcon, { backgroundColor: isDarkMode ? '#064E3B' : '#D1FAE5' }]}>
                        <Share2 size={16} color="#10B981" />
                      </View>
                      <Text style={styles.menuOptionText}>Share trip</Text>
                    </TouchableOpacity>
                    {menuTrip.status !== 'completed' ? (
                      <TouchableOpacity style={styles.menuOption} onPress={() => void handleMenuMarkTaken()}>
                        <View style={[styles.menuOptionIcon, { backgroundColor: isDarkMode ? '#064E3B' : '#D1FAE5' }]}>
                          <CheckCircle2 size={16} color="#10B981" />
                        </View>
                        <Text style={styles.menuOptionText}>Mark as taken</Text>
                      </TouchableOpacity>
                    ) : null}
                    <View style={styles.menuDivider} />
                    <TouchableOpacity style={styles.menuOption} onPress={handleMenuDelete}>
                      <View style={[styles.menuOptionIcon, { backgroundColor: isDarkMode ? '#7F1D1D' : '#FEE2E2' }]}>
                        <Trash2 size={16} color="#EF4444" />
                      </View>
                      <Text style={[styles.menuOptionText, { color: '#EF4444' }]}>Delete trip</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Group picker modal */}
      <Modal
        visible={shareGroupPickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setShareGroupPickerVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShareGroupPickerVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.menuSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.menuSheetTitle}>Share to Group</Text>
            {userGroups.length === 0 ? (
              <Text style={{ color: colors.textTertiary, fontSize: 14, textAlign: 'center', paddingVertical: 20 }}>
                You haven't joined any groups yet
              </Text>
            ) : (
              <View style={styles.menuOptions}>
                {userGroups.map(group => (
                  <TouchableOpacity
                    key={group.id}
                    style={styles.menuOption}
                    onPress={() => void handleShareToGroup(group.id)}
                  >
                    <View style={[styles.menuOptionIcon, { backgroundColor: isDarkMode ? '#3B2A6E' : '#EDE9FE' }]}>
                      <Users size={16} color={colors.primary} />
                    </View>
                    <Text style={styles.menuOptionText}>{group.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const createStyles = (colors: any, isDarkMode: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundColor,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: colors.text,
    letterSpacing: -0.7,
  },
  pageSubtitle: {
    fontSize: 13,
    color: colors.textTertiary,
    marginTop: 4,
    fontWeight: '500' as const,
    letterSpacing: 0.15,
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
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 8,
  },
  tabButton: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.textTertiary,
    letterSpacing: 0.1,
  },
  tabButtonTextActive: {
    color: '#FFFFFF',
  },
  tripsSection: {
    paddingHorizontal: 20,
  },
  tripCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDarkMode ? 0.25 : 0.06,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  cardImageContainer: {
    height: 130,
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
  clusterBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(107,78,255,0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  clusterBadgeText: {
    color: '#fff',
    fontSize: 11,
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
    fontSize: 17,
    fontWeight: '700' as const,
    color: colors.text,
    letterSpacing: -0.3,
  },
  moreButton: {
    padding: 4,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surfaceSecondary,
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
    gap: 8,
  },
  budgetMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
    minWidth: 0,
  },
  budgetSpacer: {
    flexGrow: 1,
    minWidth: 4,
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
    gap: 2,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    flexShrink: 0,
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
    height: 5,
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
    borderRadius: 12,
    backgroundColor: isDarkMode ? 'rgba(139,92,246,0.12)' : 'rgba(107,78,255,0.07)',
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
  emptyContainer: {
    alignItems: 'center' as const,
    paddingVertical: 40,
  },
  emptyCreateButton: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 28,
    marginTop: 12,
  },
  emptyCreateText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  breakdownSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 36,
    maxHeight: '75%',
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 16,
  },
  breakdownSheetTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 16,
  },
  breakdownSheetContent: {
    gap: 12,
  },
  breakdownTripName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.text,
  },
  breakdownTripMeta: {
    fontSize: 13,
    color: colors.textTertiary,
    marginBottom: 4,
  },
  breakdownTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
  },
  breakdownTotalLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: colors.textSecondary,
  },
  breakdownTotalValue: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
  },
  breakdownCategories: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    padding: 4,
  },
  breakdownCategoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  breakdownCategoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  breakdownCategoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  breakdownCategoryName: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: colors.text,
  },
  breakdownCategoryAmount: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: colors.text,
  },
  breakdownDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: 14,
  },
  breakdownFallback: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.backgroundSecondary,
    padding: 16,
    borderRadius: 12,
  },
  breakdownFallbackText: {
    flex: 1,
    fontSize: 13,
    color: colors.textTertiary,
    lineHeight: 18,
  },
  breakdownDisclaimer: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
  },
  breakdownCloseButton: {
    marginTop: 20,
    alignItems: 'center',
    paddingVertical: 14,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
  },
  breakdownCloseText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: colors.text,
  },
  menuSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 36,
  },
  menuSheetTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 20,
  },
  menuOptions: {
    gap: 4,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  menuOptionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuOptionText: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: colors.text,
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 4,
  },
  renameRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  renameInput: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  renameSaveButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  renameSaveText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#fff',
  },
});
