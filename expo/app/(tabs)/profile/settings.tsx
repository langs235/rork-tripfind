import React, { useRef, useEffect, useState, useMemo } from 'react';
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
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import PaywallModal from '@/components/PaywallModal';

const ACCENT = '#6C63FF';
const SUCCESS = '#00D4A0';
const ALMOST = '#a78bfa';
const DANGER = '#FF5050';
const { width: W } = Dimensions.get('window');
const APP_VERSION = '1.0.0';

// ─── Theme helper ─────────────────────────────────────────────────────────────

function useTheme(isDarkMode: boolean) {
  return useMemo(() => ({
    bg:           isDarkMode ? '#07070D'               : '#F5F5FA',
    surface:      isDarkMode ? 'rgba(255,255,255,0.03)' : '#FFFFFF',
    surfaceBorder:isDarkMode ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)',
    rowDivider:   isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
    text:         isDarkMode ? '#FFFFFF'               : '#0A0A0F',
    textSub:      isDarkMode ? 'rgba(255,255,255,0.4)'  : 'rgba(0,0,0,0.45)',
    textMuted:    isDarkMode ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.28)',
    sectionLabel: isDarkMode ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.3)',
    navBtn:       isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
    navBtnBorder: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
    navIcon:      isDarkMode ? 'rgba(255,255,255,0.7)'  : 'rgba(0,0,0,0.6)',
    chevron:      isDarkMode ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.25)',
    dangerBorder: isDarkMode ? 'rgba(255,80,80,0.1)'    : 'rgba(255,80,80,0.15)',
    dangerSurface:isDarkMode ? 'rgba(255,255,255,0.02)' : 'rgba(255,80,80,0.02)',
    orb1Color:    isDarkMode ? 'rgba(108,99,255,0.22)'  : 'rgba(108,99,255,0.1)',
    orb2Color:    isDarkMode ? 'rgba(0,212,160,0.1)'    : 'rgba(0,212,160,0.07)',
    bannerBorder: isDarkMode ? 'rgba(108,99,255,0.25)'  : 'rgba(108,99,255,0.2)',
    toggleOff:    isDarkMode ? 'rgba(255,255,255,0.1)'  : 'rgba(0,0,0,0.12)',
    toggleThumb:  isDarkMode ? 'rgba(255,255,255,0.5)'  : 'rgba(0,0,0,0.35)',
    versionText:  isDarkMode ? 'rgba(255,255,255,0.2)'  : 'rgba(0,0,0,0.25)',
  }), [isDarkMode]);
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();
  const { isDarkMode, toggleTheme, appSettings } = useAppSettings() as any;
  const { subscription } = useSubscription();
  const isPremium = subscription?.plan === 'premium' || subscription?.plan === 'ultimate';
  const theme = useTheme(isDarkMode);

  const [paywallVisible, setPaywallVisible] = useState(false);

  // Orb animations
  const orb1 = useRef(new Animated.Value(0)).current;
  const orb2 = useRef(new Animated.Value(0)).current;
  const shineAnim = useRef(new Animated.Value(0)).current;
  const iconScaleAnim = useRef(new Animated.Value(0)).current;

  // Entrance animations
  const headerAnim  = useRef(new Animated.Value(0)).current;
  const bannerAnim  = useRef(new Animated.Value(0)).current;
  const accountAnim = useRef(new Animated.Value(0)).current;
  const prefAnim    = useRef(new Animated.Value(0)).current;
  const quickAnim   = useRef(new Animated.Value(0)).current;
  const dangerAnim  = useRef(new Animated.Value(0)).current;
  const versionAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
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

    const enter = (anim: Animated.Value, delay: number) =>
      Animated.timing(anim, { toValue: 1, duration: 300, delay, useNativeDriver: true });
    Animated.parallel([
      enter(headerAnim,  0),
      enter(bannerAnim,  50),
      enter(accountAnim, 100),
      enter(prefAnim,    150),
      enter(quickAnim,   200),
      enter(dangerAnim,  250),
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
        text: 'Log Out', style: 'destructive',
        onPress: async () => { await logout(); router.replace('/(auth)/login'); },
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
          text: 'Delete', style: 'destructive',
          onPress: async () => { await logout(); router.replace('/(auth)/login'); },
        },
      ]
    );
  };

  const handleShare = () => {
    if (Platform.OS === 'web') {
      Alert.alert('Share', 'Share TripFind with your friends!');
    } else {
      void Share.share({ message: 'Check out TripFind — turn inspiration into trips! https://tripfind.app', title: 'TripFind' });
    }
  };

  const handleRate = () => Alert.alert('Rate TripFind', 'Thank you for using TripFind! Rating will be available once published to the App Store.', [{ text: 'OK' }]);
  const handleSupport = () => Alert.alert('Help & Support', 'For help, please email support@tripfind.app', [{ text: 'OK' }]);
  const handleAbout = () => Alert.alert('About TripFind', `TripFind v${APP_VERSION}\n\nTurn inspiration into trips with AI-powered travel planning.\n\n© 2024 TripFind. All rights reserved.`, [{ text: 'OK' }]);

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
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
          colors={[theme.orb1Color, 'transparent']}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.3, y: 0.3 }} end={{ x: 0.7, y: 0.7 }}
        />
      </Animated.View>
      <Animated.View
        style={[styles.orb2, {
          transform: [{ scale: orb2.interpolate({ inputRange: [0, 1], outputRange: [1, 1.3] }) }],
        }]}
      >
        <LinearGradient
          colors={[theme.orb2Color, 'transparent']}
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
            <TouchableOpacity
              style={[styles.backBtn, { backgroundColor: theme.navBtn, borderColor: theme.navBtnBorder }]}
              onPress={() => router.back()} activeOpacity={0.8}
            >
              <Ionicons name="arrow-back-outline" size={18} color={theme.navIcon} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: theme.text }]}>Settings</Text>
            <View style={styles.headerSpacer} />
          </View>
          <View style={styles.pageTitle}>
            <Text style={[styles.pageTitleText, { color: theme.text }]}>Settings</Text>
            <Text style={[styles.pageTitleSub, { color: theme.textSub }]}>Manage your account and preferences</Text>
          </View>
        </Animated.View>

        {/* Upgrade banner */}
        {!isPremium && (
          <Animated.View style={enterStyle(bannerAnim)}>
            <SectionLabel text="YOUR PLAN" color={theme.sectionLabel} />
            <TouchableOpacity style={styles.bannerWrap} onPress={() => setPaywallVisible(true)} activeOpacity={0.85}>
              <LinearGradient
                colors={['rgba(108,99,255,0.18)', 'rgba(0,212,160,0.08)']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={[styles.banner, { borderColor: theme.bannerBorder }]}
              >
                <Animated.View
                  style={[styles.bannerShine, {
                    transform: [{
                      translateX: shineAnim.interpolate({ inputRange: [0, 1], outputRange: [-W * 0.6, W * 1.6] }),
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
                    transform: [{ scale: iconScaleAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }],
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
          <SectionLabel text="ACCOUNT" color={theme.sectionLabel} />
          <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}>
            <SettingsRow icon="person-outline"        iconBg="rgba(108,99,255,0.15)" iconColor={ACCENT}    title="Account Settings"   sub="Email, password, profile info"  divider={theme.rowDivider} chevron={theme.chevron} onPress={() => router.push('/(tabs)/profile/account-settings')}       theme={theme} />
            <SettingsRow icon="shield-outline"        iconBg="rgba(0,212,160,0.15)"  iconColor={SUCCESS}   title="Privacy & Security" sub="Data and privacy controls"       divider={theme.rowDivider} chevron={theme.chevron} onPress={() => router.push('/(tabs)/profile/privacy-security')}          theme={theme} />
            <SettingsRow icon="notifications-outline" iconBg="rgba(255,149,0,0.15)"  iconColor="#FF9500"   title="Notifications"      sub="Alerts and push settings"        divider={theme.rowDivider} chevron={theme.chevron} onPress={() => router.push('/(tabs)/profile/notification-preferences')}  theme={theme} isLast />
          </View>
        </Animated.View>

        {/* Preferences section */}
        <Animated.View style={enterStyle(prefAnim)}>
          <SectionLabel text="PREFERENCES" color={theme.sectionLabel} />
          <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}>
            {/* Dark mode row */}
            <View style={[styles.row, { borderBottomWidth: 1, borderBottomColor: theme.rowDivider }]}>
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(167,139,250,0.15)' }]}>
                <Ionicons name="moon-outline" size={18} color={ALMOST} />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: theme.text }]}>Dark Mode</Text>
                <Text style={[styles.rowSub, { color: theme.textSub }]}>Switch app theme</Text>
              </View>
              <DarkToggle value={isDarkMode} onToggle={toggleTheme} theme={theme} />
            </View>
            <SettingsRow icon="language-outline" iconBg="rgba(0,200,180,0.15)" iconColor="#00C8B4" title="Language" sub="English"       divider={theme.rowDivider} chevron={theme.chevron} onPress={() => router.push('/(tabs)/profile/accessibility')} theme={theme} />
            <SettingsRow icon="cash-outline"     iconBg="rgba(80,160,255,0.15)" iconColor="#50A0FF" title="Currency" sub={currencyLabel} divider={theme.rowDivider} chevron={theme.chevron} onPress={() => router.push('/(tabs)/profile/accessibility')} theme={theme} isLast />
          </View>
        </Animated.View>

        {/* Quick actions */}
        <Animated.View style={enterStyle(quickAnim)}>
          <SectionLabel text="MORE" color={theme.sectionLabel} />
          <View style={styles.quickRow}>
            <QuickAction icon="share-social-outline"       iconBg="rgba(255,149,0,0.15)"  iconColor="#FF9500" label="Share App" onPress={handleShare}  theme={theme} />
            <QuickAction icon="star-outline"               iconBg="rgba(167,139,250,0.15)" iconColor={ALMOST}  label="Rate Us"   onPress={handleRate}   theme={theme} />
            <QuickAction icon="help-circle-outline"        iconBg="rgba(80,160,255,0.15)"  iconColor="#50A0FF" label="Support"   onPress={handleSupport} theme={theme} />
            <QuickAction icon="information-circle-outline" iconBg="rgba(0,200,180,0.15)"   iconColor="#00C8B4" label="About"     onPress={handleAbout}  theme={theme} />
          </View>
        </Animated.View>

        {/* Danger zone */}
        <Animated.View style={enterStyle(dangerAnim)}>
          <SectionLabel text="DANGER ZONE" color="rgba(255,80,80,0.5)" />
          <View style={[styles.section, { backgroundColor: theme.dangerSurface, borderColor: theme.dangerBorder }]}>
            <TouchableOpacity style={[styles.row, { borderBottomWidth: 1, borderBottomColor: theme.rowDivider }]} onPress={handleLogout} activeOpacity={0.7}>
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(255,80,80,0.12)' }]}>
                <Ionicons name="log-out-outline" size={18} color={DANGER} />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: DANGER }]}>Sign Out</Text>
                <Text style={[styles.rowSub, { color: theme.textSub }]}>Log out of your account</Text>
              </View>
              <Ionicons name="chevron-forward-outline" size={17} color="rgba(255,80,80,0.3)" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.row} onPress={handleDeleteAccount} activeOpacity={0.7}>
              <View style={[styles.iconWrap, { backgroundColor: 'rgba(255,80,80,0.08)' }]}>
                <Ionicons name="trash-outline" size={18} color="rgba(255,80,80,0.6)" />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: 'rgba(255,80,80,0.7)' }]}>Delete Account</Text>
                <Text style={[styles.rowSub, { color: theme.textSub }]}>Permanently remove your data</Text>
              </View>
              <Ionicons name="chevron-forward-outline" size={17} color="rgba(255,80,80,0.2)" />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Version */}
        <Animated.View style={enterStyle(versionAnim)}>
          <Text style={[styles.version, { color: theme.versionText }]}>
            TripFind v{APP_VERSION} · Made with ♥
          </Text>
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

function SectionLabel({ text, color }: { text: string; color: string }) {
  return <Text style={[styles.sectionLabel, { color }]}>{text}</Text>;
}

interface SettingsRowProps {
  icon: string; iconBg: string; iconColor: string;
  title: string; sub: string;
  onPress: () => void; isLast?: boolean;
  divider: string; chevron: string;
  theme: ReturnType<typeof useTheme>;
}

function SettingsRow({ icon, iconBg, iconColor, title, sub, onPress, isLast, divider, chevron, theme }: SettingsRowProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[styles.row, !isLast && { borderBottomWidth: 1, borderBottomColor: divider }]}
        onPress={onPress}
        onPressIn={() => Animated.spring(scaleAnim, { toValue: 0.99, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start()}
        activeOpacity={1}
      >
        <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
          <Ionicons name={icon as any} size={18} color={iconColor} />
        </View>
        <View style={styles.rowText}>
          <Text style={[styles.rowTitle, { color: theme.text }]}>{title}</Text>
          <Text style={[styles.rowSub, { color: theme.textSub }]}>{sub}</Text>
        </View>
        <Ionicons name="chevron-forward-outline" size={17} color={chevron} />
      </TouchableOpacity>
    </Animated.View>
  );
}

function QuickAction({ icon, iconBg, iconColor, label, onPress, theme }: {
  icon: string; iconBg: string; iconColor: string; label: string;
  onPress: () => void; theme: ReturnType<typeof useTheme>;
}) {
  return (
    <TouchableOpacity
      style={[styles.quickBtn, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}
      onPress={onPress} activeOpacity={0.75}
    >
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon as any} size={18} color={iconColor} />
      </View>
      <Text style={[styles.quickLabel, { color: theme.textSub }]}>{label}</Text>
    </TouchableOpacity>
  );
}

function DarkToggle({ value, onToggle, theme }: {
  value: boolean; onToggle: () => void; theme: ReturnType<typeof useTheme>;
}) {
  const thumbAnim = useRef(new Animated.Value(value ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(thumbAnim, { toValue: value ? 1 : 0, duration: 200, useNativeDriver: true }).start();
  }, [value]);

  return (
    <TouchableOpacity
      style={[styles.toggle, {
        backgroundColor: value ? ACCENT : theme.toggleOff,
        borderColor: value ? ACCENT : theme.toggleOff,
      }]}
      onPress={onToggle} activeOpacity={0.85}
    >
      <Animated.View
        style={[styles.toggleThumb, {
          backgroundColor: value ? '#fff' : theme.toggleThumb,
          transform: [{ translateX: thumbAnim.interpolate({ inputRange: [0, 1], outputRange: [2, 18] }) }],
        }]}
      />
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },
  orb1: { position: 'absolute', width: 260, height: 260, top: -60, right: -50, borderRadius: 130, overflow: 'hidden' },
  orb2: { position: 'absolute', width: 180, height: 180, bottom: 200, left: -30, borderRadius: 90, overflow: 'hidden' },
  scroll: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 8 },
  backBtn: { width: 36, height: 36, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  headerSpacer: { width: 36 },
  pageTitle: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 4 },
  pageTitleText: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginBottom: 4 },
  pageTitleSub: { fontSize: 14 },
  sectionLabel: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 8, fontSize: 10, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase' },
  bannerWrap: { marginHorizontal: 20, borderRadius: 20, overflow: 'hidden' },
  banner: { borderRadius: 20, borderWidth: 1, padding: 16, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 14, overflow: 'hidden', position: 'relative' },
  bannerShine: { position: 'absolute', top: 0, bottom: 0, width: '60%' },
  bannerIconWrap: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(108,99,255,0.2)', borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  bannerText: { flex: 1 },
  bannerTitle: { fontSize: 14, fontWeight: '700', color: '#fff', marginBottom: 3 },
  bannerSub: { fontSize: 12, color: 'rgba(255,255,255,0.45)' },
  section: { marginHorizontal: 20, borderRadius: 20, overflow: 'hidden', borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, paddingHorizontal: 16 },
  iconWrap: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  rowSub: { fontSize: 12 },
  toggle: { width: 44, height: 26, borderRadius: 13, borderWidth: 1, justifyContent: 'center' },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 2 },
  quickRow: { marginHorizontal: 20, flexDirection: 'row', gap: 10 },
  quickBtn: { flex: 1, padding: 14, borderRadius: 18, borderWidth: 1, flexDirection: 'column', alignItems: 'center', gap: 8 },
  quickLabel: { fontSize: 11, fontWeight: '600', textAlign: 'center' },
  version: { textAlign: 'center', fontSize: 12, marginTop: 14, marginBottom: 100 },
});
