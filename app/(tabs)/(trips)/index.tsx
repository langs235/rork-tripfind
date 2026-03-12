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
  KeyboardAvoidingView,
  Alert,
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
  ImageIcon,
  Link,
  Instagram,
  Zap,
  X,
  Minus,
  RefreshCw,
  FileText,
  Plane,
  Hotel,
  Activity,
  Pencil,
  Share2,
  Trash2,
} from 'lucide-react-native';
import { Modal } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';


type TripStatus = 'draft' | 'planned' | 'options_selected' | 'booked' | 'completed';
type FilterTab = 'all' | 'exploring' | 'planned' | 'completed';
type MediaType = 'image' | 'video' | 'link';
type MediaSource = 'gallery' | 'clipboard' | 'social';
type PaceType = 'chill' | 'balanced' | 'packed';

interface SelectedMedia {
  type: MediaType;
  uri: string;
  source: MediaSource;
}

interface TripIntentDraft {
  destination: string;
  startDate: string;
  endDate: string;
  travelers: number;
  budget: number;
  vibeTags: string[];
  pace: PaceType;
}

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

const INITIAL_TRIPS_DATA: Trip[] = [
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

const _VIBE_OPTIONS = ['Adventure', 'Relaxation', 'Culture', 'Nightlife', 'Food', 'Nature', 'Romance', 'Family'];
const _PACE_OPTIONS: { id: PaceType; label: string }[] = [
  { id: 'chill', label: 'Chill' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'packed', label: 'Packed' },
];

const LOCATION_KEYWORDS: Record<string, string> = {
  'tokyo': 'Tokyo, Japan',
  'japan': 'Tokyo, Japan',
  'paris': 'Paris, France',
  'france': 'Paris, France',
  'bali': 'Bali, Indonesia',
  'indonesia': 'Bali, Indonesia',
  'rome': 'Rome, Italy',
  'italy': 'Rome, Italy',
  'barcelona': 'Barcelona, Spain',
  'spain': 'Barcelona, Spain',
  'london': 'London, UK',
  'england': 'London, UK',
  'new york': 'New York, USA',
  'nyc': 'New York, USA',
  'santorini': 'Santorini, Greece',
  'greece': 'Greece',
  'thailand': 'Thailand',
  'bangkok': 'Bangkok, Thailand',
  'dubai': 'Dubai, UAE',
  'maldives': 'Maldives',
  'iceland': 'Iceland',
  'amsterdam': 'Amsterdam, Netherlands',
  'lisbon': 'Lisbon, Portugal',
  'portugal': 'Portugal',
  'hawaii': 'Hawaii, USA',
  'mexico': 'Mexico',
  'cancun': 'Cancun, Mexico',
  'morocco': 'Morocco',
  'marrakech': 'Marrakech, Morocco',
  'sydney': 'Sydney, Australia',
  'australia': 'Australia',
  'vietnam': 'Vietnam',
  'seoul': 'Seoul, South Korea',
  'berlin': 'Berlin, Germany',
  'germany': 'Germany',
  'switzerland': 'Switzerland',
  'croatia': 'Croatia',
  'turkey': 'Turkey',
  'istanbul': 'Istanbul, Turkey',
  'costa rica': 'Costa Rica',
  'colombia': 'Colombia',
  'peru': 'Peru',
  'argentina': 'Argentina',
  'brazil': 'Brazil',
  'egypt': 'Egypt',
  'kenya': 'Kenya',
  'south africa': 'South Africa',
  'new zealand': 'New Zealand',
  'singapore': 'Singapore',
  'malaysia': 'Malaysia',
  'philippines': 'Philippines',
  'cuba': 'Cuba',
  'prague': 'Prague, Czech Republic',
  'vienna': 'Vienna, Austria',
  'budapest': 'Budapest, Hungary',
};

type DestinationSource = 'none' | 'detecting' | 'media' | 'notes' | 'manual' | 'failed';

const inferLocationFromMedia = async (
  media: SelectedMedia | null,
  notes: string,
): Promise<{ destination: string; source: 'media' | 'notes' | 'none' }> => {
  await new Promise(resolve => setTimeout(resolve, 800));

  const combined = `${notes} ${media?.uri ?? ''}`.toLowerCase();

  if (notes.trim()) {
    for (const [keyword, location] of Object.entries(LOCATION_KEYWORDS)) {
      if (combined.includes(keyword)) {
        console.log('[Trips] Location inferred from notes/media:', location);
        return { destination: location, source: notes.toLowerCase().includes(keyword) ? 'notes' : 'media' };
      }
    }
  }

  if (media?.uri) {
    const uriLower = media.uri.toLowerCase();
    for (const [keyword, location] of Object.entries(LOCATION_KEYWORDS)) {
      if (uriLower.includes(keyword)) {
        console.log('[Trips] Location inferred from media URI:', location);
        return { destination: location, source: 'media' };
      }
    }
  }

  console.log('[Trips] Could not infer location');
  return { destination: '', source: 'none' };
};

const getDefaultIntent = (prefs?: { budget: number; tripType: string | null; travelStyles: string[] }): TripIntentDraft => ({
  destination: '',
  startDate: '',
  endDate: '',
  travelers: prefs?.tripType === 'couple' ? 2 : prefs?.tripType === 'family' ? 4 : 1,
  budget: prefs?.budget ?? 1500,
  vibeTags: prefs?.travelStyles ?? [],
  pace: 'balanced' as PaceType,
});

export default function TripsScreen() {
  const router = useRouter();
  const { colors, isDarkMode } = useAppSettings();
  const { preferences } = useUserPreferences();
  const params = useLocalSearchParams<{ newTrip?: string; destinationName?: string }>();
  const [showNewTripBanner, setShowNewTripBanner] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const bannerAnim = useRef(new Animated.Value(0)).current;

  const [tripsData, setTripsData] = useState<Trip[]>(INITIAL_TRIPS_DATA);
  const [selectedMedia, setSelectedMedia] = useState<SelectedMedia | null>(null);
  const [pasteInput, setPasteInput] = useState('');
  const [socialInput, setSocialInput] = useState('');
  const [showPasteField, setShowPasteField] = useState(false);
  const [mediaError, setMediaError] = useState('');
  const [showTravelIntent, setShowTravelIntent] = useState(false);
  const [useDefaults, setUseDefaults] = useState(true);
  const [tripIntentDraft, setTripIntentDraft] = useState<TripIntentDraft>(
    getDefaultIntent(preferences)
  );
  const [extraNotes, setExtraNotes] = useState('');
  const [destinationSource, setDestinationSource] = useState<DestinationSource>('none');
  const [userEditedDestination, setUserEditedDestination] = useState(false);
  const detectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [breakdownTrip, setBreakdownTrip] = useState<Trip | null>(null);
  const [menuTrip, setMenuTrip] = useState<Trip | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [showRenameInput, setShowRenameInput] = useState(false);

  const styles = useMemo(() => createStyles(colors, isDarkMode), [colors, isDarkMode]);

  useEffect(() => {
    if (selectedMedia) {
      setShowTravelIntent(true);
      if (useDefaults) {
        setTripIntentDraft(getDefaultIntent(preferences));
      }
      console.log('[Trips] Media selected, showing travel intent:', selectedMedia);

      if (!userEditedDestination) {
        void runLocationDetection(selectedMedia, extraNotes);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMedia]);

  const runLocationDetection = useCallback(async (media: SelectedMedia | null, notes: string) => {
    if (userEditedDestination) return;
    setDestinationSource('detecting');
    console.log('[Trips] Running location detection...');
    try {
      const result = await inferLocationFromMedia(media, notes);
      if (result.destination) {
        setTripIntentDraft(prev => ({ ...prev, destination: result.destination }));
        setDestinationSource(result.source);
        console.log('[Trips] Destination auto-filled:', result.destination, 'source:', result.source);
      } else {
        setDestinationSource('failed');
        console.log('[Trips] Location detection failed');
      }
    } catch (err) {
      console.error('[Trips] Location detection error:', err);
      setDestinationSource('failed');
    }
  }, [userEditedDestination]);

  const handleRedetect = useCallback(() => {
    setUserEditedDestination(false);
    setTripIntentDraft(prev => ({ ...prev, destination: '' }));
    void runLocationDetection(selectedMedia, extraNotes);
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [selectedMedia, extraNotes, runLocationDetection]);

  const handleExtraNotesBlur = useCallback(() => {
    if (!userEditedDestination && selectedMedia && !tripIntentDraft.destination.trim()) {
      void runLocationDetection(selectedMedia, extraNotes);
    }
  }, [userEditedDestination, selectedMedia, tripIntentDraft.destination, extraNotes, runLocationDetection]);

  const handleExtraNotesChange = useCallback((text: string) => {
    setExtraNotes(text);
    if (!userEditedDestination && selectedMedia && !tripIntentDraft.destination.trim()) {
      if (detectTimerRef.current) clearTimeout(detectTimerRef.current);
      detectTimerRef.current = setTimeout(() => {
        void runLocationDetection(selectedMedia, text);
      }, 1200);
    }
  }, [userEditedDestination, selectedMedia, tripIntentDraft.destination, runLocationDetection]);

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

  const handleImportGallery = useCallback(async () => {
    try {
      setMediaError('');
      console.log('[Trips] Opening gallery picker...');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        const mediaType: MediaType = asset.type === 'video' ? 'video' : 'image';
        setSelectedMedia({
          type: mediaType,
          uri: asset.uri,
          source: 'gallery',
        });
        console.log('[Trips] Gallery media selected:', mediaType, asset.uri);
        if (Platform.OS !== 'web') {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      }
    } catch (error) {
      console.error('[Trips] Gallery picker error:', error);
      setMediaError('Could not open gallery. Please try again.');
    }
  }, []);

  const handlePasteLink = useCallback(() => {
    setMediaError('');
    setShowPasteField(true);
    console.log('[Trips] Showing paste field');
  }, []);

  const handlePasteSubmit = useCallback(() => {
    const trimmed = pasteInput.trim();
    if (!trimmed) {
      setMediaError('Please enter a link.');
      return;
    }
    const urlPattern = /^https?:\/\/.+/i;
    if (!urlPattern.test(trimmed)) {
      setMediaError("That doesn't look like a link. Please enter a valid URL.");
      return;
    }
    setSelectedMedia({ type: 'link', uri: trimmed, source: 'clipboard' });
    setShowPasteField(false);
    setPasteInput('');
    setMediaError('');
    console.log('[Trips] Paste link set:', trimmed);
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [pasteInput]);

  const handleSocialContinue = useCallback(() => {
    const trimmed = socialInput.trim();
    if (!trimmed) {
      setMediaError('Please enter a link or username.');
      return;
    }
    setSelectedMedia({ type: 'link', uri: trimmed, source: 'social' });
    setMediaError('');
    console.log('[Trips] Social link set:', trimmed);
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [socialInput]);

  const handleClearMedia = useCallback(() => {
    setSelectedMedia(null);
    setShowTravelIntent(false);
    setSocialInput('');
    setPasteInput('');
    setShowPasteField(false);
    setMediaError('');
    setExtraNotes('');
    setDestinationSource('none');
    setUserEditedDestination(false);
    if (detectTimerRef.current) clearTimeout(detectTimerRef.current);
    console.log('[Trips] Media cleared');
  }, []);

  const _handleResetDefaults = useCallback(() => {
    setTripIntentDraft(getDefaultIntent(preferences));
    setUseDefaults(true);
    console.log('[Trips] Reset to defaults');
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [preferences]);

  const _handleToggleVibe = useCallback((vibe: string) => {
    setUseDefaults(false);
    setTripIntentDraft(prev => ({
      ...prev,
      vibeTags: prev.vibeTags.includes(vibe)
        ? prev.vibeTags.filter(v => v !== vibe)
        : [...prev.vibeTags, vibe],
    }));
  }, []);

  const handleGenerateTrip = useCallback(() => {
    if (!tripIntentDraft.destination.trim()) {
      Alert.alert('Missing destination', 'Please enter a destination to generate your trip.');
      return;
    }

    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    const newTripId = `draft-${Date.now()}`;
    const durationDays = tripIntentDraft.startDate && tripIntentDraft.endDate
      ? 'Custom'
      : `${Math.round(tripIntentDraft.budget / 200)} days`;

    const newTrip: Trip = {
      id: newTripId,
      title: `${tripIntentDraft.destination} Trip`,
      country: tripIntentDraft.destination,
      image: selectedMedia?.type === 'image' ? selectedMedia.uri : 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800',
      status: 'draft',
      dates: tripIntentDraft.startDate && tripIntentDraft.endDate
        ? `${tripIntentDraft.startDate} - ${tripIntentDraft.endDate}`
        : undefined,
      duration: durationDays,
      budgetEstimate: `${tripIntentDraft.budget.toLocaleString()}`,
      completionPercent: 5,
      nextAction: 'continue',
      nextActionLabel: 'Continue Planning',
      updatedAt: 'Just now',
      travelers: tripIntentDraft.travelers,
    };

    console.log('[Trips] Generated stub trip:', newTrip);
    console.log('[Trips] Trip intent:', {
      ...tripIntentDraft,
      notes: extraNotes,
      media: selectedMedia,
    });
    setTripsData(prev => [newTrip, ...prev]);

    const tripId = newTripId;
    handleClearMedia();

    router.push(`/(tabs)/(trips)/${tripId}`);
  }, [tripIntentDraft, selectedMedia, extraNotes, router, handleClearMedia]);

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
    router.push(`/(tabs)/(trips)/${menuTrip.id}`);
  }, [menuTrip, router]);

  const handleMenuRename = useCallback(() => {
    setShowRenameInput(true);
  }, []);

  const handleMenuRenameSubmit = useCallback(() => {
    if (!menuTrip || !renameValue.trim()) return;
    setTripsData(prev => prev.map(t => t.id === menuTrip.id ? { ...t, title: renameValue.trim() } : t));
    setMenuTrip(null);
    setShowRenameInput(false);
    console.log('[Trips] Renamed trip:', menuTrip.id, 'to', renameValue.trim());
  }, [menuTrip, renameValue]);

  const handleMenuShare = useCallback(() => {
    if (!menuTrip) return;
    Alert.alert('Share Trip', `Share link for "${menuTrip.title}" copied to clipboard.`);
    setMenuTrip(null);
    console.log('[Trips] Shared trip:', menuTrip.title);
  }, [menuTrip]);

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
          onPress: () => {
            setTripsData(prev => prev.filter(t => t.id !== menuTrip.id));
            setMenuTrip(null);
            console.log('[Trips] Deleted trip:', menuTrip.id);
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
    setHasError(false);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    console.log('[Trips] Retrying data fetch');
  }, []);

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
              <TouchableOpacity style={styles.moreButton} onPress={(e) => { e.stopPropagation(); handleOpenMenu(trip); }}>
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
  }, [styles, colors, getStatusConfig, getActionConfig, handleTripAction, handleOpenBreakdown, handleOpenMenu, router]);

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
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View>
              <Text style={styles.pageTitle}>TripFind</Text>
            </View>
          </View>

          <View style={styles.heroSection}>
            <LinearGradient
              colors={isDarkMode ? ['#1a2744', '#162038'] : ['#EEF2FF', '#E0E7FF']}
              style={styles.heroGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.heroContent}>
                <View style={styles.heroIconCircle}>
                  <Sparkles size={20} color="#fff" />
                </View>
                <Text style={styles.heroTitle}>Turn inspiration{"\n"}into a real trip</Text>
                <Text style={styles.heroSubtitle}>
                  Paste a reel, upload a photo, or describe your vibe — AI builds your trip.
                </Text>
              </View>
            </LinearGradient>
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

          {/* CREATE FROM INSPIRATION */}
          <View style={styles.createSection}>
            <View style={styles.createSectionHeader}>
              <Sparkles size={18} color={colors.primary} />
              <Text style={styles.createSectionTitle}>Create from inspiration</Text>
            </View>
            <Text style={styles.createSectionSubtitle}>
              Turn screenshots, photos, or videos into a real trip in seconds.
            </Text>

            {selectedMedia ? (
              <View style={styles.mediaPreview}>
                <View style={styles.mediaPreviewRow}>
                  <View style={[styles.mediaBadge, { backgroundColor: isDarkMode ? colors.surfaceSecondary : colors.backgroundSecondary }]}>
                    {selectedMedia.type === 'link' ? (
                      <Link size={14} color={colors.primary} />
                    ) : (
                      <ImageIcon size={14} color={colors.primary} />
                    )}
                    <Text style={styles.mediaBadgeText} numberOfLines={1}>
                      {selectedMedia.type === 'link' ? selectedMedia.uri : `${selectedMedia.type} from ${selectedMedia.source}`}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={handleClearMedia} style={styles.mediaClearButton}>
                    <X size={16} color={colors.textTertiary} />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.mediaButtons}>
                <TouchableOpacity
                  style={styles.mediaButton}
                  onPress={handleImportGallery}
                  activeOpacity={0.8}
                >
                  <ImageIcon size={18} color={colors.primary} />
                  <Text style={styles.mediaButtonText}>Import from Gallery</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.mediaButton}
                  onPress={handlePasteLink}
                  activeOpacity={0.8}
                >
                  <Link size={18} color={colors.primary} />
                  <Text style={styles.mediaButtonText}>Paste link</Text>
                </TouchableOpacity>

                {showPasteField && (
                  <View style={styles.inlineInputRow}>
                    <TextInput
                      style={styles.inlineInput}
                      placeholder="https://..."
                      placeholderTextColor={colors.textMuted}
                      value={pasteInput}
                      onChangeText={setPasteInput}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                    />
                    <TouchableOpacity style={styles.inlineSubmitButton} onPress={handlePasteSubmit}>
                      <Text style={styles.inlineSubmitText}>Go</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <View style={styles.socialInputRow}>
                  <View style={styles.socialInputContainer}>
                    <Instagram size={16} color={colors.textMuted} />
                    <TextInput
                      style={styles.socialInput}
                      placeholder="Instagram/TikTok link or username"
                      placeholderTextColor={colors.textMuted}
                      value={socialInput}
                      onChangeText={setSocialInput}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                  <TouchableOpacity
                    style={[styles.socialContinueButton, !socialInput.trim() && styles.socialContinueDisabled]}
                    onPress={handleSocialContinue}
                    activeOpacity={socialInput.trim() ? 0.8 : 1}
                  >
                    <Text style={[styles.socialContinueText, !socialInput.trim() && styles.socialContinueTextDisabled]}>
                      Continue
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {mediaError ? (
              <View style={styles.mediaErrorRow}>
                <AlertCircle size={13} color={colors.error} />
                <Text style={styles.mediaErrorText}>{mediaError}</Text>
              </View>
            ) : null}

            {selectedMedia && (
              <View style={styles.extraNotesContainer}>
                <View style={styles.extraNotesLabelRow}>
                  <FileText size={14} color={colors.textSecondary} />
                  <Text style={styles.intentLabel}>Anything else for this trip?</Text>
                </View>
                <TextInput
                  style={styles.extraNotesInput}
                  placeholder="Trip idea, location name, must-haves, budget, vibe, dietary needs…"
                  placeholderTextColor={colors.textMuted}
                  value={extraNotes}
                  onChangeText={handleExtraNotesChange}
                  onBlur={handleExtraNotesBlur}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
            )}
          </View>

          {/* TRAVEL INTENT */}
          {showTravelIntent && selectedMedia && (
            <View style={styles.intentSection}>
              <View style={styles.intentHeaderRow}>
                <View style={styles.intentHeaderLeft}>
                  <Zap size={16} color={colors.primary} />
                  <Text style={styles.intentSectionTitle}>Quick Setup</Text>
                </View>
              </View>

              {destinationSource !== 'none' && destinationSource !== 'detecting' && tripIntentDraft.destination.trim() ? (
                <View style={styles.aiInterpretationCard}>
                  <View style={styles.aiCardHeader}>
                    <Sparkles size={14} color={colors.primary} />
                    <Text style={styles.aiCardTitle}>AI Interpretation</Text>
                    <View style={[styles.confidenceBadge, {
                      backgroundColor: destinationSource === 'media' || destinationSource === 'notes'
                        ? (isDarkMode ? '#064E3B' : '#D1FAE5')
                        : (isDarkMode ? '#78350F' : '#FEF3C7'),
                    }]}>
                      <Text style={[styles.confidenceText, {
                        color: destinationSource === 'media' || destinationSource === 'notes' ? '#059669' : '#D97706',
                      }]}>
                        {destinationSource === 'media' || destinationSource === 'notes' ? 'High confidence' : 'Manual entry'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.aiDetectedRow}>
                    <MapPin size={14} color={colors.primary} />
                    <Text style={styles.aiDetectedDestination}>{tripIntentDraft.destination}</Text>
                  </View>
                  <View style={styles.aiSuggestionsRow}>
                    <View style={styles.aiSuggestionItem}>
                      <Calendar size={12} color={colors.textTertiary} />
                      <Text style={styles.aiSuggestionText}>{Math.max(3, Math.round(tripIntentDraft.budget / 300))}–{Math.max(5, Math.round(tripIntentDraft.budget / 200))} days</Text>
                    </View>
                    <View style={styles.aiSuggestionItem}>
                      <DollarSign size={12} color={colors.textTertiary} />
                      <Text style={styles.aiSuggestionText}>${Math.round(tripIntentDraft.budget * 0.8).toLocaleString()}–${Math.round(tripIntentDraft.budget * 1.2).toLocaleString()}</Text>
                    </View>
                    <View style={styles.aiSuggestionItem}>
                      <Users size={12} color={colors.textTertiary} />
                      <Text style={styles.aiSuggestionText}>{tripIntentDraft.travelers} traveler{tripIntentDraft.travelers > 1 ? 's' : ''}</Text>
                    </View>
                  </View>
                </View>
              ) : null}

              <View style={styles.intentField}>
                <View style={styles.destinationLabelRow}>
                  <Text style={styles.intentLabel}>Destination *</Text>
                  {selectedMedia && destinationSource !== 'detecting' && (
                    <TouchableOpacity
                      style={styles.redetectButton}
                      onPress={handleRedetect}
                      activeOpacity={0.7}
                    >
                      <RefreshCw size={12} color={colors.primary} />
                      <Text style={styles.redetectText}>Re-detect</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View style={styles.intentInputContainer}>
                  <MapPin size={16} color={destinationSource === 'detecting' ? colors.primary : colors.textMuted} />
                  <TextInput
                    style={styles.intentInput}
                    placeholder={destinationSource === 'detecting' ? 'Detecting location…' : destinationSource === 'failed' ? "Couldn't detect — enter manually" : 'Where to?'}
                    placeholderTextColor={destinationSource === 'detecting' ? colors.primary : colors.textMuted}
                    value={tripIntentDraft.destination}
                    onChangeText={(val) => {
                      setUseDefaults(false);
                      setUserEditedDestination(true);
                      setDestinationSource('manual');
                      setTripIntentDraft(prev => ({ ...prev, destination: val }));
                    }}
                  />
                </View>
                {destinationSource === 'media' && (
                  <Text style={styles.destinationHelperText}>Detected from media</Text>
                )}
                {destinationSource === 'notes' && (
                  <Text style={styles.destinationHelperText}>Detected using your notes</Text>
                )}
                {destinationSource === 'detecting' && (
                  <Text style={[styles.destinationHelperText, { color: colors.primary }]}>Analyzing image/video…</Text>
                )}
              </View>

              <View style={styles.intentDateRow}>
                <View style={styles.intentDateField}>
                  <Text style={styles.intentLabel}>Start date</Text>
                  <View style={styles.intentInputContainer}>
                    <Calendar size={14} color={colors.textMuted} />
                    <TextInput
                      style={styles.intentInput}
                      placeholder="e.g. Jul 15"
                      placeholderTextColor={colors.textMuted}
                      value={tripIntentDraft.startDate}
                      onChangeText={(val) => {
                        setUseDefaults(false);
                        setTripIntentDraft(prev => ({ ...prev, startDate: val }));
                      }}
                    />
                  </View>
                </View>
                <View style={styles.intentDateField}>
                  <Text style={styles.intentLabel}>End date</Text>
                  <View style={styles.intentInputContainer}>
                    <Calendar size={14} color={colors.textMuted} />
                    <TextInput
                      style={styles.intentInput}
                      placeholder="e.g. Jul 22"
                      placeholderTextColor={colors.textMuted}
                      value={tripIntentDraft.endDate}
                      onChangeText={(val) => {
                        setUseDefaults(false);
                        setTripIntentDraft(prev => ({ ...prev, endDate: val }));
                      }}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.intentField}>
                <Text style={styles.intentLabel}>Travelers</Text>
                <View style={styles.travelersStepperRow}>
                  <TouchableOpacity
                    style={styles.stepperButton}
                    onPress={() => {
                      setUseDefaults(false);
                      setTripIntentDraft(prev => ({ ...prev, travelers: Math.max(1, prev.travelers - 1) }));
                    }}
                  >
                    <Minus size={16} color={colors.text} />
                  </TouchableOpacity>
                  <Text style={styles.stepperValue}>{tripIntentDraft.travelers}</Text>
                  <TouchableOpacity
                    style={styles.stepperButton}
                    onPress={() => {
                      setUseDefaults(false);
                      setTripIntentDraft(prev => ({ ...prev, travelers: prev.travelers + 1 }));
                    }}
                  >
                    <Plus size={16} color={colors.text} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.intentField}>
                <Text style={styles.intentLabel}>Budget</Text>
                <View style={styles.intentInputContainer}>
                  <DollarSign size={16} color={colors.textMuted} />
                  <TextInput
                    style={styles.intentInput}
                    placeholder="1500"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="numeric"
                    value={String(tripIntentDraft.budget)}
                    onChangeText={(val) => {
                      setUseDefaults(false);
                      const num = parseInt(val, 10);
                      setTripIntentDraft(prev => ({ ...prev, budget: isNaN(num) ? 0 : num }));
                    }}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[
                  styles.generateButton,
                  !tripIntentDraft.destination.trim() && styles.generateButtonDisabled,
                ]}
                onPress={handleGenerateTrip}
                activeOpacity={tripIntentDraft.destination.trim() ? 0.8 : 1}
              >
                <Sparkles size={18} color="#fff" />
                <Text style={styles.generateButtonText}>Generate Trip</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* YOUR TRIPS */}
          <View style={styles.yourTripsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Trips</Text>
            </View>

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
              <View style={styles.tripListHeader}>
                <Text style={styles.tripListTitle}>
                  {activeTab === 'all' ? 'All Trips' : `${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Trips`}
                </Text>
                <Text style={styles.tripCount}>{filteredTrips.length} trips</Text>
              </View>

              {filteredTrips.length === 0 ? (
                <View style={styles.emptyContainer}>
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
                </View>
              ) : (
                filteredTrips.map((trip) => renderTripCard(trip))
              )}
            </View>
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
      </KeyboardAvoidingView>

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
  createSection: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  createSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  createSectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
  },
  createSectionSubtitle: {
    fontSize: 13,
    color: colors.textTertiary,
    marginBottom: 16,
    lineHeight: 18,
  },
  mediaButtons: {
    gap: 10,
  },
  mediaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  mediaButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.text,
  },
  inlineInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  inlineInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inlineSubmitButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inlineSubmitText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#fff',
  },
  socialInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  socialInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  socialInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.text,
  },
  socialContinueButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  socialContinueDisabled: {
    backgroundColor: colors.backgroundSecondary,
  },
  socialContinueText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#fff',
  },
  socialContinueTextDisabled: {
    color: colors.textMuted,
  },
  mediaPreview: {
    marginTop: 4,
  },
  mediaPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  mediaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  mediaBadgeText: {
    fontSize: 13,
    color: colors.text,
    flex: 1,
  },
  mediaClearButton: {
    padding: 4,
  },
  mediaErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  mediaErrorText: {
    fontSize: 12,
    color: colors.error,
  },
  intentSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    marginBottom: 8,
  },
  intentHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  intentHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  intentSectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
  },
  intentToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  intentToggle: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  intentToggleActive: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  intentToggleText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.textSecondary,
  },
  intentToggleTextActive: {
    color: colors.textInverse,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  resetButtonText: {
    fontSize: 13,
    color: colors.textTertiary,
    fontWeight: '500' as const,
  },
  extraNotesContainer: {
    marginTop: 14,
  },
  extraNotesLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  extraNotesInput: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 80,
  },
  destinationLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  redetectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  redetectText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: colors.primary,
  },
  destinationHelperText: {
    fontSize: 11,
    color: colors.textTertiary,
    marginTop: 4,
    marginLeft: 2,
  },
  intentField: {
    marginBottom: 14,
  },
  intentLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.textSecondary,
    marginBottom: 0,
  },
  intentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  intentInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.text,
  },
  intentDateRow: {
    flexDirection: 'row',
    gap: 10,
  },
  intentDateField: {
    flex: 1,
    marginBottom: 14,
  },
  travelersStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignSelf: 'flex-start',
  },
  stepperButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperValue: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: colors.text,
    minWidth: 24,
    textAlign: 'center',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.textSecondary,
  },
  chipTextSelected: {
    color: colors.textInverse,
  },
  paceRow: {
    flexDirection: 'row',
    gap: 8,
  },
  paceChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  paceChipSelected: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  paceChipText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.textSecondary,
  },
  paceChipTextSelected: {
    color: colors.textInverse,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 8,
  },
  generateButtonDisabled: {
    opacity: 0.5,
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
  },
  yourTripsSection: {
    paddingTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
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
  tripListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tripListTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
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
    flexShrink: 1,
  },
  budgetSpacer: {
    flex: 1,
    minWidth: 12,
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
    paddingHorizontal: 24,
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
    paddingHorizontal: 24,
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
  heroSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  heroGradient: {
    borderRadius: 20,
    overflow: 'hidden' as const,
  },
  heroContent: {
    padding: 24,
    gap: 10,
  },
  heroIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: colors.text,
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  heroSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  aiInterpretationCard: {
    backgroundColor: isDarkMode ? colors.surfaceSecondary : '#F0F4FF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#D4DFFA',
  },
  aiCardHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
    marginBottom: 12,
  },
  aiCardTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.text,
    flex: 1,
  },
  confidenceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  confidenceText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  aiDetectedRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
    marginBottom: 10,
  },
  aiDetectedDestination: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: colors.text,
  },
  aiSuggestionsRow: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 12,
  },
  aiSuggestionItem: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 4,
  },
  aiSuggestionText: {
    fontSize: 12,
    color: colors.textTertiary,
    fontWeight: '500' as const,
  },
  emptyContainer: {
    alignItems: 'center' as const,
    paddingVertical: 20,
  },
  emptyCreateButton: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginTop: 8,
  },
  emptyCreateText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#fff',
  },
});
