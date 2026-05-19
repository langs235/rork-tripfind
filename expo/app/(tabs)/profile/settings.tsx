import React, { useRef, useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  Share,
  Animated,
  Dimensions,
  Switch,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import PaywallModal from '@/components/PaywallModal';

const BG = '#07070D';
const ACCENT = '#6C63FF';
const SUCCESS = '#00D4A0';
const ALMOST = '#a78bfa';
const DANGER = '#FF5050';
const { width: W } = Dimensions.get('window');
const APP_VERSION = '1.0.0';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();
  const { isDarkMode, toggleTheme, appSettings } = useAppSettings() as any;
  const { subscription } = useSubscription();
  const isPremium = subscription?.plan === 'premium' || subscription?.plan === 'ultimate';

  const [paywallVisible, setPaywallVisible] = useState(false);

  // Orb animations
  const orb1 = useRef(new Animated.Value(0)).current;
  const orb2 = useRef(new Animated.Value(0)).current;
  const shineAnim = useRef(new Animated.Value(0)).current;
  const iconScaleAnim = useRef(new Animated.Value(0)).current;

  // Entrance animations
  const headerAnim = useRef(new Animated.Value(0)).current;
  const bannerAnim = useRef(new Animated.Value(0)).current;
  const accountAnim = useRef(new Animated.Value(0)).current;
  const prefAnim = useRef(new Animated.Value(0)).current;
  const quickAnim = useRef(new Animated.Value(0)).current;
  const dangerAnim = useRef(new Animated.Value(0)).current;
  const versionAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Orb loops
    const nativeLoop = (anim: Animated.Value, dur: number) =>
      Animated.loop(Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: dur, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: dur, useNativeDriver: true }),
      ]));
    nativeLoop(orb1, 4000).start();
    nativeLoop(orb2, 5000).start();
    nativeLoop(iconScaleAnim, 2000).start();
    Animated.loop(
      Animated.timing(shineAnim, { toValue: 1, duration: 2500, useNativeDriver: true })
    ).start();

    // Staggered entrance
    const enter = (anim: Animated.Value, delay: number) =>
      Animated.timing(anim, { toValue: 1, duration: 300, delay, useNativeDriver: true });
    Animated.parallel([
      enter(headerAnim, 0),
      enter(bannerAnim, 50),
      enter(accountAnim, 100),
      enter(prefAnim, 150),
      enter(quickAnim, 200),
      enter(dangerAnim, 250),
      enter(versionAnim, 300),
    ]).start();
  }, []);

  const enterStyle = (anim: Animated.Value) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
  });

  const currency = (appSettings as any)?.currency || 'EUR';
  const currencyLabel = currency === 'EUR' ? 'EUR — Euro' : currency;

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all your data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const handleShare = () => {
    if (Platform.OS === 'web') {
      Alert.alert('Share', 'Share TripFind with your friends!');
    } else {
      void Share.share({
        message: 'Check out TripFind — turn inspiration into trips! https://tripfind.app',
        title: 'TripFind',
      });
    }
  };

  const handleRate = () => {
    Alert.alert(
      'Rate TripFind',
      'Thank you for using TripFind! Rating will be available once the app is published to the App Store.',
      [{ text: 'OK' }]
    );
  };

  const handleSupport = () => {
    Alert.alert(
      'Help & Support',
      'For help and support, please email us at support@tripfind.app',
      [{ text: 'OK' }]
    );
  };

  const handleAbout = () => {
    Alert.alert(
      'About TripFind',
      `TripFind v${APP_VERSION}\n\nTurn inspiration into trips with AI-powered travel planning.\n\n© 2024 TripFind. All rights reserved.`,
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Orbs */}
      <Animated.View
        style={[styles.orb1, {
          transform: [
            { scale: orb1.interpolate({ inputRange: [0, 1], outputRange: [1, 1.2] }) },
            { translateX: orb1.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) },
            { translateY: orb1.interpolate({ inputRange: [0, 1], outputRange: [0, 15] }) },
          ],
        }]}
      >
        <LinearGradient
          colors={['rgba(108,99,255,0.22)', 'transparent']}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.3, y: 0.3 }} end={{ x: 0.7, y: 0.7 }}
        />
      </Animated.View>
      <Animated.View
        style={[styles.orb2, {
          transform: [
            { scale: orb2.interpolate({ inputRange: [0, 1], outputRange: [1, 1.3] }) },
          ],
        }]}
      >
        <LinearGradient
          colors={['rgba(0,212,160,0.1)', 'transparent']}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.3, y: 0.3 }} end={{ x: 0.7, y: 0.7 }}
        />
      </Animated.View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header */}
        <Animated.View style={[{ paddingTop: insets.top + 8 }, enterStyle(headerAnim)]}>
          <View style={styles.header}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
              <Ionicons name="arrow-back-outline" size={18} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Settings</Text>
            <View style={styles.headerSpacer} />
          </View>

          <View style={styles.pageTitle}>
            <Text style={styles.pageTitleText}>Settings</Text>
            <Text style={styles.pageTitleSub}>Manage your account and preferences</Text>
          </View>
        </Animated.View>

        {/* Upgrade banner */}
        {!isPremium && (
          <Animated.View style={enterStyle(bannerAnim)}>
            <SectionLabel text="YOUR PLAN" />
            <TouchableOpacity
              style={styles.bannerWrap}
              onPress={() => setPaywallVisible(true)}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['rgba(108,99,255,0.18)', 'rgba(0,212,160,0.08)']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.banner}
              >
                {/* Shine */}
                <Animated.View
                  style={[styles.bannerShine, {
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
                    colors={['transparent', 'rgba(108,99,255,0.08)', 'transparent']}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={{ flex: 1 }}
                  />
                </Animated.View>
                <Animated.View
                  style={[styles.bannerIconWrap, {
                    transform: [{
                      scale: iconScaleAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }),
                    }],
                  }]}
                >
                  <Ionicons name="trophy-outline" size={20} color={ALMOST} />
                </Animated.View>
                <View style={styles.bannerText}>
                  <Text style={styles.bannerTitle}>Upgrade to Premium</Text>
                  <Text style={styles.bannerSub}>Unlimited checks, trips &amp; detections</Text>
                </View>
                <Ionicons name="chevron-forward-outline" size={18} color="rgba(255,255,255,0.3)" />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* Account section */}
        <Animated.View style={enterStyle(accountAnim)}>
          <SectionLabel text="ACCOUNT" />
          <View style={styles.section}>
            <SettingsRow
              icon="person-outline"
              iconBg="rgba(108,99,255,0.15)"
              iconColor={ACCENT}
              title="Account Settings"
              sub="Email, password, profile info"
              onPress={() => router.push('/(tabs)/profile/account-settings')}
            />
            <SettingsRow
              icon="shield-outline"
              iconBg="rgba(0,212,160,0.15)"
              iconColor={SUCCESS}
              title="Privacy & Security"
              sub="Data and privacy controls"
              onPress={() => router.push('/(tabs)/profile/privacy-security')}
            />
            <SettingsRow
              icon="notifications-outline"
              iconBg="rgba(255,149,0,0.15)"
              iconColor="#FF9500"
              title="Notifications"
              sub="Alerts and push settings"
              onPress={() => router.push('/(tabs)/profile/notification-preferences')}
              isLast
            />
          </View>
        </Animated.View>

        {/* Preferences section */}
        <Animated.View style={enterStyle(prefAnim)}>
          <SectionLabel text="PREFERENCES" />
          <View style={styles.section}>
            {/* Dark mode row with toggle */}
            <View style={[styles.row, styles.rowBorder]}>
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(167,139,250,0.15)' }]}>
                <Ionicons name="moon-outline" size={18} color={ALMOST} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>Dark Mode</Text>
                <Text style={styles.rowSub}>Always on by default</Text>
              </View>
              <DarkToggle value={isDarkMode} onToggle={toggleTheme} />
            </View>
            <SettingsRow
              icon="language-outline"
              iconBg="rgba(0,200,180,0.15)"
              iconColor="#00C8B4"
              title="Language"
              sub="English"
              onPress={() => router.push('/(tabs)/profile/accessibility')}
            />
            <SettingsRow
              icon="cash-outline"
              iconBg="rgba(80,160,255,0.15)"
              iconColor="#50A0FF"
              title="Currency"
              sub={currencyLabel}
              onPress={() => router.push('/(tabs)/profile/accessibility')}
              isLast
            />
          </View>
        </Animated.View>

        {/* Quick actions */}
        <Animated.View style={enterStyle(quickAnim)}>
          <SectionLabel text="MORE" />
          <View style={styles.quickRow}>
            <QuickAction
              icon="share-social-outline"
              iconBg="rgba(255,149,0,0.15)"
              iconColor="#FF9500"
              label="Share App"
              onPress={handleShare}
            />
            <QuickAction
              icon="star-outline"
              iconBg="rgba(167,139,250,0.15)"
              iconColor={ALMOST}
              label="Rate Us"
              onPress={handleRate}
            />
            <QuickAction
              icon="help-circle-outline"
              iconBg="rgba(80,160,255,0.15)"
              iconColor="#50A0FF"
              label="Support"
              onPress={handleSupport}
            />
            <QuickAction
              icon="information-circle-outline"
              iconBg="rgba(0,200,180,0.15)"
              iconColor="#00C8B4"
              label="About"
              onPress={handleAbout}
            />
          </View>
        </Animated.View>

        {/* Danger zone */}
        <Animated.View style={enterStyle(dangerAnim)}>
          <SectionLabel text="DANGER ZONE" danger />
          <View style={styles.dangerSection}>
            <TouchableOpacity
              style={[styles.row, styles.rowBorder]}
              onPress={handleLogout}
              activeOpacity={0.7}
            >
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(255,80,80,0.12)' }]}>
                <Ionicons name="log-out-outline" size={18} color={DANGER} />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: DANGER }]}>Sign Out</Text>
                <Text style={styles.rowSub}>Log out of your account</Text>
              </View>
              <Ionicons name="chevron-forward-outline" size={17} color="rgba(255,80,80,0.3)" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.row}
              onPress={handleDeleteAccount}
              activeOpacity={0.7}
            >
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(255,80,80,0.08)' }]}>
                <Ionicons name="trash-outline" size={18} color="rgba(255,80,80,0.6)" />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: 'rgba(255,80,80,0.7)' }]}>Delete Account</Text>
                <Text style={styles.rowSub}>Permanently remove your data</Text>
              </View>
              <Ionicons name="chevron-forward-outline" size={17} color="rgba(255,80,80,0.2)" />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Version */}
        <Animated.View style={enterStyle(versionAnim)}>
          <Text style={styles.version}>TripFind v{APP_VERSION} · Made with ♥</Text>
        </Animated.View>
      </ScrollView>

      <PaywallModal
        visible={paywallVisible}
        onClose={() => setPaywallVisible(false)}
        limitType="reality_check"
        currentTier={subscription?.plan ?? 'free'}
        used={0}
        limit={0}
      />
    </View>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionLabel({ text, danger }: { text: string; danger?: boolean }) {
  return (
    <Text style={[
      styles.sectionLabel,
      danger && { color: 'rgba(255,80,80,0.5)' },
    ]}>
      {text}
    </Text>
  );
}

interface SettingsRowProps {
  icon: string;
  iconBg: string;
  iconColor: string;
  title: string;
  sub: string;
  onPress: () => void;
  isLast?: boolean;
}

function SettingsRow({ icon, iconBg, iconColor, title, sub, onPress, isLast }: SettingsRowProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const onPressIn = () =>
    Animated.spring(scaleAnim, { toValue: 0.99, useNativeDriver: true }).start();
  const onPressOut = () =>
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[styles.row, !isLast && styles.rowBorder]}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
      >
        <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
          <Ionicons name={icon as any} size={18} color={iconColor} />
        </View>
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>{title}</Text>
          <Text style={styles.rowSub}>{sub}</Text>
        </View>
        <Ionicons name="chevron-forward-outline" size={17} color="rgba(255,255,255,0.25)" />
      </TouchableOpacity>
    </Animated.View>
  );
}

function QuickAction({ icon, iconBg, iconColor, label, onPress }: {
  icon: string; iconBg: string; iconColor: string; label: string; onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.quickBtn} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon as any} size={18} color={iconColor} />
      </View>
      <Text style={styles.quickLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function DarkToggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  const thumbAnim = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(thumbAnim, {
      toValue: value ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [value]);

  return (
    <TouchableOpacity
      style={[
        styles.toggle,
        { backgroundColor: value ? ACCENT : 'rgba(255,255,255,0.1)', borderColor: value ? ACCENT : 'rgba(255,255,255,0.1)' },
      ]}
      onPress={onToggle}
      activeOpacity={0.85}
    >
      <Animated.View
        style={[
          styles.toggleThumb,
          {
            backgroundColor: value ? '#fff' : 'rgba(255,255,255,0.5)',
            transform: [{
              translateX: thumbAnim.interpolate({ inputRange: [0, 1], outputRange: [2, 18] }),
            }],
          },
        ]}
      />
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  orb1: {
    position: 'absolute', width: 260, height: 260,
    top: -60, right: -50, borderRadius: 130, overflow: 'hidden',
  },
  orb2: {
    position: 'absolute', width: 180, height: 180,
    bottom: 200, left: -30, borderRadius: 90, overflow: 'hidden',
  },
  scroll: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#fff' },
  headerSpacer: { width: 36 },
  pageTitle: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 4 },
  pageTitleText: {
    fontSize: 26, fontWeight: '800', color: '#fff',
    letterSpacing: -0.5, marginBottom: 4,
  },
  pageTitleSub: { fontSize: 14, color: 'rgba(255,255,255,0.4)' },
  sectionLabel: {
    paddingHorizontal: 24, paddingTop: 18, paddingBottom: 8,
    fontSize: 10, fontWeight: '700', letterSpacing: 2,
    color: 'rgba(255,255,255,0.25)',
    textTransform: 'uppercase',
  },
  bannerWrap: { marginHorizontal: 20, borderRadius: 20, overflow: 'hidden' },
  banner: {
    borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.25)',
    padding: 16, paddingHorizontal: 18,
    flexDirection: 'row', alignItems: 'center', gap: 14,
    overflow: 'hidden', position: 'relative',
  },
  bannerShine: {
    position: 'absolute', top: 0, bottom: 0, width: '60%',
  },
  bannerIconWrap: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: 'rgba(108,99,255,0.2)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
    alignItems: 'center', justifyContent: 'center',
  },
  bannerText: { flex: 1 },
  bannerTitle: { fontSize: 14, fontWeight: '700', color: '#fff', marginBottom: 3 },
  bannerSub: { fontSize: 12, color: 'rgba(255,255,255,0.45)' },
  section: {
    marginHorizontal: 20,
    borderRadius: 20, overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  dangerSection: {
    marginHorizontal: 20,
    borderRadius: 20, overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1, borderColor: 'rgba(255,80,80,0.1)',
  },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: 14, paddingHorizontal: 16,
  },
  rowBorder: {
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  iconWrap: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: '#fff', marginBottom: 2 },
  rowSub: { fontSize: 12, color: 'rgba(255,255,255,0.4)' },
  toggle: {
    width: 44, height: 26, borderRadius: 13,
    borderWidth: 1, justifyContent: 'center',
  },
  toggleThumb: {
    width: 20, height: 20, borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2, shadowRadius: 2,
  },
  quickRow: {
    marginHorizontal: 20,
    flexDirection: 'row', gap: 10,
  },
  quickBtn: {
    flex: 1, padding: 14, paddingVertical: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
    flexDirection: 'column', alignItems: 'center', gap: 8,
  },
  quickLabel: {
    fontSize: 11, fontWeight: '600',
    color: 'rgba(255,255,255,0.5)', textAlign: 'center',
  },
  version: {
    textAlign: 'center',
    fontSize: 12, color: 'rgba(255,255,255,0.2)',
    marginTop: 14, marginBottom: 100,
  },
});
