import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useColors, SPACING, RADIUS } from '@/constants/design';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import InspireCard from '@/components/InspireCard';
import { INSPIRE_CONTENT, type InspireItem } from '@/data/inspireContent';

const VIBES = ['All', 'Beach', 'City', 'Nature', 'Romantic', 'Food', 'Adventure', 'Budget'];

export default function InspireScreen() {
  const router = useRouter();
  const colors = useColors();
  const { user } = useAuth();

  const [selectedVibe, setSelectedVibe] = useState('All');
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const savingRef = React.useRef<string | null>(null);

  const filtered = selectedVibe === 'All'
    ? INSPIRE_CONTENT
    : INSPIRE_CONTENT.filter(item =>
        item.vibe_tags.some(t => t.toLowerCase() === selectedVibe.toLowerCase())
      );

  const handleCheck = useCallback((item: InspireItem) => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!user) {
      router.push('/(tabs)/(trips)/auth-wall');
      return;
    }
    router.push({
      pathname: '/(tabs)/(trips)/location-confirm',
      params: {
        mediaId: '',
        detectedPlace: `${item.destination_name}, ${item.country}`,
        detectionStatus: 'confirmed',
        alternatives: '[]',
        reasoning: '',
      },
    });
  }, [user, router]);

  const handleSave = useCallback(async (item: InspireItem) => {
    if (savingRef.current) return;
    if (savedIds.has(item.id)) return;

    if (!user) {
      Alert.alert('Sign in to save', 'Create an account to save trips to your Dreams.');
      return;
    }

    savingRef.current = item.id;
    try {
      const { error } = await supabase.from('clusters').insert({
        user_id: user.id,
        destination_name: item.destination_name,
        destination_country: item.country,
        destination_emoji: null,
      });

      if (error) {
        console.warn('[Inspire] save error:', error.message);
      } else {
        if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setSavedIds(prev => new Set([...prev, item.id]));
        Alert.alert('Saved to Dreams', `${item.destination_name} added to your Trips.`);
      }
    } finally {
      savingRef.current = null;
    }
  }, [user, savedIds]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Inspire</Text>
            <Text style={[styles.sub, { color: colors.textSecondary }]}>
              See something you like — check it.
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.closeBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => router.back()}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <X size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Vibe filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.vibesScroll}
          contentContainerStyle={styles.vibesContent}
        >
          {VIBES.map(vibe => {
            const active = vibe === selectedVibe;
            return (
              <TouchableOpacity
                key={vibe}
                style={[
                  styles.vibeChip,
                  {
                    backgroundColor: active ? colors.accent : colors.surface,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
                onPress={() => setSelectedVibe(vibe)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.vibeText,
                    { color: active ? '#fff' : colors.textSecondary },
                  ]}
                >
                  {vibe}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Feed */}
        <ScrollView
          style={styles.feed}
          contentContainerStyle={styles.feedContent}
          showsVerticalScrollIndicator={false}
        >
          {filtered.map(item => (
            <InspireCard
              key={item.id}
              item={item}
              onCheck={handleCheck}
              onSave={handleSave}
            />
          ))}

          {/* License note */}
          <Text style={[styles.licenseNote, { color: colors.textMuted }]}>
            Photos from Pexels · Free to use
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.8, marginBottom: 2 },
  sub: { fontSize: 14 },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginTop: 2,
  },
  vibesScroll: { flexGrow: 0 },
  vibesContent: {
    paddingHorizontal: SPACING.xxl,
    gap: SPACING.sm,
    paddingBottom: SPACING.lg,
  },
  vibeChip: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  vibeText: { fontSize: 13, fontWeight: '600' },
  feed: { flex: 1 },
  feedContent: {
    paddingHorizontal: SPACING.xxl,
    gap: SPACING.lg,
    paddingBottom: SPACING.huge + SPACING.xxl,
    alignItems: 'center',
  },
  licenseNote: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
});
