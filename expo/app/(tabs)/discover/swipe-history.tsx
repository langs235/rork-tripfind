import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Heart, X, BookmarkCheck, Ticket, Clock } from 'lucide-react-native';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import type { UserAction } from '@/contexts/UserPreferencesContext';

const ACTION_META: Record<UserAction['type'], { label: string; color: string; Icon: any }> = {
  swipe_right: { label: 'Liked',   color: '#10B981', Icon: Heart },
  swipe_left:  { label: 'Passed',  color: '#EF4444', Icon: X },
  save:        { label: 'Saved',   color: '#6B4EFF', Icon: BookmarkCheck },
  book:        { label: 'Booked',  color: '#F59E0B', Icon: Ticket },
  view:        { label: 'Viewed',  color: '#6B7280', Icon: Clock },
};

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function SwipeHistoryScreen() {
  const { colors, isDarkMode } = useAppSettings();
  const { userActions, clearActions } = useUserPreferences();
  const router = useRouter();

  // Most recent first
  const sorted = [...userActions].reverse();

  if (sorted.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <SafeAreaView style={styles.center} edges={['bottom']}>
          <Heart size={48} color={colors.textMuted} strokeWidth={1.5} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No swipe history yet</Text>
          <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
            Start swiping destinations in the discover feed and your activity will appear here.
          </Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>Go to Discover</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <FlatList
          data={sorted}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <TouchableOpacity
              style={[styles.clearBtn, { borderColor: isDarkMode ? 'rgba(255,255,255,0.15)' : '#E5E7EB' }]}
              onPress={clearActions}
            >
              <Text style={[styles.clearBtnText, { color: colors.textSecondary }]}>Clear history</Text>
            </TouchableOpacity>
          }
          renderItem={({ item: action }) => {
            const meta = ACTION_META[action.type];
            const { Icon } = meta;
            return (
              <View style={[styles.row, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#fff', borderColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F0EEFF' }]}>
                <View style={[styles.iconWrap, { backgroundColor: meta.color + '20' }]}>
                  <Icon size={16} color={meta.color} fill={action.type === 'swipe_right' ? meta.color : 'transparent'} />
                </View>
                <View style={styles.rowContent}>
                  <Text style={[styles.destId, { color: colors.text }]} numberOfLines={1}>
                    {action.destinationId}
                  </Text>
                  {action.destinationTags.length > 0 && (
                    <View style={styles.tags}>
                      {action.destinationTags.slice(0, 3).map(tag => (
                        <View key={tag} style={[styles.tag, { backgroundColor: isDarkMode ? 'rgba(107,78,255,0.15)' : '#F3F0FF' }]}>
                          <Text style={[styles.tagText, { color: '#6B4EFF' }]}>{tag}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
                <View style={styles.rowRight}>
                  <Text style={[styles.actionLabel, { color: meta.color }]}>{meta.label}</Text>
                  <Text style={[styles.timeAgo, { color: colors.textMuted }]}>{timeAgo(action.timestamp)}</Text>
                </View>
              </View>
            );
          }}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  emptyBody: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  backBtn: { backgroundColor: '#6B4EFF', paddingHorizontal: 28, paddingVertical: 13, borderRadius: 12 },
  backBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  list: { padding: 16, gap: 10, paddingBottom: 40 },
  clearBtn: { alignSelf: 'flex-end', borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 4 },
  clearBtnText: { fontSize: 12 },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, borderRadius: 12, borderWidth: 1,
  },
  iconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  rowContent: { flex: 1, gap: 4 },
  destId: { fontSize: 14, fontWeight: '600' },
  tags: { flexDirection: 'row', gap: 4, flexWrap: 'wrap' },
  tag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  tagText: { fontSize: 10, fontWeight: '500' },
  rowRight: { alignItems: 'flex-end', gap: 2 },
  actionLabel: { fontSize: 12, fontWeight: '600' },
  timeAgo: { fontSize: 11 },
});
