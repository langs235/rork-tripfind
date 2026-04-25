import { Stack, useRouter } from "expo-router";
import { Calendar, DollarSign, Edit2, MapPin, Search, Star, Users } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function SortingFilteringScreen() {
  const router = useRouter();
  console.log('[SortingFiltering] mounted');

  const filterPresets = [
    {
      id: 1,
      name: 'Beach Paradise',
      icon: '🏖️',
      starred: true,
      filters: [
        { label: 'Europe', value: '15', icon: MapPin },
        { label: 'Jun-Sep', value: '-', icon: Calendar },
        { label: '2 Days', value: '-', icon: Calendar },
      ],
      tags: ['Beach', 'Romantic'],
      color: '#10B981',
    },
    {
      id: 2,
      name: 'Adventure Seeker',
      icon: '⛰️',
      starred: false,
      filters: [
        { label: 'Europe', value: '10', icon: MapPin },
        { label: 'Jun-Sep', value: '-', icon: Calendar },
        { label: '4 Days', value: '-', icon: Calendar },
      ],
      tags: ['Adventure', 'Scenic'],
      color: '#10B981',
    },
    {
      id: 3,
      name: 'City Explorer',
      icon: '🌆',
      starred: true,
      filters: [
        { label: 'Europe', value: '07', icon: MapPin },
        { label: 'Jun-Sep', value: '-', icon: DollarSign },
        { label: '3 Days', value: '-', icon: Calendar },
      ],
      tags: ['Urban', 'Culture'],
      color: '#8B5CF6',
    },
    {
      id: 4,
      name: 'Mountain Retreat',
      icon: '🏔️',
      starred: true,
      filters: [
        { label: 'Europe', value: '7 Days', icon: Calendar },
        { label: 'Summer', value: '3 days', icon: Calendar },
      ],
      tags: ['Mountain'],
      color: '#F59E0B',
    },
  ];

  const categories = [
    { id: 'all', label: 'All Presets', active: true },
    { id: 'starred', label: 'Starred ⭐ [3]', active: false },
    { id: 'party', label: 'Party Vibe', active: false },
    { id: 'beach', label: 'Beach', active: false },
  ];

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Saved Filter Presets',
          headerRight: () => (
            <TouchableOpacity>
              <Search size={20} color="#374151" style={styles.searchIcon} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <View style={styles.quickActions}>
            {[
              { id: 1, icon: '🎒', label: '12' },
              { id: 2, icon: '🎊', label: '4' },
              { id: 3, icon: '🏖️', label: '7' },
              { id: 4, icon: '⏱️', label: '2' },
            ].map((action) => (
              <TouchableOpacity key={action.id} style={styles.quickActionButton}>
                <Text style={styles.quickActionIcon}>{action.icon}</Text>
                <View style={styles.quickActionBadge}>
                  <Text style={styles.quickActionBadgeText}>{action.label}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.categories}>
            {categories.map((cat) => (
              <TouchableOpacity 
                key={cat.id}
                style={[styles.categoryChip, cat.active && styles.categoryChipActive]}
              >
                <Text style={[styles.categoryText, cat.active && styles.categoryTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.presetsGrid}>
          {filterPresets.map((preset) => (
            <View key={preset.id} style={styles.presetCard}>
              <View style={styles.presetHeader}>
                <View style={[styles.presetIconContainer, { backgroundColor: `${preset.color}20` }]}>
                  <Text style={styles.presetIcon}>{preset.icon}</Text>
                </View>
                <TouchableOpacity style={styles.starButton}>
                  <Star 
                    size={18} 
                    color="#F59E0B" 
                    fill={preset.starred ? '#F59E0B' : 'none'}
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.presetName}>{preset.name}</Text>

              <View style={styles.presetFilters}>
                {preset.filters.map((filter, idx) => (
                  <View key={idx} style={styles.filterRow}>
                    <View style={styles.filterLeft}>
                      <filter.icon size={14} color="#6B7280" />
                      <Text style={styles.filterLabel}>{filter.label}</Text>
                    </View>
                    <Text style={styles.filterValue}>{filter.value}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.presetTags}>
                {preset.tags.map((tag, idx) => (
                  <View key={idx} style={styles.tagChip}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity 
                style={[styles.applyButton, { backgroundColor: preset.color }]}
                onPress={() => router.push('/(tabs)/discover')}
              >
                <Text style={styles.applyButtonText}>Apply Preset</Text>
                <Edit2 size={14} color="#fff" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.createButton} onPress={() => router.push('/(tabs)/discover/filters')}>
          <Text style={styles.createButtonText}>+ Create Preset</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  searchIcon: {
    marginRight: 16,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  quickActionButton: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  quickActionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  quickActionBadge: {
    backgroundColor: '#7C3AED',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  quickActionBadgeText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#fff',
  },
  categories: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryChip: {
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryChipActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#374151',
  },
  categoryTextActive: {
    color: '#fff',
  },
  presetsGrid: {
    padding: 16,
    gap: 16,
  },
  presetCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  presetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  presetIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetIcon: {
    fontSize: 28,
  },
  starButton: {
    padding: 4,
  },
  presetName: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  presetFilters: {
    gap: 8,
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  filterValue: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#111827',
  },
  presetTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  tagChip: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingVertical: 10,
    gap: 6,
  },
  applyButtonText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#fff',
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  createButton: {
    backgroundColor: '#7C3AED',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
  },
});
