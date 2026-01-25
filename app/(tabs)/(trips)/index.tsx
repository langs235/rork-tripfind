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
import { useRouter } from 'expo-router';
import {
  Search,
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
  Plus,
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
}

const FILTER_TABS = ['All Trips', 'Exploring', 'Planned', 'Booked', 'Past'];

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
  },
  {
    id: '5',
    title: 'NYC Weekend',
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800',
    status: 'Exploring',
    date: 'TBD',
    budget: '$800',
    savedTime: '1 hour ago',
    description: 'Quick city break exploring Broadway shows, Central Park, and iconic NYC food scene.',
    actionLabel: 'Plan Trip',
    actionVariant: 'outline',
  },
  {
    id: '6',
    title: 'Iceland Northern Lights',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800',
    status: 'Exploring',
    date: 'TBD',
    budget: '$4,500',
    savedTime: 'Planned for Dec...',
    tags: ['Adventure', 'Nature'],
    actionLabel: 'Plan Trip',
    actionVariant: 'outline',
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

export default function TripsScreen() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState('All Trips');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredTrips = TRIPS_DATA.filter((trip) => {
    if (activeFilter === 'All Trips') return true;
    if (activeFilter === 'Exploring') return trip.status === 'Exploring';
    if (activeFilter === 'Planned') return trip.status === 'Planning';
    if (activeFilter === 'Booked') return trip.status === 'Confirmed';
    if (activeFilter === 'Past') return trip.status === 'Completed';
    return true;
  });

  const handleTripPress = (tripId: string) => {
    router.push(`/(tabs)/(trips)/${tripId}`);
  };

  const renderTripCard = (trip: Trip) => {
    const statusColor = getStatusColor(trip.status);
    const actionStyle = getActionButtonStyle(trip.actionVariant);

    return (
      <TouchableOpacity 
        key={trip.id} 
        style={styles.tripCard}
        onPress={() => handleTripPress(trip.id)}
        activeOpacity={0.9}
      >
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
            {trip.savedTime && (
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
      </TouchableOpacity>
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
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => router.push('/(tabs)/(trips)/planner')}
          >
            <Plus size={22} color="#FFFFFF" />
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
                      {tab === 'Exploring' ? '2' : tab === 'Planned' ? '2' : tab === 'Booked' ? '1' : '1'}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.sortRow}>
          <TouchableOpacity style={styles.sortButton}>
            <Text style={styles.sortLabel}>Sort by Date Added</Text>
            <ChevronDown size={16} color="#6B7280" />
          </TouchableOpacity>
          <View style={styles.viewToggle}>
            <TouchableOpacity style={styles.filterIconButton}>
              <Filter size={18} color="#6B7280" />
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
          {filteredTrips.map(renderTripCard)}
        </View>

        {filteredTrips.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No trips found</Text>
            <Text style={styles.emptySubtitle}>Try adjusting your filters or start planning a new adventure</Text>
          </View>
        )}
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
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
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
  sortRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sortLabel: {
    fontSize: 14,
    color: '#6B7280',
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
  emptyState: {
    paddingHorizontal: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});
