import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Search,
  Plus,
  Filter,
  Grid3X3,
  List,
  Calendar,
  DollarSign,
  Users,
  Star,
  ChevronDown,
  Heart,
  MoreHorizontal,
  X,
  ThumbsUp,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');
const cardWidth = width > 700 ? (width - 80) / 3 : width > 500 ? (width - 60) / 2 : width - 40;

interface Trip {
  id: string;
  title: string;
  image: string;
  status: 'Planning' | 'Confirmed' | 'Completed' | 'Exploring';
  date: string;
  budget: string;
  travelers?: number;
  rating?: number;
  reviewCount?: number;
  description?: string;
  tags?: string[];
  savedTime?: string;
  actionLabel: string;
  actionVariant: 'primary' | 'secondary' | 'outline';
  checklistProgress?: { done: number; total: number };
  creator?: { name: string; avatar: string };
  likeCount?: number;
}

const FILTER_TABS = ['All Trips', 'Exploring', 'Planned', 'Booked', 'Past'];

const QUICK_FILTERS = [
  { id: 'upcoming', label: 'Upcoming trips', active: true },
  { id: 'budget', label: 'Budget friendly', active: false },
  { id: 'solo', label: 'Solo travel', active: false },
  { id: 'group', label: 'Group trips', active: false },
  { id: 'weekend', label: 'Weekend getaway', active: false },
  { id: 'long', label: 'Long vacation', active: false },
  { id: 'bucket', label: 'Bucket list', active: false },
];

const TRIPS_DATA: Trip[] = [
  {
    id: '1',
    title: 'Tokyo Adventure',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    status: 'Planning',
    date: 'Jun 15-25, 2024',
    budget: '$3,500',
    travelers: 2,
    savedTime: 'Saved 3 days ago',
    description: 'Explore ancient temples, modern tech hubs, and traditional food scene in Japan\'s vibrant capital.',
    actionLabel: 'Plan Trip',
    actionVariant: 'primary',
  },
  {
    id: '2',
    title: 'Santorini Getaway',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
    status: 'Planning',
    date: 'Jul 1-10, 2024',
    budget: '$4,200',
    savedTime: 'Planned for...',
    tags: ['Beach', 'Romantic'],
    actionLabel: 'Continue Planning',
    actionVariant: 'secondary',
  },
  {
    id: '3',
    title: 'Bali Retreat',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    status: 'Confirmed',
    date: 'Aug 5-15, 2024',
    budget: '$3,000',
    checklistProgress: { done: 8, total: 12 },
    tags: ['Wellness', 'Nature', 'Spiritual'],
    actionLabel: 'View Itinerary',
    actionVariant: 'secondary',
    creator: { name: 'Mia Rodriguez', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' },
  },
  {
    id: '4',
    title: 'Paris Romance',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
    status: 'Completed',
    date: 'May 10-15, 2024',
    budget: '$3,800',
    rating: 4.8,
    reviewCount: 12,
    description: 'An unforgettable romantic getaway through the City of Light exploring famous landmarks.',
    tags: ['City', 'Culture'],
    actionLabel: 'View Memories',
    actionVariant: 'primary',
    likeCount: 37,
  },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Planning':
      return { bg: '#EEF2FF', text: '#4F46E5' };
    case 'Confirmed':
      return { bg: '#ECFDF5', text: '#059669' };
    case 'Completed':
      return { bg: '#F3F4F6', text: '#6B7280' };
    case 'Exploring':
      return { bg: '#FEF3C7', text: '#D97706' };
    default:
      return { bg: '#F3F4F6', text: '#6B7280' };
  }
};

const getActionButtonStyle = (variant: string) => {
  switch (variant) {
    case 'primary':
      return { bg: '#4F46E5', text: '#FFFFFF' };
    case 'secondary':
      return { bg: '#4F46E5', text: '#FFFFFF' };
    case 'outline':
      return { bg: 'transparent', text: '#4F46E5', border: '#4F46E5' };
    default:
      return { bg: '#4F46E5', text: '#FFFFFF' };
  }
};

export default function TripsFiltersScreen() {
  const [activeFilter, setActiveFilter] = useState('All Trips');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(true);
  const [quickFilters, setQuickFilters] = useState(QUICK_FILTERS);

  const toggleQuickFilter = (id: string) => {
    setQuickFilters(prev =>
      prev.map(f => f.id === id ? { ...f, active: !f.active } : f)
    );
  };

  const renderTripCard = (trip: Trip) => {
    const statusColor = getStatusColor(trip.status);
    const actionStyle = getActionButtonStyle(trip.actionVariant);

    return (
      <View key={trip.id} style={styles.tripCard}>
        <View style={styles.cardImageContainer}>
          <Image source={{ uri: trip.image }} style={styles.cardImage} />
          <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
            <Text style={[styles.statusText, { color: statusColor.text }]}>{trip.status}</Text>
          </View>
          <TouchableOpacity style={styles.heartButton}>
            <Heart size={18} color="#FFFFFF" fill="#FFFFFF" />
          </TouchableOpacity>
          {trip.creator && (
            <View style={styles.creatorBadge}>
              <Image source={{ uri: trip.creator.avatar }} style={styles.creatorAvatar} />
              <Text style={styles.creatorName}>{trip.creator.name}</Text>
            </View>
          )}
        </View>

        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={styles.tripTitle} numberOfLines={1}>{trip.title}</Text>
            {trip.rating && (
              <View style={styles.ratingContainer}>
                <Star size={14} color="#FBBF24" fill="#FBBF24" />
                <Text style={styles.ratingText}>{trip.rating}</Text>
              </View>
            )}
            {trip.savedTime && !trip.rating && (
              <Text style={styles.savedTime}>{trip.savedTime}</Text>
            )}
          </View>

          <View style={styles.tripMeta}>
            <View style={styles.metaItem}>
              <Calendar size={12} color="#6B7280" />
              <Text style={styles.metaText}>{trip.date}</Text>
            </View>
            <View style={styles.metaItem}>
              <DollarSign size={12} color="#6B7280" />
              <Text style={styles.metaText}>{trip.budget}</Text>
            </View>
            {trip.travelers && (
              <View style={styles.metaItem}>
                <Users size={12} color="#6B7280" />
                <Text style={styles.metaText}>{trip.travelers} travelers</Text>
              </View>
            )}
          </View>

          {trip.checklistProgress && (
            <View style={styles.checklistContainer}>
              <View style={styles.checklistHeader}>
                <Text style={styles.checklistLabel}>Checklist progress</Text>
                <Text style={styles.checklistCount}>{trip.checklistProgress.done}/{trip.checklistProgress.total}</Text>
              </View>
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${(trip.checklistProgress.done / trip.checklistProgress.total) * 100}%` },
                  ]}
                />
              </View>
            </View>
          )}

          {trip.description && (
            <Text style={styles.tripDescription} numberOfLines={2}>{trip.description}</Text>
          )}

          {trip.tags && (
            <View style={styles.tagsContainer}>
              {trip.tags.map((tag, idx) => (
                <View key={idx} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}

          {trip.likeCount && (
            <View style={styles.likeBanner}>
              <ThumbsUp size={14} color="#4F46E5" />
              <Text style={styles.likeText}>{trip.likeCount} users liked this trip</Text>
            </View>
          )}

          <View style={styles.cardActions}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                { backgroundColor: actionStyle.bg },
                actionStyle.border ? { borderWidth: 1, borderColor: actionStyle.border } : null,
              ]}
            >
              <Text style={[styles.actionButtonText, { color: actionStyle.text }]}>
                {trip.actionLabel}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.moreButton}>
              <MoreHorizontal size={20} color="#9CA3AF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.pageTitle}>My Trips</Text>
            <Text style={styles.pageSubtitle}>Plan and manage your adventures</Text>
          </View>
          <TouchableOpacity style={styles.saveNewButton}>
            <Plus size={18} color="#FFFFFF" />
            <Text style={styles.saveNewText}>New Trip</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={18} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search trips..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        <View style={styles.filtersRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterTabs}>
            {FILTER_TABS.map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.filterTab, activeFilter === tab && styles.filterTabActive]}
                onPress={() => setActiveFilter(tab)}
              >
                <Text style={[styles.filterTabText, activeFilter === tab && styles.filterTabTextActive]}>
                  {tab}
                </Text>
                {tab !== 'All Trips' && (
                  <View style={[styles.filterCount, activeFilter === tab && styles.filterCountActive]}>
                    <Text style={[styles.filterCountText, activeFilter === tab && styles.filterCountTextActive]}>
                      {tab === 'Exploring' ? '16' : tab === 'Planned' ? '5' : tab === 'Booked' ? '2' : '8'}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {showFilters && (
          <View style={styles.filterPanel}>
            <View style={styles.filterPanelHeader}>
              <Text style={styles.filterPanelTitle}>Sort & Filter</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.dropdownsRow}>
              <View style={styles.dropdown}>
                <Text style={styles.dropdownLabel}>Date Range</Text>
                <TouchableOpacity style={styles.dropdownButton}>
                  <Text style={styles.dropdownValue}>Any Date</Text>
                  <ChevronDown size={16} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.dropdown}>
                <Text style={styles.dropdownLabel}>Budget Range</Text>
                <TouchableOpacity style={styles.dropdownButton}>
                  <Text style={styles.dropdownValue}>Any Budget</Text>
                  <ChevronDown size={16} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.dropdown}>
                <Text style={styles.dropdownLabel}>Trip Type</Text>
                <TouchableOpacity style={styles.dropdownButton}>
                  <Text style={styles.dropdownValue}>All Types</Text>
                  <ChevronDown size={16} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.dropdown}>
                <Text style={styles.dropdownLabel}>Sort By</Text>
                <TouchableOpacity style={styles.dropdownButton}>
                  <Text style={styles.dropdownValue}>Date Added (Newest)</Text>
                  <ChevronDown size={16} color="#6B7280" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.quickFiltersSection}>
              <Text style={styles.quickFiltersLabel}>Quick Filters</Text>
              <View style={styles.quickFiltersRow}>
                {quickFilters.map((filter) => (
                  <TouchableOpacity
                    key={filter.id}
                    style={[styles.quickFilterChip, filter.active && styles.quickFilterChipActive]}
                    onPress={() => toggleQuickFilter(filter.id)}
                  >
                    <Text style={[styles.quickFilterText, filter.active && styles.quickFilterTextActive]}>
                      {filter.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.filterPanelFooter}>
              <Text style={styles.resultsCount}>54 trips found</Text>
              <TouchableOpacity>
                <Text style={styles.clearAllText}>Clear all</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.sortRow}>
          <View style={styles.viewToggle}>
            <TouchableOpacity style={styles.filterIconButton} onPress={() => setShowFilters(!showFilters)}>
              <Filter size={18} color={showFilters ? '#4F46E5' : '#6B7280'} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.viewButton, viewMode === 'grid' && styles.viewButtonActive]}
              onPress={() => setViewMode('grid')}
            >
              <Grid3X3 size={18} color={viewMode === 'grid' ? '#4F46E5' : '#9CA3AF'} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.viewButton, viewMode === 'list' && styles.viewButtonActive]}
              onPress={() => setViewMode('list')}
            >
              <List size={18} color={viewMode === 'list' ? '#4F46E5' : '#9CA3AF'} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tripsGrid}>
          {TRIPS_DATA.map(renderTripCard)}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#1F2937',
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  saveNewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4F46E5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  saveNewText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600' as const,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
  },
  filtersRow: {
    paddingLeft: 20,
    marginBottom: 12,
  },
  filterTabs: {
    flexDirection: 'row',
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterTabActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  filterTabText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  filterCount: {
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 6,
  },
  filterCountActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  filterCountText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  filterCountTextActive: {
    color: '#FFFFFF',
  },
  filterPanel: {
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterPanelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  filterPanelTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1F2937',
  },
  dropdownsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  dropdown: {
    minWidth: 140,
    flex: 1,
  },
  dropdownLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 6,
    fontWeight: '500' as const,
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  dropdownValue: {
    fontSize: 13,
    color: '#1F2937',
  },
  quickFiltersSection: {
    marginBottom: 16,
  },
  quickFiltersLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 10,
    fontWeight: '500' as const,
  },
  quickFiltersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickFilterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  quickFilterChipActive: {
    backgroundColor: '#EEF2FF',
    borderColor: '#4F46E5',
  },
  quickFilterText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  quickFilterTextActive: {
    color: '#4F46E5',
  },
  filterPanelFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  resultsCount: {
    fontSize: 13,
    color: '#6B7280',
  },
  clearAllText: {
    fontSize: 13,
    color: '#4F46E5',
    fontWeight: '500' as const,
  },
  sortRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  viewToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  filterIconButton: {
    padding: 8,
    marginRight: 8,
  },
  viewButton: {
    padding: 8,
    borderRadius: 6,
  },
  viewButtonActive: {
    backgroundColor: '#EEF2FF',
  },
  tripsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 16,
    paddingBottom: 100,
  },
  tripCard: {
    width: cardWidth,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardImageContainer: {
    position: 'relative',
    height: 140,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  statusBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  heartButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  creatorBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  creatorAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  creatorName: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '500' as const,
  },
  cardContent: {
    padding: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tripTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#1F2937',
    flex: 1,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#1F2937',
  },
  savedTime: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  tripMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#6B7280',
  },
  checklistContainer: {
    marginBottom: 10,
  },
  checklistHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  checklistLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  checklistCount: {
    fontSize: 12,
    color: '#4F46E5',
    fontWeight: '600' as const,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4F46E5',
    borderRadius: 2,
  },
  tripDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 10,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  tag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  likeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  likeText: {
    fontSize: 12,
    color: '#4F46E5',
    fontWeight: '500' as const,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
  },
  moreButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
