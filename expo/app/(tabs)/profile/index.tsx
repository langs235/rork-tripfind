import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
  Share,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/contexts/AuthContext';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useUsage } from '@/hooks/useUsage';
import { supabase } from '@/lib/supabase';
import { getTakenTripIds } from '@/lib/tripStatus';

const { width: W } = Dimensions.get('window');
const HERO_H = 280;
const BG = '#07070D';
const ACCENT = '#6C63FF';
const SUCCESS = '#00D4A0';
const ALMOST = '#a78bfa';
const WARN = '#FF9500';

const STYLE_TAGS = [
  { id: 'adventure', label: 'Adventure', icon: 'compass-outline' },
  { id: 'culture', label: 'Culture', icon: 'business-outline' },
  { id: 'beach', label: 'Beach', icon: 'sunny-outline' },
  { id: 'food', label: 'Food', icon: 'restaurant-outline' },
  { id: 'luxury', label: 'Luxury', icon: 'diamond-outline' },
  { id: 'budget', label: 'Budget', icon: 'wallet-outline' },
  { id: 'photography', label: 'Photography', icon: 'camera-outline' },
  { id: 'nightlife', label: 'Nightlife', icon: 'musical-notes-outline' },
] as const;

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, isLoggedIn } = useAuth();
  const { isDarkMode, toggleTheme } = useAppSettings();
  const { theme } = useTheme();
  const { subscription, generationsRemaining, generationLimit } = useSubscription();
  const { usage } = useUsage(user?.id);

  const [tripCount, setTripCount] = useState(0);
  const [tripsCompleted, setTripsCompleted] = useState(0);
  const [countriesVisited, setCountriesVisited] = useState(0);
  const [reviewsWritten, setReviewsWritten] = useState(0);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('trip_requests')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .then(({ count }) => setTripCount(count ?? 0));
    supabase
      .from('trip_requests')
      .select('destination_country')
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .then(({ data }) => {
        const unique = new Set((data ?? []).map(r => r.destination_country).filter(Boolean));
        setCountriesVisited(unique.size);
      });
    getTakenTripIds().then(ids => setTripsCompleted(ids.size));
    supabase
      .from('trip_reviews')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .then(({ count }) => setReviewsWritten(count ?? 0));
  }, [user]);

  // Entrance animations
  const navAnim = useRef(new Animated.Value(0)).current;
  const avatarAnim = useRef(new Animated.Value(0)).current;
  const actionAnim = useRef(new Animated.Value(0)).current;
  const passportAnim = useRef(new Animated.Value(0)).current;
  const usageAnim = useRef(new Animated.Value(0)).current;
  const styleAnim = useRef(new Animated.Value(0)).current;
  const ctaAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const spring = (anim: Animated.Value, delay: number) =>
      Animated.spring(anim, {
        toValue: 1, tension: 80, friction: 8, delay,
        useNativeDriver: true,
      });
    Animated.parallel([
      spring(navAnim, 0),
      spring(avatarAnim, 50),
      spring(actionAnim, 100),
      spring(passportAnim, 150),
      spring(usageAnim, 200),
      spring(styleAnim, 250),
      spring(ctaAnim, 300),
    ]).start();
  }, []);

  const animStyle = (anim: Animated.Value) => ({
    opacity: anim,
    transform: [{
      translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }),
    }],
  });

  // Orb animations
  const orb1 = useRef(new Animated.Value(0)).current;
  const orb2 = useRef(new Animated.Value(0)).current;
  const orb3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = (anim: Animated.Value, dur: number) =>
      Animated.loop(Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: dur, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: dur, useNativeDriver: true }),
      ]));
    loop(orb1, 4000).start();
    loop(orb2, 5000).start();
    loop(orb3, 3500).start();
  }, []);

  // Slow glow/pulse animations (non-native: shadow props)
  const glowAnim = useRef(new Animated.Value(0)).current;
  const badgeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const slowLoop = (anim: Animated.Value, dur: number) =>
      Animated.loop(Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: dur, useNativeDriver: false }),
        Animated.timing(anim, { toValue: 0, duration: dur, useNativeDriver: false }),
      ]));
    slowLoop(glowAnim, 3000).start();
    slowLoop(badgeAnim, 2000).start();
  }, []);

  // Native-driver animations
  const dotAnim = useRef(new Animated.Value(1)).current;
  const shineAnim = useRef(new Animated.Value(0)).current;
  const refIconAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(dotAnim, { toValue: 0.5, duration: 2000, useNativeDriver: true }),
      Animated.timing(dotAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.timing(shineAnim, {
      toValue: 1, duration: 3000, useNativeDriver: true,
    })).start();
    Animated.loop(Animated.sequence([
      Animated.timing(refIconAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
      Animated.timing(refIconAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
    ])).start();
  }, []);

  const userData = {
    name: user?.fullName || user?.email?.split('@')[0] || 'Traveler',
    handle: user?.email ? user.email.split('@')[0] : 'traveler',
    joinedDate: user?.createdAt
      ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : '',
    initial: (user?.fullName || user?.email || 'T').charAt(0).toUpperCase(),
  };

  const tierLabel = usage.is_whitelisted
    ? 'Developer'
    : (usage.tier.charAt(0).toUpperCase() + usage.tier.slice(1));
  const isUnlimited = usage.is_whitelisted;

  const handleEditProfile = useCallback(() => {
    router.push('/(tabs)/profile/edit-profile');
  }, [router]);

  const handleShare = useCallback(async () => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await Share.share({ message: `Check out TripFind! 🌍` });
  }, []);

  const handleInvite = useCallback(async () => {
    if (!user?.id) return;
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const code = user.id.replace(/-/g, '').substring(0, 8);
    await Share.share({
      message: `Join TripFind with my referral link!\nhttps://tripfind.app/invite/${code}`,
    });
  }, [user?.id]);

  if (!isLoggedIn) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <View style={styles.guestWrap}>
          <View style={styles.guestIconWrap}>
            <Ionicons name="airplane-outline" size={40} color={ACCENT} />
          </View>
          <Text style={styles.guestTitle}>Start your journey</Text>
          <Text style={styles.guestSub}>
            Create an account to save trips, track your adventures, and more.
          </Text>
          <TouchableOpacity
            style={styles.guestPrimary}
            onPress={() => router.push('/(auth)/register')}
          >
            <Text style={styles.guestPrimaryText}>Create Account</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.guestSecondary}
            onPress={() => router.push('/(auth)/login')}
          >
            <Text style={styles.guestSecondaryText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* Hero background */}
      <View style={styles.heroBg}>
        <LinearGradient
          colors={isDarkMode ? ['#0f0820', '#1a0f40', '#0d2a3a', BG] : ['#e8e4ff', '#f0eeff', '#eaf4ff', theme.background]}
          locations={[0, 0.3, 0.65, 1]}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          style={[styles.orb1, {
            transform: [
              { scale: orb1.interpolate({ inputRange: [0, 1], outputRange: [1, 1.2] }) },
              { translateX: orb1.interpolate({ inputRange: [0, 1], outputRange: [0, 15] }) },
              { translateY: orb1.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) },
            ],
          }]}
        >
          <LinearGradient
            colors={['rgba(108,99,255,0.45)', 'transparent']}
            style={StyleSheet.absoluteFill}
            start={{ x: 0.3, y: 0.3 }} end={{ x: 0.7, y: 0.7 }}
          />
        </Animated.View>
        <Animated.View
          style={[styles.orb2, {
            transform: [
              { scale: orb2.interpolate({ inputRange: [0, 1], outputRange: [1, 1.3] }) },
              { translateX: orb2.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) },
              { translateY: orb2.interpolate({ inputRange: [0, 1], outputRange: [0, 15] }) },
            ],
          }]}
        >
          <LinearGradient
            colors={['rgba(0,212,160,0.25)', 'transparent']}
            style={StyleSheet.absoluteFill}
            start={{ x: 0.3, y: 0.3 }} end={{ x: 0.7, y: 0.7 }}
          />
        </Animated.View>
        <Animated.View
          style={[styles.orb3, {
            transform: [
              { scale: orb3.interpolate({ inputRange: [0, 1], outputRange: [1, 1.4] }) },
              { translateX: orb3.interpolate({ inputRange: [0, 1], outputRange: [0, 10] }) },
              { translateY: orb3.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) },
            ],
          }]}
        >
          <LinearGradient
            colors={['rgba(167,139,250,0.2)', 'transparent']}
            style={StyleSheet.absoluteFill}
            start={{ x: 0.3, y: 0.3 }} end={{ x: 0.7, y: 0.7 }}
          />
        </Animated.View>
        <LinearGradient
          colors={[theme.background, 'transparent']}
          start={{ x: 0, y: 1 }} end={{ x: 0, y: 0 }}
          style={styles.heroBottomFade}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Top nav */}
        <Animated.View style={[styles.topNav, { paddingTop: insets.top + 4 }, animStyle(navAnim)]}>
          <TouchableOpacity style={styles.navBtn} onPress={toggleTheme} activeOpacity={0.8}>
            <Ionicons name="moon-outline" size={17} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.navBtn}
            onPress={() => router.push('/(tabs)/profile/settings')}
            activeOpacity={0.8}
          >
            <Ionicons name="settings-outline" size={17} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        </Animated.View>

        {/* Profile hero */}
        <Animated.View style={[styles.profileHero, animStyle(avatarAnim)]}>
          <View style={styles.avatarWrap}>
            <Animated.View
              style={[styles.avatarGlow, {
                shadowOpacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.65] }),
                shadowRadius: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [32, 48] }),
              }]}
            >
              <LinearGradient
                colors={[ACCENT, '#4F46E5', SUCCESS]}
                locations={[0, 0.5, 1]}
                start={{ x: 0.1, y: 0.1 }} end={{ x: 0.9, y: 0.9 }}
                style={styles.avatar}
              >
                <Text style={styles.avatarInitial}>{userData.initial}</Text>
              </LinearGradient>
            </Animated.View>
            <Animated.View style={[styles.onlineDot, { opacity: dotAnim, borderColor: theme.background }]} />
          </View>

          <View style={styles.identity}>
            <Animated.View
              style={[styles.tierBadge, {
                shadowOpacity: badgeAnim.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.5] }),
                shadowRadius: badgeAnim.interpolate({ inputRange: [0, 1], outputRange: [8, 16] }),
              }]}
            >
              <Ionicons name="flash-outline" size={10} color={ALMOST} />
              <Text style={styles.tierText}>{tierLabel}</Text>
            </Animated.View>
            <Text style={styles.userName}>{userData.name}</Text>
            <Text style={styles.userHandle}>@{userData.handle}</Text>
            {userData.joinedDate ? (
              <View style={styles.joinedRow}>
                <Ionicons name="calendar-outline" size={11} color="rgba(255,255,255,0.25)" />
                <Text style={styles.joinedText}>Joined {userData.joinedDate}</Text>
              </View>
            ) : null}
          </View>
        </Animated.View>

        {/* Action buttons */}
        <Animated.View style={[styles.actionRow, animStyle(actionAnim)]}>
          <TouchableOpacity style={styles.editBtn} onPress={handleEditProfile} activeOpacity={0.8}>
            <Ionicons name="pencil-outline" size={14} color="rgba(255,255,255,0.7)" />
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareBtn} onPress={handleShare} activeOpacity={0.8}>
            <Ionicons name="share-outline" size={18} color="rgba(255,255,255,0.55)" />
          </TouchableOpacity>
        </Animated.View>

        {/* Travel Passport */}
        <Animated.View style={[styles.passport, animStyle(passportAnim)]}>
          <View style={styles.passportHeader}>
            <Text style={styles.passportLabel}>TRAVEL PASSPORT</Text>
            <Text style={styles.passportCountries}>🌍 {countriesVisited} countries visited</Text>
          </View>
          <View style={styles.statsRow}>
            {[
              { value: tripCount, label: 'Trips Planned', color: ACCENT, barColor: ACCENT },
              { value: tripsCompleted, label: 'Trips Taken', color: SUCCESS, barColor: SUCCESS },
              { value: countriesVisited, label: 'Countries', color: WARN, barColor: WARN },
              { value: reviewsWritten, label: 'Reviews', color: ALMOST, barColor: ALMOST },
            ].map((stat, i) => (
              <View
                key={stat.label}
                style={[
                  styles.statCol,
                  i < 3 && { borderRightWidth: 1, borderRightColor: 'rgba(255,255,255,0.05)' },
                ]}
              >
                <View style={[styles.statBar, { backgroundColor: stat.barColor }]} />
                <Text style={[styles.statNum, { color: stat.color }]}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Usage section */}
        {!usage.loading && (
          <Animated.View style={[styles.usageWrap, animStyle(usageAnim)]}>
            <Animated.View
              style={[styles.usageShine, {
                transform: [{
                  translateX: shineAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-W * 0.6, W * 1.6],
                  }),
                }],
              }]}
              pointerEvents="none"
            >
              <LinearGradient
                colors={['transparent', 'rgba(108,99,255,0.05)', 'transparent']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={{ flex: 1 }}
              />
            </Animated.View>

            <View style={styles.usageTop}>
              <Text style={styles.usageTitle}>This month</Text>
              {!isUnlimited && (
                <TouchableOpacity
                  style={styles.upgradeBtn}
                  onPress={() => router.push('/subscription')}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={[ACCENT, '#4F46E5']}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={styles.upgradeBtnGrad}
                  >
                    <Text style={styles.upgradeBtnText}>Upgrade</Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>

            {[
              {
                label: 'Reality Checks',
                used: usage.reality_checks_used,
                limit: usage.reality_checks_limit,
                fillColors: [ACCENT, ALMOST] as [string, string],
              },
              {
                label: 'Trip Generations',
                used: usage.trips_generated,
                limit: usage.trips_limit,
                fillColors: [SUCCESS, ACCENT] as [string, string],
              },
              {
                label: 'Detections',
                used: usage.detections_used,
                limit: usage.detections_limit,
                fillColors: [WARN, '#FF6B00'] as [string, string],
              },
            ].map(({ label, used, limit, fillColors }) => {
              const pct = limit !== null
                ? Math.min((used / Math.max(limit, 1)) * 100, 100)
                : 100;
              return (
                <View key={label} style={styles.usageRow}>
                  <View style={styles.usageRowTop}>
                    <Text style={styles.usageRowLabel}>{label}</Text>
                    <Text style={styles.usageRowValue}>
                      {used} / {limit === null ? '∞' : limit}
                    </Text>
                  </View>
                  <View style={styles.progressBg}>
                    <LinearGradient
                      colors={fillColors}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                      style={[styles.progressFill, { width: `${pct}%` as any }]}
                    />
                  </View>
                </View>
              );
            })}
          </Animated.View>
        )}

        {/* Travel Style */}
        <Animated.View style={[styles.styleSection, animStyle(styleAnim)]}>
          <View style={styles.styleSectionHeader}>
            <Text style={styles.styleSectionTitle}>Travel Style</Text>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/profile/travel-preferences')}
              activeOpacity={0.7}
            >
              <Text style={styles.styleEditBtn}>Edit</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.styleTags}>
            {STYLE_TAGS.map(tag => (
              <TouchableOpacity
                key={tag.id}
                style={[styles.styleTag, styles.styleTagInactive]}
                onPress={() => router.push('/(tabs)/profile/travel-preferences')}
                activeOpacity={0.75}
              >
                <Ionicons
                  name={tag.icon as any}
                  size={13}
                  color="rgba(255,255,255,0.2)"
                />
                <Text style={[styles.styleTagText, { color: 'rgba(255,255,255,0.35)' }]}>
                  {tag.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Bottom Referral CTA */}
        <Animated.View style={[styles.ctaWrap, animStyle(ctaAnim)]}>
          <TouchableOpacity onPress={handleInvite} activeOpacity={0.85}>
            <LinearGradient
              colors={['rgba(108,99,255,0.15)', 'rgba(0,212,160,0.08)']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.ctaCard}
            >
              <Animated.View
                style={[styles.ctaIconWrap, {
                  transform: [{
                    scale: refIconAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }),
                  }],
                }]}
              >
                <Ionicons name="person-add-outline" size={20} color={ACCENT} />
              </Animated.View>
              <View style={styles.ctaText}>
                <Text style={styles.ctaTitle}>Invite friends, get free checks</Text>
                <Text style={styles.ctaSub}>Share TripFind · earn 1 check per invite</Text>
              </View>
              <Ionicons name="chevron-forward-outline" size={18} color="rgba(255,255,255,0.3)" />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  heroBg: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: HERO_H, overflow: 'hidden',
  },
  orb1: {
    position: 'absolute', width: 280, height: 280,
    top: -80, left: -60, borderRadius: 140, overflow: 'hidden',
  },
  orb2: {
    position: 'absolute', width: 200, height: 200,
    top: 40, right: -40, borderRadius: 100, overflow: 'hidden',
  },
  orb3: {
    position: 'absolute', width: 150, height: 150,
    bottom: -20, left: '40%', borderRadius: 75, overflow: 'hidden',
  },
  heroBottomFade: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 120,
  },
  scroll: { flex: 1 },
  topNav: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    gap: 8,
    zIndex: 20,
  },
  navBtn: {
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },
  profileHero: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 24,
    paddingTop: 20,
    gap: 16,
    zIndex: 20,
  },
  avatarWrap: { position: 'relative' },
  avatarGlow: {
    width: 80, height: 80, borderRadius: 26,
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 32, elevation: 8,
  },
  avatar: {
    width: 80, height: 80, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(108,99,255,0.3)',
  },
  avatarInitial: { fontSize: 32, fontWeight: '900', color: '#fff' },
  onlineDot: {
    position: 'absolute', bottom: -2, right: -2,
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: SUCCESS,
    borderWidth: 2, borderColor: BG,
  },
  identity: { flex: 1, paddingBottom: 4 },
  tierBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999,
    backgroundColor: 'rgba(108,99,255,0.18)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.35)',
    marginBottom: 8,
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3, shadowRadius: 8,
  },
  tierText: { fontSize: 11, fontWeight: '700', color: ALMOST },
  userName: {
    fontSize: 22, fontWeight: '900', color: '#fff',
    letterSpacing: -0.5, lineHeight: 22, marginBottom: 4,
  },
  userHandle: { fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 8 },
  joinedRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  joinedText: { fontSize: 11, color: 'rgba(255,255,255,0.3)' },
  actionRow: {
    flexDirection: 'row',
    paddingHorizontal: 20, paddingTop: 16,
    gap: 8, zIndex: 10,
  },
  editBtn: {
    flex: 1, height: 44, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6,
  },
  editBtnText: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.7)' },
  shareBtn: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  passport: {
    marginHorizontal: 20, marginTop: 18,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
    overflow: 'hidden', zIndex: 10,
  },
  passportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 18, paddingTop: 14, paddingBottom: 10,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  passportLabel: {
    fontSize: 10, fontWeight: '700',
    color: 'rgba(255,255,255,0.25)', letterSpacing: 2,
  },
  passportCountries: { fontSize: 11, color: 'rgba(255,255,255,0.4)' },
  statsRow: { flexDirection: 'row' },
  statCol: {
    flex: 1, alignItems: 'center',
    paddingVertical: 16, paddingHorizontal: 10,
    position: 'relative', gap: 4,
  },
  statBar: {
    position: 'absolute', top: 0, left: '20%', right: '20%',
    height: 2, borderRadius: 0,
  },
  statNum: {
    fontSize: 30, fontWeight: '900',
    letterSpacing: -1, lineHeight: 30,
  },
  statLabel: {
    fontSize: 10, fontWeight: '600',
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 0.3, textAlign: 'center',
  },
  usageWrap: {
    marginHorizontal: 20, marginTop: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(108,99,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.15)',
    padding: 16,
    overflow: 'hidden', zIndex: 10, position: 'relative',
  },
  usageShine: {
    position: 'absolute', top: 0, bottom: 0, width: '60%',
  },
  usageTop: {
    flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 14,
  },
  usageTitle: { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.7)' },
  upgradeBtn: {
    borderRadius: 999, overflow: 'hidden',
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4, shadowRadius: 10,
  },
  upgradeBtnGrad: { paddingHorizontal: 12, paddingVertical: 5 },
  upgradeBtnText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  usageRow: { gap: 4, marginBottom: 10 },
  usageRowTop: { flexDirection: 'row', justifyContent: 'space-between' },
  usageRowLabel: { fontSize: 12, color: 'rgba(255,255,255,0.5)' },
  usageRowValue: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.7)' },
  progressBg: {
    height: 3, borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.07)', overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 2 },
  styleSection: {
    marginHorizontal: 20, marginTop: 14, zIndex: 10,
  },
  styleSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 12,
  },
  styleSectionTitle: { fontSize: 15, fontWeight: '700', color: '#fff' },
  styleEditBtn: { fontSize: 13, fontWeight: '600', color: ACCENT },
  styleTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  styleTag: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 12, borderWidth: 1,
  },
  styleTagActive: {
    backgroundColor: 'rgba(108,99,255,0.15)',
    borderColor: 'rgba(108,99,255,0.3)',
  },
  styleTagInactive: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.07)',
  },
  styleTagText: { fontSize: 12, fontWeight: '600' },
  ctaWrap: {
    marginHorizontal: 20, marginTop: 14,
    marginBottom: 100, zIndex: 10,
  },
  ctaCard: {
    borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.2)',
    padding: 16,
    flexDirection: 'row', alignItems: 'center', gap: 14,
    overflow: 'hidden',
  },
  ctaIconWrap: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: 'rgba(108,99,255,0.2)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
    alignItems: 'center', justifyContent: 'center',
  },
  ctaText: { flex: 1 },
  ctaTitle: { fontSize: 14, fontWeight: '700', color: '#fff', marginBottom: 3 },
  ctaSub: { fontSize: 12, color: 'rgba(255,255,255,0.45)' },
  guestWrap: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 40, gap: 12,
  },
  guestIconWrap: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: 'rgba(108,99,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  guestTitle: {
    fontSize: 24, fontWeight: '800', color: '#fff',
    letterSpacing: -0.5, textAlign: 'center',
  },
  guestSub: {
    fontSize: 15, color: 'rgba(255,255,255,0.5)',
    textAlign: 'center', lineHeight: 22,
  },
  guestPrimary: {
    width: '100%', backgroundColor: ACCENT,
    paddingVertical: 16, borderRadius: 14,
    alignItems: 'center', marginTop: 12,
  },
  guestPrimaryText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  guestSecondary: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 16, borderRadius: 14,
    alignItems: 'center',
  },
  guestSecondaryText: { fontSize: 16, fontWeight: '600', color: 'rgba(255,255,255,0.7)' },
});
