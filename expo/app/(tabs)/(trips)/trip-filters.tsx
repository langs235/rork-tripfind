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
} from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { Destination } from '@/types/supabase';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useUsage } from '@/hooks/useUsage';
import PaywallModal from '@/components/PaywallModal';
import { supabase } from '@/lib/supabase';
import CalendarPicker from '@/components/CalendarPicker';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AIRPORT_KEY = 'tripfind_departure_airport';

// Dark design tokens
const BG = '#07070D';
const CARD_BG = 'rgba(255,255,255,0.04)';
const CARD_BORDER = 'rgba(255,255,255,0.07)';
const TEXT = '#fff';
const TEXT_SEC = 'rgba(255,255,255,0.55)';
const TEXT_MUTED = 'rgba(255,255,255,0.25)';
const ACCENT = '#6C63FF';
const CHIP_INACTIVE_BG = 'rgba(255,255,255,0.05)';
const CHIP_INACTIVE_BORDER = 'rgba(255,255,255,0.08)';
const CHIP_INACTIVE_TEXT = 'rgba(255,255,255,0.5)';
const CHIP_ACTIVE_BG = 'rgba(108,99,255,0.2)';
const CHIP_ACTIVE_BORDER = 'rgba(108,99,255,0.4)';
const CHIP_ACTIVE_TEXT = '#a78bfa';
const INPUT_BG = 'rgba(255,255,255,0.05)';
const INPUT_BORDER = 'rgba(255,255,255,0.08)';
const TOGGLE_OFF = 'rgba(255,255,255,0.12)';

type Vibe = 'adventure' | 'relaxation' | 'culture' | 'nightlife' | 'food' | 'nature' | 'romance' | 'family';
type Pace = 'chill' | 'balanced' | 'packed';
type FlightPreference = 'direct_only' | 'any' | 'avoid';

const FLIGHT_PREFERENCES: { id: FlightPreference; label: string; desc: string }[] = [
  { id: 'direct_only', label: 'Direct only', desc: 'Non-stop flights' },
  { id: 'any', label: 'Any', desc: 'Include connections' },
  { id: 'avoid', label: 'Avoid flying', desc: 'Prefer train / bus' },
];

const MAX_TRAVEL_HOURS_PRESETS = [4, 8, 12, 24];

const VIBE_OPTIONS: { id: Vibe; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { id: 'adventure', label: 'Adventure', icon: 'trending-up-outline' },
  { id: 'relaxation', label: 'Relaxation', icon: 'sunny-outline' },
  { id: 'culture', label: 'Culture', icon: 'library-outline' },
  { id: 'nightlife', label: 'Nightlife', icon: 'musical-notes-outline' },
  { id: 'food', label: 'Food', icon: 'restaurant-outline' },
  { id: 'nature', label: 'Nature', icon: 'leaf-outline' },
  { id: 'romance', label: 'Romance', icon: 'heart-outline' },
  { id: 'family', label: 'Family', icon: 'people-outline' },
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
  const { colors, isDarkMode } = useAppSettings(); // kept for CalendarPicker
  const { user } = useAuth();
  const { preferences } = useUserPreferences();
  const { generationsRemaining, generationLimit, incrementGenerations } = useSubscription();
  const { canGenerateTrip, usage } = useUsage(user?.id);

  const {
    destinationName, destinationCountry, mediaId, source,
    startDate: startDateParam, endDate: endDateParam,
    vibe: vibeParam, pace: paceParam, budget: budgetParam,
    activitiesEnabled: activitiesEnabledParam, departureAirport: departureAirportParam,
    realityCheckId,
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
    realityCheckId: string;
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
  const [paywallVisible, setPaywallVisible] = useState(false);
  const [maxTravelHours, setMaxTravelHours] = useState<number | null>(null);
  const [flightPreference, setFlightPreference] = useState<FlightPreference>('any');
  const [avoidEarlyFlights, setAvoidEarlyFlights] = useState(false);
  const [isMultiCity, setIsMultiCity] = useState(false);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [newCityInput, setNewCityInput] = useState('');
  const [newNightsInput, setNewNightsInput] = useState('3');

  useEffect(() => {
    const init = async () => {
      if (departureAirportParam) return;
      const saved = await AsyncStorage.getItem(AIRPORT_KEY);
      if (saved) { setDepartureAirport(saved); return; }
      setIsDetectingLocation(true);
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
        setUserOriginLat(loc.coords.latitude);
        setUserOriginLng(loc.coords.longitude);
        const [geo] = await Location.reverseGeocodeAsync({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
        const city = geo?.city || geo?.region || '';
        const country = geo?.country || '';
        const locationName = [city, country].filter(Boolean).join(', ');
        if (locationName) setUserOriginName(locationName);
        if (city) setDepartureAirport(city);
      } catch {
        // silently fail
      } finally {
        setIsDetectingLocation(false);
      }
    };
    void init();
  }, []);

  useEffect(() => {
    if (prefInitialized.current) return;
    const hasPrefs = preferences.travelStyles.length > 0 || preferences.budgetTier !== 'moderate';
    if (!hasPrefs) return;
    prefInitialized.current = true;
    const styleToVibe: Record<string, Vibe> = {
      adventure: 'adventure', relaxation: 'relaxation', culture: 'culture',
      nightlife: 'nightlife', foodie: 'food', food: 'food', nature: 'nature',
      romance: 'romance', family: 'family',
    };
    const matchedVibe = preferences.travelStyles.map((s) => styleToVibe[s]).find((v) => v !== undefined);
    if (matchedVibe) setVibe(matchedVibe);
    const tierToBudget: Record<string, number> = { budget: 500, moderate: 1500, premium: 2500, luxury: 4000 };
    if (preferences.budgetTier && tierToBudget[preferences.budgetTier]) setBudget(tierToBudget[preferences.budgetTier]);
    if (matchedVibe === 'relaxation') setPace('chill');
    else if (matchedVibe === 'adventure') setPace('packed');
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
    if (!user) { Alert.alert('Not signed in', 'Please sign in to continue.'); return; }
    if (!destinationName?.trim()) { Alert.alert('Missing destination', 'Please go back and select a destination.'); return; }
    if (!canGenerateTrip) { setPaywallVisible(true); return; }

    // Existence guard: if this reality check was already planned into a completed
    // trip that still has bundles, open those instead of re-running the full
    // generation pipeline. Prevents the "tap Go → regenerate an existing trip" bug.
    if (realityCheckId?.trim()) {
      const { data: rc } = await supabase
        .from('reality_checks')
        .select('trip_request_id')
        .eq('id', realityCheckId.trim())
        .maybeSingle();
      const existingReqId = (rc?.trip_request_id as string | null) ?? null;
      if (existingReqId) {
        const { count } = await supabase
          .from('trip_bundles')
          .select('id', { count: 'exact', head: true })
          .eq('trip_request_id', existingReqId);
        if ((count ?? 0) > 0) {
          router.replace({
            pathname: '/(tabs)/(trips)/trip-results',
            params: { tripRequestId: existingReqId },
          });
          return;
        }
      }
    }

    setIsSubmitting(true);
    try {
      if (departureAirport.trim()) await AsyncStorage.setItem(AIRPORT_KEY, departureAirport.trim());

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
          filter_max_travel_hours: maxTravelHours,
          filter_flight_preference: flightPreference,
          filter_avoid_early_flights: avoidEarlyFlights,
          is_multi_city: isMultiCity,
          destinations: isMultiCity && destinations.length > 0 ? destinations : null,
          user_origin_lat: userOriginLat,
          user_origin_lng: userOriginLng,
          user_origin_name: userOriginName,
          profile_travel_styles: preferences.travelStyles.length > 0 ? preferences.travelStyles : null,
          profile_travel_group: preferences.tripType ?? null,
          profile_budget_per_person: preferences.budget ?? null,
          profile_usual_trip_duration: preferences.duration ? parseInt(preferences.duration, 10) : null,
          profile_activities: (preferences.activities?.length ?? 0) > 0 ? preferences.activities : null,
          profile_accommodations: (preferences.accommodations?.length ?? 0) > 0 ? preferences.accommodations : null,
          profile_travel_style: preferences.travelStyle || null,
          profile_travel_bio: preferences.travelBio || null,
        })
        .select().single();

      if (error) throw error;

      if (realityCheckId?.trim()) {
        // Awaited (was fire-and-forget): this link is what lets My Trips route a
        // checked trip straight to its existing bundle instead of re-generating.
        await supabase.from('reality_checks').update({ trip_request_id: tripRequest.id }).eq('id', realityCheckId.trim());
      }

      fetch('https://tbxbmdlndvemiswbhygk.supabase.co/functions/v1/process-trip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRieGJtZGxuZHZlbWlzd2JoeWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ4NzMsImV4cCI6MjA4ODM5MDg3M30.lwTd9A5xaMeKi7ASNL3XkcXHudF-BqE2Vfu-BLaejGo',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRieGJtZGxuZHZlbWlzd2JoeWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ4NzMsImV4cCI6MjA4ODM5MDg3M30.lwTd9A5xaMeKi7ASNL3XkcXHudF-BqE2Vfu-BLaejGo',
        },
        body: JSON.stringify({ tripRequestId: tripRequest.id }),
      }).then(r => r.json()).then(d => console.log('[process-trip] response:', d)).catch(e => console.warn('[process-trip] fetch failed:', e));

      await incrementGenerations();
      router.push({ pathname: '/(tabs)/(trips)/generating', params: { tripRequestId: tripRequest.id } });
    } catch (err: unknown) {
      console.error('[TripFilters] Insert error:', err);
      Alert.alert('Error', 'Could not create your trip request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [user, destinationName, destinationCountry, startDate, endDate, budget, vibe, pace, activitiesEnabled, departureAirport, userOriginLat, userOriginLng, userOriginName, source, preferences, router, canGenerateTrip, generationLimit, incrementGenerations, passengerCount, additionalContext, maxTravelHours, flightPreference, avoidEarlyFlights, isMultiCity, destinations, realityCheckId]);

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Dark header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
          <Ionicons name="arrow-back-outline" size={20} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Plan your trip</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Destination pill */}
        <View style={styles.destPill}>
          <Ionicons name="location-outline" size={14} color="#a78bfa" />
          <Text style={styles.destPillText}>
            {destinationName}{destinationCountry ? `, ${destinationCountry}` : ''}
          </Text>
        </View>

        {/* Passengers */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="people-outline" size={18} color={ACCENT} />
            <Text style={styles.cardTitle}>Passengers</Text>
          </View>
          <View style={styles.stepperRow}>
            <TouchableOpacity style={styles.stepperBtn} onPress={() => setPassengerCount(Math.max(1, passengerCount - 1))}>
              <Text style={styles.stepperBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.stepperValue}>{passengerCount}</Text>
            <TouchableOpacity style={styles.stepperBtn} onPress={() => setPassengerCount(Math.min(10, passengerCount + 1))}>
              <Text style={styles.stepperBtnText}>+</Text>
            </TouchableOpacity>
            <Text style={styles.stepperLabel}>{passengerCount === 1 ? 'person' : 'people'}</Text>
          </View>
        </View>

        {/* Dates */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="calendar-outline" size={18} color={ACCENT} />
            <Text style={styles.cardTitle}>When are you going?</Text>
          </View>
          <View style={styles.chipRow}>
            {DATE_PRESETS.map((p) => (
              <TouchableOpacity key={p.label} style={styles.chipInactive} onPress={() => applyDatePreset(p.days)}>
                <Text style={styles.chipInactiveText}>{p.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.dateRow}>
            <TouchableOpacity
              style={[styles.datePill, startDate && styles.datePillActive]}
              onPress={() => setCalendarMode('start')}
            >
              <Text style={styles.datePillLabel}>Depart</Text>
              <Text style={[styles.datePillText, { color: startDate ? '#fff' : TEXT_SEC }]}>{formatDate(startDate)}</Text>
            </TouchableOpacity>
            <Text style={styles.dateSep}>→</Text>
            <TouchableOpacity
              style={[styles.datePill, endDate && styles.datePillActive]}
              onPress={() => setCalendarMode('end')}
            >
              <Text style={styles.datePillLabel}>Return</Text>
              <Text style={[styles.datePillText, { color: endDate ? '#fff' : TEXT_SEC }]}>{formatDate(endDate)}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Departure airport */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="airplane-outline" size={18} color={ACCENT} />
            <Text style={styles.cardTitle}>Flying from</Text>
            {isDetectingLocation && <ActivityIndicator size="small" color={ACCENT} style={{ marginLeft: 8 }} />}
          </View>
          <TextInput
            style={styles.input}
            placeholder="City or airport (e.g. Vienna, VIE)"
            placeholderTextColor={TEXT_MUTED}
            value={departureAirport}
            onChangeText={setDepartureAirport}
            autoCapitalize="words"
            autoCorrect={false}
          />
        </View>

        {/* Flight preference */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="map-outline" size={18} color={ACCENT} />
            <Text style={styles.cardTitle}>Flight preference</Text>
          </View>
          <View style={styles.chipRow}>
            {FLIGHT_PREFERENCES.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={flightPreference === opt.id ? styles.chipActive : styles.chipInactive}
                onPress={() => setFlightPreference(opt.id)}
              >
                <Text style={flightPreference === opt.id ? styles.chipActiveText : styles.chipInactiveText}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.helpText}>{FLIGHT_PREFERENCES.find((o) => o.id === flightPreference)?.desc}</Text>
        </View>

        {/* Max travel hours */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="time-outline" size={18} color={ACCENT} />
            <Text style={styles.cardTitle}>Max travel time door-to-door</Text>
          </View>
          <View style={styles.chipRow}>
            <TouchableOpacity
              style={maxTravelHours === null ? styles.chipActive : styles.chipInactive}
              onPress={() => setMaxTravelHours(null)}
            >
              <Text style={maxTravelHours === null ? styles.chipActiveText : styles.chipInactiveText}>No limit</Text>
            </TouchableOpacity>
            {MAX_TRAVEL_HOURS_PRESETS.map((h) => (
              <TouchableOpacity
                key={h}
                style={maxTravelHours === h ? styles.chipActive : styles.chipInactive}
                onPress={() => setMaxTravelHours(h)}
              >
                <Text style={maxTravelHours === h ? styles.chipActiveText : styles.chipInactiveText}>≤ {h}h</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Avoid early flights */}
        <TouchableOpacity
          style={styles.toggleRow}
          onPress={() => setAvoidEarlyFlights(!avoidEarlyFlights)}
          activeOpacity={0.75}
        >
          <View style={styles.toggleLeft}>
            <Ionicons name="moon-outline" size={18} color={ACCENT} />
            <View>
              <Text style={styles.toggleLabel}>Avoid early-morning flights</Text>
              <Text style={styles.toggleDesc}>No departures before 07:00</Text>
            </View>
          </View>
          <View style={[styles.toggle, { backgroundColor: avoidEarlyFlights ? ACCENT : TOGGLE_OFF }]}>
            <View style={[styles.toggleThumb, { transform: [{ translateX: avoidEarlyFlights ? 20 : 2 }] }]} />
          </View>
        </TouchableOpacity>

        {/* Multi-city */}
        <View style={styles.card}>
          <TouchableOpacity style={styles.multiCityHeader} onPress={() => setIsMultiCity(!isMultiCity)} activeOpacity={0.75}>
            <View style={styles.toggleLeft}>
              <Ionicons name="location-outline" size={18} color={ACCENT} />
              <View>
                <Text style={styles.toggleLabel}>Multi-city trip</Text>
                <Text style={styles.toggleDesc}>Visit multiple cities on one trip</Text>
              </View>
            </View>
            <View style={[styles.toggle, { backgroundColor: isMultiCity ? ACCENT : TOGGLE_OFF }]}>
              <View style={[styles.toggleThumb, { transform: [{ translateX: isMultiCity ? 20 : 2 }] }]} />
            </View>
          </TouchableOpacity>

          {isMultiCity && (
            <>
              {destinations.length > 0 && (
                <View style={styles.destinationsList}>
                  {destinations.map((d, idx) => (
                    <View key={`${d.city}-${idx}`} style={styles.destRow}>
                      <Text style={styles.destCity}>{d.city}</Text>
                      <Text style={styles.destNights}>{d.nights} night{d.nights !== 1 ? 's' : ''}</Text>
                      <TouchableOpacity
                        onPress={() => setDestinations(destinations.filter((_, i) => i !== idx))}
                        style={styles.destRemove}
                      >
                        <Ionicons name="close-outline" size={16} color={TEXT_MUTED} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
              <View style={styles.addDestRow}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Add city"
                  placeholderTextColor={TEXT_MUTED}
                  value={newCityInput}
                  onChangeText={setNewCityInput}
                />
                <TextInput
                  style={[styles.input, { width: 56, textAlign: 'center' }]}
                  placeholder="3"
                  placeholderTextColor={TEXT_MUTED}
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
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>

        {/* Budget */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="cash-outline" size={18} color={ACCENT} />
            <Text style={styles.cardTitle}>Total budget (EUR)</Text>
          </View>
          <View style={styles.chipRow}>
            {BUDGET_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={budget === opt.value ? styles.chipActive : styles.chipInactive}
                onPress={() => { setBudget(opt.value); setCustomBudgetInput(''); }}
              >
                <Text style={budget === opt.value ? styles.chipActiveText : styles.chipInactiveText}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.customBudgetRow}>
            <Text style={styles.customBudgetLabel}>or enter amount  €</Text>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="e.g. 3200"
              placeholderTextColor={TEXT_MUTED}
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
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="flash-outline" size={18} color={ACCENT} />
            <Text style={styles.cardTitle}>Trip vibe</Text>
          </View>
          <View style={styles.chipRow}>
            {VIBE_OPTIONS.map((opt) => {
              const active = vibe === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={active ? styles.chipActive : styles.chipInactive}
                  onPress={() => setVibe(opt.id)}
                >
                  <Ionicons name={opt.icon} size={13} color={active ? CHIP_ACTIVE_TEXT : CHIP_INACTIVE_TEXT} />
                  <Text style={active ? styles.chipActiveText : styles.chipInactiveText}>{opt.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Pace */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="flash-outline" size={18} color={ACCENT} />
            <Text style={styles.cardTitle}>Pace</Text>
          </View>
          <View style={styles.paceRow}>
            {PACE_OPTIONS.map((opt) => {
              const active = pace === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.paceCard, active && styles.paceCardActive, { flex: 1 }]}
                  onPress={() => setPace(opt.id)}
                >
                  <Text style={[styles.paceLabel, active && { color: CHIP_ACTIVE_TEXT }]}>{opt.label}</Text>
                  <Text style={styles.paceDesc}>{opt.desc}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Additional context */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="chatbubble-outline" size={18} color={ACCENT} />
            <Text style={styles.cardTitle}>Any additional preferences?</Text>
          </View>
          <TextInput
            style={[styles.input, styles.inputMultiline]}
            placeholder="e.g. halal food, central stay, no nightlife, scenic views..."
            placeholderTextColor={TEXT_MUTED}
            value={additionalContext}
            onChangeText={setAdditionalContext}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        {/* Activities toggle */}
        <TouchableOpacity
          style={styles.toggleRow}
          onPress={() => setActivitiesEnabled(!activitiesEnabled)}
          activeOpacity={0.75}
        >
          <View style={styles.toggleLeft}>
            <Ionicons name="options-outline" size={18} color={ACCENT} />
            <View>
              <Text style={styles.toggleLabel}>Include activities</Text>
              <Text style={styles.toggleDesc}>Tours, experiences & things to do</Text>
            </View>
          </View>
          <View style={[styles.toggle, { backgroundColor: activitiesEnabled ? ACCENT : TOGGLE_OFF }]}>
            <View style={[styles.toggleThumb, { transform: [{ translateX: activitiesEnabled ? 20 : 2 }] }]} />
          </View>
        </TouchableOpacity>

        {/* Generation counter */}
        <Text style={styles.generationCounter}>
          {usage.loading
            ? `${generationsRemaining} generation${generationsRemaining !== 1 ? 's' : ''} remaining this month`
            : usage.is_whitelisted
              ? '⚡ Unlimited generations'
              : `${Math.max(0, (usage.trips_limit ?? 2) - usage.trips_generated)} of ${usage.trips_limit ?? 2} generations remaining`}
        </Text>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, (isSubmitting || !canGenerateTrip) && { opacity: 0.7 }]}
          onPress={handleConfirm}
          disabled={isSubmitting}
          activeOpacity={0.85}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Text style={styles.submitText}>{canGenerateTrip ? 'Build my trips' : 'Upgrade to generate'}</Text>
              <Ionicons name="chevron-forward-outline" size={20} color="#fff" />
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      <CalendarPicker
        visible={calendarMode === 'start'}
        title="Departure date"
        selectedDate={startDate}
        minDate={today}
        onSelect={(date) => { setStartDate(date); setCalendarMode('end'); }}
        onClose={() => setCalendarMode(null)}
        colors={colors}
        isDarkMode={isDarkMode}
      />
      <CalendarPicker
        visible={calendarMode === 'end'}
        title="Return date"
        selectedDate={endDate}
        minDate={startDate ?? today}
        onSelect={(date) => { setEndDate(date); setCalendarMode(null); }}
        onClose={() => setCalendarMode(null)}
        colors={colors}
        isDarkMode={isDarkMode}
      />

      <PaywallModal
        visible={paywallVisible}
        onClose={() => setPaywallVisible(false)}
        limitType="trip"
        currentTier={usage.tier}
        used={usage.trips_generated}
        limit={usage.trips_limit ?? 2}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 54,
    paddingHorizontal: 24,
    paddingBottom: 12,
    backgroundColor: BG,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: TEXT },
  headerSpacer: { width: 38 },

  // Scroll
  scroll: { paddingHorizontal: 20, paddingBottom: 60, gap: 12, paddingTop: 8 },

  // Destination pill
  destPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, backgroundColor: 'rgba(108,99,255,0.15)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.25)',
  },
  destPillText: { fontSize: 14, fontWeight: '600', color: '#a78bfa' },

  // Card
  card: { borderRadius: 18, padding: 18, borderWidth: 1, gap: 12, backgroundColor: CARD_BG, borderColor: CARD_BORDER },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: TEXT },

  // Inputs
  input: {
    backgroundColor: INPUT_BG, borderWidth: 1, borderColor: INPUT_BORDER,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: TEXT,
  },
  inputMultiline: { minHeight: 80 },

  // Chips
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chipActive: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1,
    backgroundColor: CHIP_ACTIVE_BG, borderColor: CHIP_ACTIVE_BORDER,
  },
  chipInactive: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1,
    backgroundColor: CHIP_INACTIVE_BG, borderColor: CHIP_INACTIVE_BORDER,
  },
  chipActiveText: { fontSize: 13, fontWeight: '600', color: CHIP_ACTIVE_TEXT },
  chipInactiveText: { fontSize: 13, fontWeight: '600', color: CHIP_INACTIVE_TEXT },
  helpText: { fontSize: 12, color: TEXT_MUTED, marginTop: 2 },

  // Date
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  datePill: {
    flex: 1, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, gap: 2,
    backgroundColor: INPUT_BG, borderWidth: 1, borderColor: INPUT_BORDER,
  },
  datePillActive: { backgroundColor: ACCENT, borderColor: ACCENT },
  datePillLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4, color: TEXT_MUTED },
  datePillText: { fontSize: 14, fontWeight: '600' },
  dateSep: { fontSize: 18, color: TEXT_MUTED },

  // Stepper
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepperBtn: {
    width: 38, height: 38, borderRadius: 19,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: INPUT_BG,
  },
  stepperBtnText: { fontSize: 22, fontWeight: '600', color: TEXT, lineHeight: 28 },
  stepperValue: { fontSize: 22, fontWeight: '700', color: TEXT, minWidth: 32, textAlign: 'center' },
  stepperLabel: { fontSize: 14, color: TEXT_SEC },

  // Custom budget
  customBudgetRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  customBudgetLabel: { fontSize: 13, color: TEXT_MUTED },

  // Pace
  paceRow: { flexDirection: 'row', gap: 8 },
  paceCard: {
    borderRadius: 12, padding: 12, borderWidth: 1, gap: 2,
    backgroundColor: INPUT_BG, borderColor: INPUT_BORDER,
  },
  paceCardActive: { backgroundColor: CHIP_ACTIVE_BG, borderColor: CHIP_ACTIVE_BORDER },
  paceLabel: { fontSize: 14, fontWeight: '600', color: TEXT },
  paceDesc: { fontSize: 11, color: TEXT_MUTED },

  // Toggle
  toggleRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderRadius: 18, padding: 18, borderWidth: 1,
    backgroundColor: CARD_BG, borderColor: CARD_BORDER,
  },
  toggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  toggleLabel: { fontSize: 15, fontWeight: '600', color: TEXT, marginBottom: 2 },
  toggleDesc: { fontSize: 12, color: TEXT_SEC },
  toggle: { width: 44, height: 26, borderRadius: 13, justifyContent: 'center' },
  toggleThumb: {
    width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2, shadowRadius: 2, elevation: 2,
  },

  // Multi-city
  multiCityHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  destinationsList: { gap: 8, marginTop: 4 },
  destRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10,
    backgroundColor: INPUT_BG,
  },
  destCity: { flex: 1, fontSize: 14, fontWeight: '600', color: TEXT },
  destNights: { fontSize: 13, color: TEXT_MUTED },
  destRemove: { padding: 4 },
  addDestRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  addDestBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: ACCENT, alignItems: 'center', justifyContent: 'center',
  },

  // Counter + submit
  generationCounter: { fontSize: 12, textAlign: 'center', color: TEXT_MUTED, marginTop: 4 },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: ACCENT, borderRadius: 16, height: 52, marginTop: 4,
    shadowColor: ACCENT, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 24, elevation: 6,
  },
  submitText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});
