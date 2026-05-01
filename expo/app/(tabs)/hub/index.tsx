import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Users, User, Plus } from 'lucide-react-native';
import { useColors, SPACING, RADIUS } from '@/constants/design';
import { useAuth } from '@/contexts/AuthContext';

export default function HubScreen() {
  const colors = useColors();
  const router = useRouter();
  const { user } = useAuth();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Hub</Text>
          <TouchableOpacity
            style={[styles.profileBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => router.push('/(tabs)/profile')}
            activeOpacity={0.7}
          >
            <User size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Empty state */}
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.accent + '18' }]}>
            <Users size={32} color={colors.accent} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Decide with friends</Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            Create a group, share checked trips, and vote together. The app finds your best match.
          </Text>
          <TouchableOpacity
            style={[styles.createBtn, { backgroundColor: colors.accent }]}
            activeOpacity={0.8}
            onPress={() => {
              // Groups coming in Phase 6
            }}
          >
            <Plus size={16} color={colors.textPrimary} />
            <Text style={[styles.createBtnText, { color: colors.textPrimary }]}>Create a group</Text>
          </TouchableOpacity>
        </View>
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
    alignItems: 'center',
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.8 },
  profileBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxxl,
    paddingBottom: SPACING.huge,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  emptyTitle: { fontSize: 20, fontWeight: '700', marginBottom: SPACING.sm, textAlign: 'center' },
  emptySub: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: SPACING.xl },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
  },
  createBtnText: { fontSize: 15, fontWeight: '600' },
});
