import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';

const LABEL_COLOR = '#F0EEFF';
const STAT_LABEL_COLOR = 'rgba(167,139,250,0.6)';
const AVATAR_BG = 'rgba(108,99,255,0.15)';
const AVATAR_BORDER = 'rgba(108,99,255,0.3)';
const CHEVRON_COLOR = 'rgba(108,99,255,0.45)';
const SIGN_OUT_BG = 'rgba(255,59,48,0.08)';
const SIGN_OUT_BORDER = 'rgba(255,59,48,0.2)';
const SIGN_OUT_TEXT = 'rgba(255,59,48,0.8)';
const FREE_BADGE_BG = 'rgba(255,255,255,0.06)';
const FREE_BADGE_TEXT = 'rgba(255,255,255,0.4)';
const FREE_BADGE_BORDER = 'rgba(255,255,255,0.1)';
const PAID_BADGE_BG = 'rgba(108,99,255,0.15)';
const PAID_BADGE_BORDER = 'rgba(108,99,255,0.3)';

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function getInitials(fullName: string | undefined, email: string | undefined): string {
  if (fullName?.trim()) {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    if (parts[0]) return parts[0][0].toUpperCase();
  }
  if (email) return email[0].toUpperCase();
  return '?';
}

const SETTINGS_ITEMS: { key: string; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { key: 'edit-profile',  label: 'Edit Profile',        icon: 'person-outline' },
  { key: 'notifications', label: 'Notifications',        icon: 'notifications-outline' },
  { key: 'subscription',  label: 'Manage Subscription',  icon: 'card-outline' },
  { key: 'privacy',       label: 'Privacy & Data',       icon: 'shield-outline' },
  { key: 'support',       label: 'Help & Support',       icon: 'help-circle-outline' },
];

interface UsageData {
  detections_used: number;
  trips_generated: number;
  reality_checks_used: number;
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { theme } = useTheme();
  const [tier, setTier] = useState<string>('free');
  const [usage, setUsage] = useState<UsageData>({ detections_used: 0, trips_generated: 0, reality_checks_used: 0 });
  const [usageLoading, setUsageLoading] = useState(true);

  const orb1Anim = useRef(new Animated.Value(0)).current;
  const orb2Anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop1 = Animated.loop(
      Animated.sequence([
        Animated.timing(orb1Anim, { toValue: 1, duration: 8000, useNativeDriver: true }),
        Animated.timing(orb1Anim, { toValue: 0, duration: 8000, useNativeDriver: true }),
      ]),
    );
    const loop2 = Animated.loop(
      Animated.sequence([
        Animated.timing(orb2Anim, { toValue: 1, duration: 10000, useNativeDriver: true }),
        Animated.timing(orb2Anim, { toValue: 0, duration: 10000, useNativeDriver: true }),
      ]),
    );
    loop1.start();
    loop2.start();
    return () => { loop1.stop(); loop2.stop(); };
  }, [orb1Anim, orb2Anim]);

  const orb1TranslateY = orb1Anim.interpolate({ inputRange: [0, 1], outputRange: [0, -20] });
  const orb2TranslateY = orb2Anim.interpolate({ inputRange: [0, 1], outputRange: [0, 20] });

  useEffect(() => {
    if (!user?.id) return;
    void (async () => {
      const [subResult, usageResult] = await Promise.all([
        supabase
          .from('user_subscriptions')
          .select('tier')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('user_monthly_usage')
          .select('detections_used, trips_generated, reality_checks_used')
          .eq('user_id', user.id)
          .eq('usage_month', getCurrentMonth())
          .maybeSingle(),
      ]);
      setTier((subResult.data?.tier as string) ?? 'free');
      setUsage({
        detections_used:     (usageResult.data?.detections_used     as number) ?? 0,
        trips_generated:     (usageResult.data?.trips_generated     as number) ?? 0,
        reality_checks_used: (usageResult.data?.reality_checks_used as number) ?? 0,
      });
      setUsageLoading(false);
    })();
  }, [user?.id]);

  const handleSignOut = useCallback(async () => {
    await supabase.auth.signOut();
    router.replace('/(tabs)/find');
  }, [router]);

  const isPaid = tier !== 'free';
  const initials = getInitials(user?.fullName, user?.email);
  const displayName = user?.fullName?.trim() || user?.email || '';
  const tierLabel = isPaid ? tier.charAt(0).toUpperCase() + tier.slice(1) : 'Free';

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Animated.View style={[styles.orb1, { transform: [{ translateY: orb1TranslateY }] }]} />
      <Animated.View style={[styles.orb2, { transform: [{ translateY: orb2TranslateY }] }]} />

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Back button */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={theme.textPrimary} />
        </TouchableOpacity>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          {/* ── Header ── */}
          <View style={styles.header}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <Text style={styles.displayName} numberOfLines={1}>{displayName}</Text>
            <View style={[
              styles.tierBadge,
              isPaid
                ? { backgroundColor: PAID_BADGE_BG, borderColor: PAID_BADGE_BORDER }
                : { backgroundColor: FREE_BADGE_BG, borderColor: FREE_BADGE_BORDER },
            ]}>
              <Text style={[styles.tierText, { color: isPaid ? theme.accent : FREE_BADGE_TEXT }]}>
                {tierLabel}
              </Text>
            </View>
          </View>

          {/* ── Usage Stats ── */}
          <View style={[styles.statsCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            {usageLoading ? (
              <ActivityIndicator color={theme.accent} style={{ flex: 1 }} />
            ) : (
              <>
                <StatItem label="Detections" value={usage.detections_used} />
                <View style={[styles.statDivider, { backgroundColor: theme.dividerLine }]} />
                <StatItem label="Trips" value={usage.trips_generated} />
                <View style={[styles.statDivider, { backgroundColor: theme.dividerLine }]} />
                <StatItem label="Checks" value={usage.reality_checks_used} />
              </>
            )}
          </View>

          {/* ── Settings ── */}
          <View style={[styles.settingsCard, { borderColor: theme.cardBorder }]}>
            {SETTINGS_ITEMS.map((item, index) => (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.settingsRow,
                  { backgroundColor: theme.settingsBg },
                  index < SETTINGS_ITEMS.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: theme.settingsBorder,
                  },
                ]}
                onPress={() => router.push(`/(tabs)/hub/${item.key}` as never)}
                activeOpacity={0.7}
              >
                <View style={styles.settingsLeft}>
                  <Ionicons name={item.icon} size={20} color={theme.accent} />
                  <Text style={styles.settingsLabel}>{item.label}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={CHEVRON_COLOR} />
              </TouchableOpacity>
            ))}
          </View>

          {/* ── Sign Out ── */}
          <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut} activeOpacity={0.7}>
            <Text style={styles.signOutText}>Sign out</Text>
          </TouchableOpacity>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function StatItem({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1 },
  safeArea:      { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 48 },

  orb1: {
    position: 'absolute', top: -60, right: -60,
    width: 280, height: 280, borderRadius: 140,
    backgroundColor: 'rgba(108,99,255,0.10)',
  },
  orb2: {
    position: 'absolute', bottom: 100, left: -80,
    width: 240, height: 240, borderRadius: 120,
    backgroundColor: 'rgba(0,212,160,0.06)',
  },

  backBtn:     { padding: 16, alignSelf: 'flex-start' },

  // Header
  header:      { alignItems: 'center', paddingTop: 8, paddingBottom: 28 },
  avatar: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: AVATAR_BG, borderWidth: 1, borderColor: AVATAR_BORDER,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatarText:  { color: '#6C63FF', fontSize: 22, fontWeight: '700' },
  displayName: { color: LABEL_COLOR, fontSize: 16, fontWeight: '700', marginBottom: 8 },
  tierBadge:   { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  tierText:    { fontSize: 12, fontWeight: '600' },

  // Stats
  statsCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, borderWidth: 1,
    paddingVertical: 20, marginBottom: 16, minHeight: 80,
  },
  statItem:    { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: 32 },
  statValue:   { color: LABEL_COLOR, fontSize: 22, fontWeight: '700', marginBottom: 4 },
  statLabel:   { color: STAT_LABEL_COLOR, fontSize: 11, fontWeight: '500' },

  // Settings
  settingsCard:  { borderRadius: 16, overflow: 'hidden', marginBottom: 20, borderWidth: 1 },
  settingsRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 16,
  },
  settingsLeft:  { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingsLabel: { color: LABEL_COLOR, fontSize: 15, fontWeight: '500' },

  // Sign out
  signOutButton: {
    backgroundColor: SIGN_OUT_BG, borderWidth: 1, borderColor: SIGN_OUT_BORDER,
    borderRadius: 14, paddingVertical: 15, alignItems: 'center',
  },
  signOutText: { color: SIGN_OUT_TEXT, fontSize: 15, fontWeight: '600' },
});
