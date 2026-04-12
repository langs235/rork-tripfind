import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bookmark, MapPin, Star, Trash2, ArrowRight, DollarSign } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { getSavedDestinations, unsaveDestination } from '@/lib/savedDestinations';
import type { SavedDestination } from '@/lib/savedDestinations';

export default function WishlistScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors, isDarkMode } = useAppSettings();
  const [destinations, setDestinations] = useState<SavedDestination[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!user) return;
    if (!silent) setLoading(true);
    const saved = await getSavedDestinations(user.id);
    setDestinations(saved);
    if (!silent) setLoading(false);
    if (silent) setRefreshing(false);
  }, [user]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    void load(true);
  }, [load]);

  useEffect(() => { void load(); }, [load]);

  const handleRemove = useCallback((dest: SavedDestination) => {
    Alert.alert('Remove destination', `Remove ${dest.name} from your wishlist?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          if (!user) return;
          await unsaveDestination(user.id, dest.id);
          setDestinations(prev => prev.filter(d => d.id !== dest.id));
        },
      },
    ]);
  }, [user]);

  const handlePlanTrip = useCallback((dest: SavedDestination) => {
    router.push({
      pathname: '/(tabs)/(trips)/trip-filters',
      params: {
        destinationName: dest.name,
        destinationCountry: dest.country,
        source: 'image',
      },
    });
  }, [router]);

  if (!loading && destinations.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <SafeAreaView style={styles.safeArea} edges={['bottom']}>
          <View style={styles.emptyWrap}>
            <Bookmark size={48} color={colors.textMuted} strokeWidth={1.5} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No saved destinations</Text>
            <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
              Tap the bookmark icon while browsing to save destinations you want to visit later.
            </Text>
            <TouchableOpacity style={styles.browseBtn} onPress={() => router.back()}>
              <Text style={styles.browseBtnText}>Browse destinations</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <FlatList
          data={destinations}
          keyExtractor={d => d.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#6B4EFF" />
          }
          renderItem={({ item: dest }) => (
            <View style={[styles.card, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.06)' : '#fff', borderColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#EEE9FF' }]}>
              {dest.image ? (
                <Image source={{ uri: dest.image }} style={styles.cardImage} />
              ) : null}
              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <View style={styles.cardTitleRow}>
                    <Text style={[styles.cardName, { color: colors.text }]}>{dest.name}</Text>
                    <View style={styles.ratingBadge}>
                      <Star size={11} color="#F59E0B" fill="#F59E0B" />
                      <Text style={styles.ratingText}>{dest.rating.toFixed(1)}</Text>
                    </View>
                  </View>
                  <View style={styles.cardMeta}>
                    <MapPin size={12} color={colors.textMuted} />
                    <Text style={[styles.metaText, { color: colors.textSecondary }]}>{dest.country}</Text>
                    <DollarSign size={12} color={colors.textMuted} />
                    <Text style={[styles.metaText, { color: colors.textSecondary }]}>{dest.priceRange}</Text>
                  </View>
                  {dest.tags.length > 0 ? (
                    <View style={styles.tags}>
                      {dest.tags.slice(0, 3).map(tag => (
                        <View key={tag} style={[styles.tag, { backgroundColor: isDarkMode ? 'rgba(107,78,255,0.2)' : '#F3F0FF' }]}>
                          <Text style={[styles.tagText, { color: '#6B4EFF' }]}>{tag}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => handleRemove(dest)}
                    activeOpacity={0.7}
                  >
                    <Trash2 size={16} color="#EF4444" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.planBtn}
                    onPress={() => handlePlanTrip(dest)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.planBtnText}>Plan trip</Text>
                    <ArrowRight size={14} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  list: { padding: 16, gap: 14, paddingBottom: 40 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  cardImage: { width: '100%', height: 160 },
  cardBody: { padding: 14, gap: 12 },
  cardTop: { gap: 6 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardName: { fontSize: 16, fontWeight: '700' },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontSize: 12, fontWeight: '600', color: '#F59E0B' },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 12 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  tagText: { fontSize: 11, fontWeight: '500' },
  cardActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  removeBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#6B4EFF',
    borderRadius: 10,
    paddingVertical: 10,
  },
  planBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  emptyBody: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  browseBtn: { backgroundColor: '#6B4EFF', paddingHorizontal: 28, paddingVertical: 13, borderRadius: 12, marginTop: 8 },
  browseBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});
