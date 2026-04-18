import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MapPin, Calendar, DollarSign, Zap, ChevronRight, ArrowLeft, Plane, Users, Clock, Route, Moon, Plus, X as CloseIcon } from 'lucide-react-native';
import type { Destination } from '@/types/supabase';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { supabase } from '@/lib/supabase';
import CalendarPicker from '@/components/CalendarPicker';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AIRPORT_KEY = 'tripfind_departure_airport';

type Vibe = 'adventure' | 'relaxation' | 'culture' | 'nightlife' | 'food' | 'nature' | 'romance' | 'family';
type Pace = 'chill' | 'balanced' | 'packed';
type FlightPreference = 'direct_only' | 'any' | 'avoid';

const FLIGHT_PREFERENCES: { id: FlightPreference; label: string; desc: string }[] = [
  { id: 'direct_only', label: 'Direct only', desc: 'Non-stop flights' },
  { id: 'any', label: 'Any', desc: 'Include connections' },
  { id: 'avoid', label: 'Avoid flying', desc: 'Prefer train / bus' },
];

const MAX_TRAVEL_HOURS_PRESETS = [4, 8, 12, 24];

const VIBE_OPTIONS: { id: Vibe; label: string; emoji: string }[] = [
  { id: 'adventure', label: 'Adventure', emoji: '🏔️' },
  { id: 'relaxation', label: 'Relaxation', emoji: '🏖️' },
  { id: 'culture', label: 'Culture', emoji: '🏛️' },
  { id: 'nightlife', label: 'Nightlife', emoji: '🎉' },
  { id: 'food', label: 'Food', emoji: '🍜' },
  { id: 'nature', label: 'Nature', emoji: '🌿' },
  { id: 'romance', label: 'Romance', emoji: '💕' },
  { id: 'family', label: 'Family', emoji: '👨‍👩‍👧' },
];

const PACE_OPTIONS: { id: Pace; label: string; desc: string }[] = [
  { id: 'chill', label: 'Chill', desc: 'Relaxed days, no rush' },
  { id: 'balanced', label: 'Balanced', desc: 'Mix of activities & rest' },
  { id: 'packed', label: 'Packed', desc: 'See everything possible' },
];

const BUDGET_OPTIONS = [
  { label: '€500', value: 500 },
  { label: '€1,000', value: 1000 },
  { label: '€1,500', value: 1500 },
  { label: '€2,500', value: 2500 },
  { label: '€4,000', value: 4000 },
  { label: '€6,000+', value: 6000 },
];

export default function TripFiltersScreen() {
  const router = useRouter();
  const { colors, isDarkMode } = useAppSettings();
  const { user } = useAuth();
  const { preferences } = useUserPreferences();
  const { canGenerate, generationsRemaining, generationLimit, incrementGenerations } = useSubscription();

  const {
    destinationName, destinationCountry, mediaId, source,
    startDate: startDateParam, endDate: endDateParam,
    vibe: vibeParam, pace: paceParam, budget: budgetParam,
    activitiesEnabled: activitiesEnabledParam, departureAirport: departureAirportParam,
  } = useLocalSearchParams<{
    destinationName: string;
    destinationCountry: string;
    mediaId: string;
    source: string;
    startDate: string;
    endDate: string;
    vibe: string;
    pace: string;
    budget: string;
    activitiesEnabled: string;
    departureAirport: string;
  }>();

  const parseParamDate = (s?: string): Date | null => {
    if (!s) return null;
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  };

  const [startDate, setStartDate] = useState<Date | null>(() => parseParamDate(startDateParam));
  const [endDate, setEndDate] = useState<Date | null>(() => parseParamDate(endDateParam));
  const [calendarMode, setCalendarMode] = useState<'start' | 'end' | null>(null);
  const [budget, setBudget] = useState<number>(() => budgetParam ? parseInt(budgetParam, 10) : 1500);
  const [vibe, setVibe] = useState<Vibe>(() => (vibeParam as Vibe) || 'relaxation');
  const [pace, setPace] = useState<Pace>(() => (paceParam as Pace) || 'balanced');
  const [activitiesEnabled, setActivitiesEnabled] = useState(() => activitiesEnabledParam !== 'false');
  const prefInitialized = useRef(false);
  const [departureAirport, setDepartureAirport] = useState(departureAirportParam ?? '');
  const [userOriginLat, setUserOriginLat] = useState<number | null>(null);
  const [userOriginLng, setUserOriginLng] = useState<number | null>(null);
  const [userOriginName, setUserOriginName] = useState<string | null>(null);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passengerCount, setPassengerCount] = useState(1);
  const [additionalContext, setAdditionalContext] = useState('');
  const [customBudgetInput, setCustomBudgetInput] = useState('');
  const [showLimitModal, setShowLimitModal] = useState(false);
  // Phase A: richer intent inputs
  const [maxTravelHours, setMaxTravelHours] = useState<number | null>(null);
  const [flightPreference, setFlightPreference] = useState<FlightPreference>('any');
  const [avoidEarlyFlights, setAvoidEarlyFlights] = useState(false);
  const [isMultiCity, setIsMultiCity] = useState(false);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [newCityInput, setNewCityInput] = useState('');
  const [newNightsInput, setNewNightsInput] = useState('3');

  // Load saved airport or auto-detect on mount (skip if pre-filled via param)
  useEffect(() => {
    const init = async () => {
      if (departureAirportParam) return;
      const saved = await AsyncStorage.getItem(AIRPORT_KEY);
      if (saved) { setDepartureAirport(saved); return; }
      // Auto-detect from device location
      setIsDetectingLocation(true);
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
        // Store precise coordinates for door-to-door route planning
        setUserOriginLat(loc.coords.latitude);
        setUserOriginLng(loc.coords.longitude);
        const [geo] = await Location.reverseGeocodeAsync({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
        const city = geo?.city || geo?.region || '';
        const country = geo?.country || '';
        const locationName = [city, country].filter(Boolean).join(', ');
        if (locationName) setUserOriginName(locationName);
        if (city) setDepartureAirport(city);
      } catch {
        // silently fail — user can type manually
      } finally {
        setIsDetectingLocation(false);
      }
    };
    void init();
  }, []);

  // Sync vibe/budget/pace from onboarding preferences (runs once when prefs are loaded)
  useEffect(() => {
    if (prefInitialized.current) return;
    const hasPrefs = preferences.travelStyles.length > 0 || preferences.budgetTier !== 'moderate';
    if (!hasPrefs) return;
    prefInitialized.current = true;

    // Map first matching travel style to vibe
    const styleToVibe: Record<string, Vibe> = {
      adventure: 'adventure',
      relaxation: 'relaxation',
      culture: 'culture',
      nightlife: 'nightlife',
      foodie: 'food',
      food: 'food',
      nature: 'nature',
      romance: 'romance',
      family: 'family',
    };
    const matchedVibe = preferences.travelStyles
      .map((s) => styleToVibe[s])
      .find((v) => v !== undefined);
    if (matchedVibe) setVibe(matchedVibe);

    // Map budget tier to nearest budget option
    const tierToBudget: Record<string, number> = {
      budget: 500,
      moderate: 1500,
      premium: 2500,
      luxury: 4000,
    };
    if (preferences.budgetTier && tierToBudget[preferences.budgetTier]) {
      setBudget(tierToBudget[preferences.budgetTier]);
    }

    // Derive pace from primary travel style
    if (matchedVibe === 'relaxation') setPace('chill');
    else if (matchedVibe === 'adventure') setPace('packed');
    // otherwise keep 'balanced'
  }, [preferences]);

  const today = new Date();

  const applyDatePreset = useCallback((days: number) => {
    const start = new Date();
    start.setDate(start.getDate() + 1);
    const end = new Date(start);
    end.setDate(end.getDate() + days - 1);
    setStartDate(start);
    setEndDate(end);
  }, []);

  const DATE_PRESETS = [
    { label: '3 Days', days: 3 },
    { label: '5 Days', days: 5 },
    { label: '1 Week', days: 7 },
    { label: '2 Weeks', days: 14 },
  ];

  const formatDate = (d: Date | null) =>
    d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Select';

  const toISODate = (d: Date) => d.toISOString().split('T')[0];

  const handleConfirm = useCallback(async () => {
    if (!user) {
      Alert.alert('Not signed in', 'Please sign in to continue.');
      return;
    }
    if (!destinationName?.trim()) {
      Alert.alert('Missing destination', 'Please go back and select a destination.');
      return;
    }
    if (!canGenerate) {
      setShowLimitModal(true);
      return;
    }

    setIsSubmitting(true);
    try {
      // Save departure airport for next time
      if (departureAirport.trim()) {
        await AsyncStorage.setItem(AIRPORT_KEY, departureAirport.trim());
      }

      const { data: tripRequest, error } = await supabase
        .from('trip_requests')
        .insert({
          user_id: user.id,
          destination_name: destinationName.trim(),
          destination_country: destinationCountry?.trim() ?? '',
          filter_start_date: startDate ? toISODate(startDate) : null,
          filter_end_date: endDate ? toISODate(endDate) : null,
          filter_budget_eur: budget,
          filter_vibe: vibe,
          filter_pace: pace,
          activities_enabled: activitiesEnabled,
          departure_airport: departureAirport.trim() || null,
          created_from: (source as 'image' | 'tiktok') ?? 'image',
          status: 'pending_inventory',
          passenger_count: passengerCount,
          additional_context: additionalContext.trim() || null,
          // Phase A: richer intent inputs
          filter_max_travel_hours: maxTravelHours,
          filter_flight_preference: flightPreference,
          filter_avoid_early_flights: avoidEarlyFlights,
          is_multi_city: isMultiCity,
          destinations: isMultiCity && destinations.length > 0 ? destinations : null,
          // User origin (GPS) for door-to-door route planning
          user_origin_lat: userOriginLat,
          user_origin_lng: userOriginLng,
          user_origin_name: userOriginName,
          // User profile preferences for personalized itinerary generation
          profile_travel_styles: preferences.travelStyles.length > 0 ? preferences.travelStyles : null,
          profile_travel_group: preferences.tripType ?? null,
          profile_budget_per_person: preferences.budget ?? null,
          profile_usual_trip_duration: preferences.duration ? parseInt(preferences.duration, 10) : null,
          profile_activities: (preferences.activities?.length ?? 0) > 0 ? preferences.activities : null,
          profile_accommodations: (preferences.accommodations?.length ?? 0) > 0 ? preferences.accommodations : null,
          profile_travel_style: preferences.travelStyle || null,
          profile_travel_bio: preferences.travelBio || null,
        })
        .select()
        .single();

      if (error) throw error;

      // Trigger Edge Function via direct fetch (fire-and-forget)
      fetch('https://tbxbmdlndvemiswbhygk.supabase.co/functions/v1/process-trip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRieGJtZGxuZHZlbWlzd2JoeWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ4NzMsImV4cCI6MjA4ODM5MDg3M30.lwTd9A5xaMeKi7ASNL3XkcXHudF-BqE2Vfu-BLaejGo',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRieGJtZGxuZHZlbWlzd2JoeWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ4NzMsImV4cCI6MjA4ODM5MDg3M30.lwTd9A5xaMeKi7ASNL3XkcXHudF-BqE2Vfu-BLaejGo',
        },
        body: JSON.stringify({ tripRequestId: tripRequest.id }),
      }).then(r => r.json()).then(d => console.log('[process-trip] response:', d)).catch(e => console.warn('[process-trip] fetch failed:', e));

      // Track generation usage
      await incrementGenerations();

      router.push({
        pathname: '/(tabs)/(trips)/generating',
        params: { tripRequestId: tripRequest.id },
      });
    } catch (err: unknown) {
      console.error('[TripFilters] Insert error:', err);
      Alert.alert('Error', 'Could not create your trip request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [user, destinationName, destinationCountry, startDate, endDate, budget, vibe, pace, activitiesEnabled, departureAirport, userOriginLat, userOriginLng, userOriginName, source, preferences, router, canGenerate, generationLimit, incrementGenerations, passengerCount, additionalContext, maxTravelHours, flightPreference, avoidEarlyFlights, isMultiCity, destinations]);

  const nextResetDate = (() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1, 1);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  })();

  const cardBg = isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.88)';
  const cardBorder = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(107,78,255,0.1)';

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isDarkMode
          ? ['#0E0B14', '#12101C', '#170F26']
          : ['#EBE3FF', '#E2D8FC', '#F0EAFF']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.topTitle, { color: colors.text }]}>Trip Details</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Destination pill */}
          <View style={[styles.destinationPill, { backgroundColor: isDarkMode ? 'rgba(107,78,255,0.18)' : '#F3F0FF' }]}>
            <MapPin size={16} color="#6B4EFF" />
            <Text style={[styles.destinationText, { color: isDarkMode ? '#C4B5FD' : '#6B4EFF' }]}>
              {destinationName}{destinationCountry ? `, ${destinationCountry}` : ''}
            </Text>
          </View>

          {/* Passengers */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.cardHeader}>
              <Users size={18} color="#6B4EFF" />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Passengers</Text>
            </View>
            <View style={styles.stepperRow}>
              <TouchableOpacity
                style={[styles.stepperBtn, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF' }]}
                onPress={() => setPassengerCount(Math.max(1, passengerCount - 1))}
              >
                <Text style={[styles.stepperBtnText, { color: colors.text }]}>−</Text>
              </TouchableOpacity>
              <Text style={[styles.stepperValue, { color: colors.text }]}>{passengerCount}</Text>
              <TouchableOpacity
                style={[styles.stepperBtn, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF' }]}
                onPress={() => setPassengerCount(Math.min(10, passengerCount + 1))}
              >
                <Text style={[styles.stepperBtnText, { color: colors.text }]}>+</Text>
              </TouchableOpacity>
              <Text style={[styles.stepperLabel, { color: colors.textMuted }]}>
                {passengerCount === 1 ? 'person' : 'people'}
              </Text>
            </View>
          </View>

          {/* Dates */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.cardHeader}>
              <Calendar size={18} color="#6B4EFF" />
              <Text style={[styles.cardTitle, { color: colors.text }]}>When are you going?</Text>
            </View>
            <View style={styles.chipRow}>
              {DATE_PRESETS.map((p) => (
                <TouchableOpacity
                  key={p.label}
                  style={[styles.chip, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF', borderColor: 'transparent' }]}
                  onPress={() => applyDatePreset(p.days)}
                >
                  <Text style={[styles.chipText, { color: isDarkMode ? 'rgba(255,255,255,0.7)' : '#5B47B0' }]}>{p.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.dateRow}>
              <TouchableOpacity
                style={[styles.datePill, {
                  backgroundColor: startDate ? '#6B4EFF' : (isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF'),
                }]}
                onPress={() => setCalendarMode('start')}
              >
                <Text style={[styles.datePillLabel, { color: isDarkMode ? 'rgba(255,255,255,0.5)' : '#8C829E' }]}>
                  Depart
                </Text>
                <Text style={[styles.datePillText, { color: startDate ? '#fff' : (isDarkMode ? 'rgba(255,255,255,0.6)' : '#5B47B0') }]}>
                  {formatDate(startDate)}
                </Text>
              </TouchableOpacity>
              <Text style={[styles.dateSep, { color: colors.textMuted }]}>→</Text>
              <TouchableOpacity
                style={[styles.datePill, {
                  backgroundColor: endDate ? '#6B4EFF' : (isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF'),
                }]}
                onPress={() => setCalendarMode('end')}
              >
                <Text style={[styles.datePillLabel, { color: isDarkMode ? 'rgba(255,255,255,0.5)' : '#8C829E' }]}>
                  Return
                </Text>
                <Text style={[styles.datePillText, { color: endDate ? '#fff' : (isDarkMode ? 'rgba(255,255,255,0.6)' : '#5B47B0') }]}>
                  {formatDate(endDate)}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Departure airport */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.cardHeader}>
              <Plane size={18} color="#6B4EFF" />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Flying from</Text>
              {isDetectingLocation && <ActivityIndicator size="small" color="#6B4EFF" style={{ marginLeft: 8 }} />}
            </View>
            <TextInput
              style={[styles.airportInput, {
                backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF',
                color: colors.text,
                borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(107,78,255,0.2)',
              }]}
              placeholder="City or airport (e.g. Vienna, VIE)"
              placeholderTextColor={colors.textMuted}
              value={departureAirport}
              onChangeText={setDepartureAirport}
              autoCapitalize="words"
              autoCorrect={false}
            />
          </View>

          {/* Flight preference */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.cardHeader}>
              <Route size={18} color="#6B4EFF" />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Flight preference</Text>
            </View>
            <View style={styles.chipRow}>
              {FLIGHT_PREFERENCES.map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: flightPreference === opt.id ? '#6B4EFF' : (isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF'),
                      borderColor: flightPreference === opt.id ? '#6B4EFF' : 'transparent',
                    },
                  ]}
                  onPress={() => setFlightPreference(opt.id)}
                >
                  <Text style={[styles.chipText, { color: flightPreference === opt.id ? '#fff' : (isDarkMode ? 'rgba(255,255,255,0.7)' : '#5B47B0') }]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={[styles.helpText, { color: colors.textMuted }]}>
              {FLIGHT_PREFERENCES.find((o) => o.id === flightPreference)?.desc}
            </Text>
          </View>

          {/* Max travel hours */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.cardHeader}>
              <Clock size={18} color="#6B4EFF" />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Max travel time door-to-door</Text>
            </View>
            <View style={styles.chipRow}>
              <TouchableOpacity
                style={[
                  styles.chip,
                  {
                    backgroundColor: maxTravelHours === null ? '#6B4EFF' : (isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF'),
                    borderColor: maxTravelHours === null ? '#6B4EFF' : 'transparent',
                  },
                ]}
                onPress={() => setMaxTravelHours(null)}
              >
                <Text style={[styles.chipText, { color: maxTravelHours === null ? '#fff' : (isDarkMode ? 'rgba(255,255,255,0.7)' : '#5B47B0') }]}>
                  No limit
                </Text>
              </TouchableOpacity>
              {MAX_TRAVEL_HOURS_PRESETS.map((h) => (
                <TouchableOpacity
                  key={h}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: maxTravelHours === h ? '#6B4EFF' : (isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF'),
                      borderColor: maxTravelHours === h ? '#6B4EFF' : 'transparent',
                    },
                  ]}
                  onPress={() => setMaxTravelHours(h)}
                >
                  <Text style={[styles.chipText, { color: maxTravelHours === h ? '#fff' : (isDarkMode ? 'rgba(255,255,255,0.7)' : '#5B47B0') }]}>
                    ≤ {h}h
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Avoid early flights */}
          <TouchableOpacity
            style={[styles.toggleRow, { backgroundColor: cardBg, borderColor: cardBorder }]}
            onPress={() => setAvoidEarlyFlights(!avoidEarlyFlights)}
            activeOpacity={0.75}
          >
            <View style={styles.toggleLeft}>
              <Moon size={18} color="#6B4EFF" />
              <View>
                <Text style={[styles.toggleLabel, { color: colors.text }]}>Avoid early-morning flights</Text>
                <Text style={[styles.toggleDesc, { color: isDarkMode ? 'rgba(255,255,255,0.45)' : '#8C829E' }]}>
                  No departures before 07:00
                </Text>
              </View>
            </View>
            <View style={[styles.toggle, { backgroundColor: avoidEarlyFlights ? '#6B4EFF' : (isDarkMode ? 'rgba(255,255,255,0.15)' : '#D4D0E8') }]}>
              <View style={[styles.toggleThumb, { transform: [{ translateX: avoidEarlyFlights ? 20 : 2 }] }]} />
            </View>
          </TouchableOpacity>

          {/* Multi-city */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <TouchableOpacity
              style={styles.multiCityHeader}
              onPress={() => setIsMultiCity(!isMultiCity)}
              activeOpacity={0.75}
            >
              <View style={styles.toggleLeft}>
                <MapPin size={18} color="#6B4EFF" />
                <View>
                  <Text style={[styles.toggleLabel, { color: colors.text }]}>Multi-city trip</Text>
                  <Text style={[styles.toggleDesc, { color: isDarkMode ? 'rgba(255,255,255,0.45)' : '#8C829E' }]}>
                    Visit multiple cities on one trip
                  </Text>
                </View>
              </View>
              <View style={[styles.toggle, { backgroundColor: isMultiCity ? '#6B4EFF' : (isDarkMode ? 'rgba(255,255,255,0.15)' : '#D4D0E8') }]}>
                <View style={[styles.toggleThumb, { transform: [{ translateX: isMultiCity ? 20 : 2 }] }]} />
              </View>
            </TouchableOpacity>

            {isMultiCity && (
              <>
                {destinations.length > 0 && (
                  <View style={styles.destinationsList}>
                    {destinations.map((d, idx) => (
                      <View
                        key={`${d.city}-${idx}`}
                        style={[styles.destRow, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.06)' : '#F5F3FF' }]}
                      >
                        <Text style={[styles.destCity, { color: colors.text }]}>{d.city}</Text>
                        <Text style={[styles.destNights, { color: colors.textMuted }]}>{d.nights} night{d.nights !== 1 ? 's' : ''}</Text>
                        <TouchableOpacity
                          onPress={() => setDestinations(destinations.filter((_, i) => i !== idx))}
                          style={styles.destRemove}
                        >
                          <CloseIcon size={16} color={colors.textMuted} />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
                <View style={styles.addDestRow}>
                  <TextInput
                    style={[styles.addDestCity, {
                      backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF',
                      color: colors.text,
                      borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(107,78,255,0.2)',
                    }]}
                    placeholder="Add city"
                    placeholderTextColor={colors.textMuted}
                    value={newCityInput}
                    onChangeText={setNewCityInput}
                  />
                  <TextInput
                    style={[styles.addDestNights, {
                      backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF',
                      color: colors.text,
                      borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(107,78,255,0.2)',
                    }]}
                    placeholder="3"
                    placeholderTextColor={colors.textMuted}
                    value={newNightsInput}
                    onChangeText={setNewNightsInput}
                    keyboardType="numeric"
                  />
                  <TouchableOpacity
                    style={styles.addDestBtn}
                    onPress={() => {
                      const city = newCityInput.trim();
                      const nights = parseInt(newNightsInput, 10);
                      if (!city || isNaN(nights) || nights < 1) return;
                      setDestinations([...destinations, { city, nights }]);
                      setNewCityInput('');
                      setNewNightsInput('3');
                    }}
                  >
                    <Plus size={18} color="#fff" />
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>

          {/* Budget */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.cardHeader}>
              <DollarSign size={18} color="#6B4EFF" />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Total budget (EUR)</Text>
            </View>
            <View style={styles.chipRow}>
              {BUDGET_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: budget === opt.value ? '#6B4EFF' : (isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF'),
                      borderColor: budget === opt.value ? '#6B4EFF' : 'transparent',
                    },
                  ]}
                  onPress={() => { setBudget(opt.value); setCustomBudgetInput(''); }}
                >
                  <Text style={[styles.chipText, { color: budget === opt.value ? '#fff' : (isDarkMode ? 'rgba(255,255,255,0.7)' : '#5B47B0') }]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.customBudgetRow}>
              <Text style={[styles.customBudgetLabel, { color: colors.textMuted }]}>or enter amount  €</Text>
              <TextInput
                style={[styles.customBudgetInput, {
                  backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF',
                  color: colors.text,
                  borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(107,78,255,0.2)',
                }]}
                placeholder="e.g. 3200"
                placeholderTextColor={colors.textMuted}
                value={customBudgetInput}
                onChangeText={(v) => {
                  setCustomBudgetInput(v);
                  const n = parseInt(v, 10);
                  if (!isNaN(n) && n > 0) setBudget(n);
                }}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Vibe */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.cardHeader}>
              <Zap size={18} color="#6B4EFF" />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Trip vibe</Text>
            </View>
            <View style={styles.chipRow}>
              {VIBE_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: vibe === opt.id ? '#6B4EFF' : (isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF'),
                      borderColor: vibe === opt.id ? '#6B4EFF' : 'transparent',
                    },
                  ]}
                  onPress={() => setVibe(opt.id)}
                >
                  <Text style={styles.chipEmoji}>{opt.emoji}</Text>
                  <Text style={[styles.chipText, { color: vibe === opt.id ? '#fff' : (isDarkMode ? 'rgba(255,255,255,0.7)' : '#5B47B0') }]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Pace */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>⚡</Text>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Pace</Text>
            </View>
            <View style={styles.paceRow}>
              {PACE_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    styles.paceCard,
                    {
                      backgroundColor: pace === opt.id
                        ? (isDarkMode ? 'rgba(107,78,255,0.22)' : '#EDE8FF')
                        : (isDarkMode ? 'rgba(255,255,255,0.05)' : '#F9F7FF'),
                      borderColor: pace === opt.id ? '#6B4EFF' : 'transparent',
                      flex: 1,
                    },
                  ]}
                  onPress={() => setPace(opt.id)}
                >
                  <Text style={[styles.paceLabel, { color: pace === opt.id ? '#6B4EFF' : colors.text }]}>
                    {opt.label}
                  </Text>
                  <Text style={[styles.paceDesc, { color: isDarkMode ? 'rgba(255,255,255,0.45)' : '#8C829E' }]}>
                    {opt.desc}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Additional context */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>💬</Text>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Any additional preferences?</Text>
            </View>
            <TextInput
              style={[styles.contextInput, {
                backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF',
                color: colors.text,
                borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(107,78,255,0.2)',
              }]}
              placeholder="e.g. halal food, central stay, no nightlife, scenic views..."
              placeholderTextColor={colors.textMuted}
              value={additionalContext}
              onChangeText={setAdditionalContext}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          {/* Activities toggle */}
          <TouchableOpacity
            style={[styles.toggleRow, { backgroundColor: cardBg, borderColor: cardBorder }]}
            onPress={() => setActivitiesEnabled(!activitiesEnabled)}
            activeOpacity={0.75}
          >
            <View style={styles.toggleLeft}>
              <Text style={styles.toggleEmoji}>🎯</Text>
              <View>
                <Text style={[styles.toggleLabel, { color: colors.text }]}>Include activities</Text>
                <Text style={[styles.toggleDesc, { color: isDarkMode ? 'rgba(255,255,255,0.45)' : '#8C829E' }]}>
                  Tours, experiences & things to do
                </Text>
              </View>
            </View>
            <View style={[styles.toggle, { backgroundColor: activitiesEnabled ? '#6B4EFF' : (isDarkMode ? 'rgba(255,255,255,0.15)' : '#D4D0E8') }]}>
              <View style={[styles.toggleThumb, { transform: [{ translateX: activitiesEnabled ? 20 : 2 }] }]} />
            </View>
          </TouchableOpacity>

          {/* Generation counter */}
          <Text style={[styles.generationCounter, { color: isDarkMode ? 'rgba(255,255,255,0.45)' : '#9B91AC' }]}>
            {generationsRemaining} generation{generationsRemaining !== 1 ? 's' : ''} remaining this month
          </Text>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitButton, (isSubmitting || !canGenerate) && { opacity: 0.7 }]}
            onPress={handleConfirm}
            disabled={isSubmitting}
            activeOpacity={0.85}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Text style={styles.submitText}>{canGenerate ? 'Build my trips' : 'Upgrade to generate'}</Text>
                <ChevronRight size={20} color="#fff" />
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>

      {/* Departure date picker */}
      <CalendarPicker
        visible={calendarMode === 'start'}
        title="Departure date"
        selectedDate={startDate}
        minDate={today}
        onSelect={(date) => {
          setStartDate(date);
          // Automatically open end date next
          setCalendarMode('end');
        }}
        onClose={() => setCalendarMode(null)}
        colors={colors}
        isDarkMode={isDarkMode}
      />

      {/* Return date picker */}
      <CalendarPicker
        visible={calendarMode === 'end'}
        title="Return date"
        selectedDate={endDate}
        minDate={startDate ?? today}
        onSelect={(date) => {
          setEndDate(date);
          setCalendarMode(null);
        }}
        onClose={() => setCalendarMode(null)}
        colors={colors}
        isDarkMode={isDarkMode}
      />

      {/* Generation limit modal */}
      <Modal
        visible={showLimitModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLimitModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: isDarkMode ? '#1A1530' : '#fff' }]}>
            <Text style={styles.modalEmoji}>🚀</Text>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Monthly limit reached</Text>
            <Text style={[styles.modalBody, { color: colors.textMuted }]}>
              You've used all {generationLimit} trip generation{generationLimit !== 1 ? 's' : ''} for this month.{'\n'}Resets on {nextResetDate}.
            </Text>
            <TouchableOpacity
              style={styles.modalUpgradeBtn}
              onPress={() => { setShowLimitModal(false); router.push('/subscription'); }}
            >
              <Text style={styles.modalUpgradeBtnText}>Upgrade plan</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalDismissBtn}
              onPress={() => setShowLimitModal(false)}
            >
              <Text style={[styles.modalDismissBtnText, { color: colors.textMuted }]}>Maybe later</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  topTitle: { fontSize: 17, fontWeight: '700' as const },
  scroll: { paddingHorizontal: 20, paddingBottom: 60, gap: 14 },
  destinationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  destinationText: { fontSize: 15, fontWeight: '600' as const },
  card: { borderRadius: 18, padding: 18, borderWidth: 1, gap: 14 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  airportInput: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  cardIcon: { fontSize: 18 },
  cardTitle: { fontSize: 15, fontWeight: '600' as const },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  datePill: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    gap: 2,
  },
  datePillLabel: { fontSize: 11, fontWeight: '600' as const, textTransform: 'uppercase' as const, letterSpacing: 0.4 },
  datePillText: { fontSize: 14, fontWeight: '600' as const },
  dateSep: { fontSize: 18 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  chipEmoji: { fontSize: 14 },
  chipText: { fontSize: 13, fontWeight: '600' as const },
  paceRow: { flexDirection: 'row', gap: 8 },
  paceCard: { borderRadius: 12, padding: 12, borderWidth: 1.5, gap: 2 },
  paceLabel: { fontSize: 14, fontWeight: '600' as const },
  paceDesc: { fontSize: 11 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
  },
  toggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  toggleEmoji: { fontSize: 22 },
  toggleLabel: { fontSize: 15, fontWeight: '600' as const, marginBottom: 2 },
  toggleDesc: { fontSize: 12 },
  toggle: { width: 44, height: 26, borderRadius: 13, justifyContent: 'center' },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#6B4EFF',
    borderRadius: 16,
    paddingVertical: 18,
    marginTop: 8,
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
  submitText: { fontSize: 16, fontWeight: '700' as const, color: '#fff' },
  generationCounter: { fontSize: 12, textAlign: 'center' as const, marginBottom: 4, marginTop: 8 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepperBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  stepperBtnText: { fontSize: 22, fontWeight: '600' as const, lineHeight: 28 },
  stepperValue: { fontSize: 22, fontWeight: '700' as const, minWidth: 32, textAlign: 'center' as const },
  stepperLabel: { fontSize: 14 },
  customBudgetRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  customBudgetLabel: { fontSize: 13 },
  customBudgetInput: {
    flex: 1, borderRadius: 10, borderWidth: 1,
    paddingHorizontal: 12, paddingVertical: 8, fontSize: 15,
  },
  contextInput: {
    borderRadius: 12, borderWidth: 1,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, minHeight: 80,
  },
  modalOverlay: {
    flex: 1, justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalSheet: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 32, alignItems: 'center', gap: 12,
  },
  modalEmoji: { fontSize: 40 },
  modalTitle: { fontSize: 20, fontWeight: '700' as const, textAlign: 'center' as const },
  modalBody: { fontSize: 14, textAlign: 'center' as const, lineHeight: 20 },
  modalUpgradeBtn: {
    backgroundColor: '#6B4EFF', borderRadius: 14,
    paddingHorizontal: 40, paddingVertical: 16, marginTop: 8, width: '100%', alignItems: 'center',
  },
  modalUpgradeBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' as const },
  modalDismissBtn: { paddingVertical: 10 },
  modalDismissBtnText: { fontSize: 14 },
  helpText: { fontSize: 12, marginTop: 4 },
  multiCityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  destinationsList: { gap: 8, marginTop: 4 },
  destRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  destCity: { flex: 1, fontSize: 14, fontWeight: '600' as const },
  destNights: { fontSize: 13 },
  destRemove: { padding: 4 },
  addDestRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  addDestCity: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  addDestNights: {
    width: 56,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 8,
    fontSize: 14,
    textAlign: 'center' as const,
  },
  addDestBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6B4EFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
