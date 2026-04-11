import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, TextInput, Dimensions, ActivityIndicator, RefreshControl, Modal, Animated, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect, useCallback, useRef, memo } from "react";
import {
  Search, Plus, Calendar, MapPin, DollarSign, ChevronDown,
  Grid3X3, List, Filter, ArrowUpDown, X, Check,
  Compass, ClipboardList, Ticket, History, Tag, RefreshCw,
  ChevronRight, MoreHorizontal, Heart
} from "lucide-react-native";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { getDestinationImage } from "@/lib/destinationImage";
import { getSavedTripIds, toggleSavedTrip } from "@/lib/savedTrips";
import { getTripStatuses, setTripStatus } from "@/lib/tripStatus";

const { width } = Dimensions.get("window");

type TripStatus = 'exploring' | 'planned' | 'booked' | 'past';
type SortOption = 'date' | 'price' | 'name';
type ViewMode = 'list' | 'grid';

interface SavedTrip {
  id: string;
  title: string;
  destination: string;
  image: string;
  startDate: string;
  endDate: string;
  price: number;
  status: TripStatus;
  tags: string[];
  isFavorite: boolean;
  daysCount: number;
  matchScore?: number;
}

const STATUS_CONFIG: Record<TripStatus, { label: string; color: string; bgColor: string; icon: any }> = {
  exploring: { label: 'Exploring', color: '#3B82F6', bgColor: '#EFF6FF', icon: Compass },
  planned: { label: 'Planned', color: '#F59E0B', bgColor: '#FFFBEB', icon: ClipboardList },
  booked: { label: 'Booked', color: '#10B981', bgColor: '#ECFDF5', icon: Ticket },
  past: { label: 'Past', color: '#6B7280', bgColor: '#F3F4F6', icon: History },
};

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'date', label: 'Date' },
  { value: 'price', label: 'Price' },
  { value: 'name', label: 'Destination' },
];

const ALL_TAGS = ['Beach', 'Adventure', 'Culture', 'Romantic', 'Family', 'Solo', 'Budget', 'Luxury'];

const _MOCK_SAVED_TRIPS: SavedTrip[] = [
  {
    id: '1',
    title: 'Bali Paradise Escape',
    destination: 'Bali, Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&h=600&fit=crop',
    startDate: '2024-03-15',
    endDate: '2024-03-25',
    price: 2400,
    status: 'booked',
    tags: ['Beach', 'Culture', 'Romantic'],
    isFavorite: true,
    daysCount: 10,
    matchScore: 95,
  },
  {
    id: '2',
    title: 'Swiss Alps Adventure',
    destination: 'Switzerland',
    image: 'https://images.unsplash.com/photo-1531310197839-ccf54634509e?w=800&h=600&fit=crop',
    startDate: '2024-04-10',
    endDate: '2024-04-17',
    price: 3500,
    status: 'planned',
    tags: ['Adventure', 'Luxury'],
    isFavorite: false,
    daysCount: 7,
    matchScore: 88,
  },
  {
    id: '3',
    title: 'Tokyo Cultural Journey',
    destination: 'Tokyo, Japan',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&h=600&fit=crop',
    startDate: '2024-05-01',
    endDate: '2024-05-08',
    price: 2800,
    status: 'exploring',
    tags: ['Culture', 'Solo', 'Adventure'],
    isFavorite: true,
    daysCount: 7,
    matchScore: 92,
  },
  {
    id: '4',
    title: 'Santorini Dreams',
    destination: 'Santorini, Greece',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800&h=600&fit=crop',
    startDate: '2023-09-10',
    endDate: '2023-09-15',
    price: 1900,
    status: 'past',
    tags: ['Beach', 'Romantic'],
    isFavorite: true,
    daysCount: 5,
  },
  {
    id: '5',
    title: 'Iceland Northern Lights',
    destination: 'Reykjavik, Iceland',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800&h=600&fit=crop',
    startDate: '2024-06-20',
    endDate: '2024-06-26',
    price: 4200,
    status: 'exploring',
    tags: ['Adventure', 'Solo'],
    isFavorite: false,
    daysCount: 6,
    matchScore: 85,
  },
  {
    id: '6',
    title: 'NYC Weekend Getaway',
    destination: 'New York, USA',
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&h=600&fit=crop',
    startDate: '2023-11-24',
    endDate: '2023-11-27',
    price: 1800,
    status: 'past',
    tags: ['Culture', 'Budget'],
    isFavorite: false,
    daysCount: 3,
  },
  {
    id: '7',
    title: 'Maldives Luxury Retreat',
    destination: 'Maldives',
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&h=600&fit=crop',
    startDate: '2024-07-01',
    endDate: '2024-07-10',
    price: 6500,
    status: 'planned',
    tags: ['Beach', 'Luxury', 'Romantic'],
    isFavorite: true,
    daysCount: 9,
    matchScore: 78,
  },
  {
    id: '8',
    title: 'Barcelona City Break',
    destination: 'Barcelona, Spain',
    image: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&h=600&fit=crop',
    startDate: '2024-08-15',
    endDate: '2024-08-20',
    price: 1500,
    status: 'exploring',
    tags: ['Culture', 'Budget', 'Family'],
    isFavorite: false,
    daysCount: 5,
    matchScore: 90,
  },
];

const fetchSavedTrips = async (userId: string): Promise<SavedTrip[]> => {
  const [{ data, error }, savedIds, tripStatuses] = await Promise.all([
    supabase
      .from('trip_requests')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .order('created_at', { ascending: false }),
    getSavedTripIds(userId),
    getTripStatuses(),
  ]);
  if (error || !data) return [];
  return data.map(req => {
    const start = req.filter_start_date ?? req.created_at;
    const end = req.filter_end_date ?? req.created_at;
    const days = start && end
      ? Math.max(1, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000))
      : 0;
    return {
      id: req.id,
      title: req.destination_name.split('(')[0].trim(),
      destination: `${req.destination_name}, ${req.destination_country}`,
      image: getDestinationImage(req.destination_name, req.destination_country),
      startDate: start,
      endDate: end,
      price: req.filter_budget_eur ?? 0,
      status: (tripStatuses[req.id] as TripStatus) ?? 'planned',
      tags: [],
      isFavorite: savedIds.has(req.id),
      daysCount: days,
    };
  });
};

const updateTripStatus = async (tripId: string, newStatus: TripStatus): Promise<boolean> => {
  try {
    await setTripStatus(tripId, newStatus);
    return true;
  } catch {
    return false;
  }
};

export default function MyTripsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [trips, setTrips] = useState<SavedTrip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [activeStatus, setActiveStatus] = useState<TripStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [sortAscending, setSortAscending] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showSortModal, setShowSortModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedTripForStatus, setSelectedTripForStatus] = useState<SavedTrip | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scrollY = useRef(new Animated.Value(0)).current;

  const loadTrips = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);
      
      const data = await fetchSavedTrips(user?.id ?? '');
      setTrips(data);
      
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } catch (err) {
      console.error('[MyTrips] Failed to load trips:', err);
      setError('Failed to load your saved trips. Please try again.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [fadeAnim, user]);

  useEffect(() => {
    void loadTrips();
  }, [loadTrips]);

  const handleToggleFavorite = useCallback(async (tripId: string) => {
    if (!user) return;
    const nowSaved = await toggleSavedTrip(user.id, tripId);
    setTrips(prev => prev.map(t => t.id === tripId ? { ...t, isFavorite: nowSaved } : t));
  }, [user]);

  const handleStatusChange = useCallback(async (tripId: string, newStatus: TripStatus) => {
    setIsUpdatingStatus(true);
    try {
      const success = await updateTripStatus(tripId, newStatus);
      if (success) {
        setTrips(prev => prev.map(trip => 
          trip.id === tripId ? { ...trip, status: newStatus } : trip
        ));
      }
    } catch (err) {
      console.error('[MyTrips] Failed to update status:', err);
    } finally {
      setIsUpdatingStatus(false);
      setShowStatusModal(false);
      setSelectedTripForStatus(null);
    }
  }, []);

  const toggleTag = useCallback((tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }, []);

  const filteredAndSortedTrips = useCallback(() => {
    let result = [...trips];

    if (activeStatus !== 'all') {
      result = result.filter(trip => trip.status === activeStatus);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(trip => 
        trip.title.toLowerCase().includes(query) ||
        trip.destination.toLowerCase().includes(query)
      );
    }

    if (selectedTags.length > 0) {
      result = result.filter(trip => 
        selectedTags.some(tag => trip.tags.includes(tag))
      );
    }

    result.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
          break;
        case 'price':
          comparison = a.price - b.price;
          break;
        case 'name':
          comparison = a.destination.localeCompare(b.destination);
          break;
      }
      return sortAscending ? comparison : -comparison;
    });

    return result;
  }, [trips, activeStatus, searchQuery, selectedTags, sortBy, sortAscending]);

  const statusCounts = useCallback(() => {
    const counts: Record<TripStatus | 'all', number> = {
      all: trips.length,
      exploring: trips.filter(t => t.status === 'exploring').length,
      planned: trips.filter(t => t.status === 'planned').length,
      booked: trips.filter(t => t.status === 'booked').length,
      past: trips.filter(t => t.status === 'past').length,
    };
    return counts;
  }, [trips]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const renderStatusTabs = () => {
    const counts = statusCounts();
    const statuses: (TripStatus | 'all')[] = ['all', 'exploring', 'planned', 'booked', 'past'];
    
    return (
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.statusTabs}
        contentContainerStyle={styles.statusTabsContent}
      >
        {statuses.map((status) => {
          const isActive = activeStatus === status;
          const config = status === 'all' ? null : STATUS_CONFIG[status];
          const Icon = config?.icon;
          
          return (
            <TouchableOpacity
              key={status}
              style={[
                styles.statusTab,
                isActive && styles.statusTabActive,
                isActive && config && { backgroundColor: config.bgColor, borderColor: config.color },
              ]}
              onPress={() => setActiveStatus(status)}
            >
              {Icon && <Icon size={14} color={isActive ? config?.color : '#666'} />}
              <Text style={[
                styles.statusTabText,
                isActive && styles.statusTabTextActive,
                isActive && config && { color: config.color },
              ]}>
                {status === 'all' ? 'All' : config?.label}
              </Text>
              <View style={[
                styles.countBadge,
                isActive && config && { backgroundColor: config.color },
              ]}>
                <Text style={[
                  styles.countBadgeText,
                  isActive && { color: '#fff' },
                ]}>
                  {counts[status]}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    );
  };

  const TripCard = memo(({ trip }: { trip: SavedTrip }) => {
    const config = STATUS_CONFIG[trip.status];
    const StatusIcon = config.icon;

    if (viewMode === 'grid') {
      return (
        <TouchableOpacity 
          key={trip.id} 
          style={styles.gridCard}
          onPress={() => router.push({ pathname: '/(tabs)/(trips)/trip-results', params: { tripRequestId: trip.id } })}
          activeOpacity={0.8}
        >
          <Image source={{ uri: trip.image }} style={styles.gridImage} />
          <View style={[styles.gridStatusBadge, { backgroundColor: config.color }]}>
            <StatusIcon size={10} color="#fff" />
            <Text style={styles.gridStatusText}>{config.label}</Text>
          </View>
          <TouchableOpacity
            style={styles.gridFavorite}
            onPress={(e) => { e.stopPropagation(); void handleToggleFavorite(trip.id); }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Heart size={14} color={trip.isFavorite ? '#FF6B6B' : '#fff'} fill={trip.isFavorite ? '#FF6B6B' : 'none'} />
          </TouchableOpacity>
          <View style={styles.gridContent}>
            <Text style={styles.gridTitle} numberOfLines={1}>{trip.title}</Text>
            <Text style={styles.gridDestination} numberOfLines={1}>{trip.destination}</Text>
            <View style={styles.gridMeta}>
              <Text style={styles.gridPrice}>${trip.price.toLocaleString()}</Text>
              <Text style={styles.gridDays}>{trip.daysCount}d</Text>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.gridStatusChange}
            onPress={(e) => {
              e.stopPropagation();
              setSelectedTripForStatus(trip);
              setShowStatusModal(true);
            }}
          >
            <MoreHorizontal size={16} color="#666" />
          </TouchableOpacity>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity 
        key={trip.id} 
        style={styles.listCard}
        onPress={() => router.push({ pathname: '/(tabs)/(trips)/trip-results', params: { tripRequestId: trip.id } })}
        activeOpacity={0.8}
      >
        <Image source={{ uri: trip.image }} style={styles.listImage} />
        <View style={styles.listContent}>
          <View style={styles.listHeader}>
            <View style={[styles.statusPill, { backgroundColor: config.bgColor }]}>
              <StatusIcon size={12} color={config.color} />
              <Text style={[styles.statusPillText, { color: config.color }]}>{config.label}</Text>
            </View>
            {trip.matchScore && (
              <View style={styles.matchBadge}>
                <Text style={styles.matchText}>{trip.matchScore}% match</Text>
              </View>
            )}
          </View>
          
          <Text style={styles.listTitle}>{trip.title}</Text>
          
          <View style={styles.listDetails}>
            <View style={styles.listDetailRow}>
              <MapPin size={12} color="#666" />
              <Text style={styles.listDetailText}>{trip.destination}</Text>
            </View>
            <View style={styles.listDetailRow}>
              <Calendar size={12} color="#666" />
              <Text style={styles.listDetailText}>
                {formatDate(trip.startDate)} - {formatDate(trip.endDate)} ({trip.daysCount} days)
              </Text>
            </View>
            <View style={styles.listDetailRow}>
              <DollarSign size={12} color="#666" />
              <Text style={styles.listDetailText}>${trip.price.toLocaleString()}</Text>
            </View>
          </View>
          
          <View style={styles.listTags}>
            {trip.tags.slice(0, 3).map(tag => (
              <View key={tag} style={styles.tagPill}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
          
          <View style={styles.listActions}>
            <TouchableOpacity 
              style={styles.changeStatusBtn}
              onPress={(e) => {
                e.stopPropagation();
                setSelectedTripForStatus(trip);
                setShowStatusModal(true);
              }}
            >
              <Text style={styles.changeStatusText}>Change Status</Text>
              <ChevronDown size={14} color="#6B4EFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.viewDetailsBtn}>
              <Text style={styles.viewDetailsText}>View Details</Text>
              <ChevronRight size={14} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.listFavorite}
          onPress={(e) => { e.stopPropagation(); void handleToggleFavorite(trip.id); }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Heart size={16} color={trip.isFavorite ? '#FF6B6B' : '#CCC'} fill={trip.isFavorite ? '#FF6B6B' : 'none'} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  });

  const renderTripItem = useCallback(({ item }: { item: SavedTrip }) => (
    <TripCard trip={item} />
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [TripCard]);

  const renderFilterModal = () => (
    <Modal
      visible={showFilterModal}
      animationType="slide"
      transparent
      onRequestClose={() => setShowFilterModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filter Trips</Text>
            <TouchableOpacity onPress={() => setShowFilterModal(false)}>
              <X size={24} color="#333" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.filterSectionTitle}>Tags</Text>
          <View style={styles.filterTags}>
            {ALL_TAGS.map(tag => {
              const isSelected = selectedTags.includes(tag);
              return (
                <TouchableOpacity
                  key={tag}
                  style={[styles.filterTag, isSelected && styles.filterTagSelected]}
                  onPress={() => toggleTag(tag)}
                >
                  <Tag size={12} color={isSelected ? '#fff' : '#666'} />
                  <Text style={[styles.filterTagText, isSelected && styles.filterTagTextSelected]}>
                    {tag}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          
          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={styles.clearFiltersBtn}
              onPress={() => setSelectedTags([])}
            >
              <Text style={styles.clearFiltersText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.applyFiltersBtn}
              onPress={() => setShowFilterModal(false)}
            >
              <Text style={styles.applyFiltersText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderSortModal = () => (
    <Modal
      visible={showSortModal}
      animationType="fade"
      transparent
      onRequestClose={() => setShowSortModal(false)}
    >
      <TouchableOpacity 
        style={styles.modalOverlay} 
        activeOpacity={1} 
        onPress={() => setShowSortModal(false)}
      >
        <View style={styles.sortModalContent}>
          <Text style={styles.sortModalTitle}>Sort By</Text>
          {SORT_OPTIONS.map(option => (
            <TouchableOpacity
              key={option.value}
              style={styles.sortOption}
              onPress={() => {
                if (sortBy === option.value) {
                  setSortAscending(!sortAscending);
                } else {
                  setSortBy(option.value);
                  setSortAscending(false);
                }
                setShowSortModal(false);
              }}
            >
              <Text style={[
                styles.sortOptionText,
                sortBy === option.value && styles.sortOptionTextActive
              ]}>
                {option.label}
              </Text>
              {sortBy === option.value && (
                <View style={styles.sortDirection}>
                  <Text style={styles.sortDirectionText}>
                    {sortAscending ? '↑' : '↓'}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const renderStatusChangeModal = () => (
    <Modal
      visible={showStatusModal}
      animationType="fade"
      transparent
      onRequestClose={() => {
        setShowStatusModal(false);
        setSelectedTripForStatus(null);
      }}
    >
      <TouchableOpacity 
        style={styles.modalOverlay} 
        activeOpacity={1} 
        onPress={() => {
          setShowStatusModal(false);
          setSelectedTripForStatus(null);
        }}
      >
        <View style={styles.statusModalContent}>
          <Text style={styles.statusModalTitle}>Change Trip Status</Text>
          {selectedTripForStatus && (
            <Text style={styles.statusModalSubtitle}>{selectedTripForStatus.title}</Text>
          )}
          
          {isUpdatingStatus ? (
            <View style={styles.statusLoading}>
              <ActivityIndicator size="small" color="#6B4EFF" />
              <Text style={styles.statusLoadingText}>Updating...</Text>
            </View>
          ) : (
            <View style={styles.statusOptions}>
              {(Object.keys(STATUS_CONFIG) as TripStatus[]).map(status => {
                const config = STATUS_CONFIG[status];
                const Icon = config.icon;
                const isCurrentStatus = selectedTripForStatus?.status === status;
                
                return (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.statusOption,
                      isCurrentStatus && styles.statusOptionActive,
                      { borderColor: config.color },
                    ]}
                    onPress={() => {
                      if (selectedTripForStatus && !isCurrentStatus) {
                        void handleStatusChange(selectedTripForStatus.id, status);
                      }
                    }}
                  >
                    <View style={[styles.statusOptionIcon, { backgroundColor: config.bgColor }]}>
                      <Icon size={18} color={config.color} />
                    </View>
                    <Text style={[styles.statusOptionText, { color: config.color }]}>
                      {config.label}
                    </Text>
                    {isCurrentStatus && (
                      <Check size={18} color={config.color} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const displayedTrips = filteredAndSortedTrips();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6B4EFF" />
        <Text style={styles.loadingText}>Loading your trips...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorIcon}>😕</Text>
        <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => loadTrips()}>
          <RefreshCw size={18} color="#fff" />
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const headerHeight = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const headerTranslate = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: [0, -20],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Animated.View style={[styles.headerTop, { opacity: headerHeight, transform: [{ translateY: headerTranslate }] }]}>
          <View>
            <Text style={styles.title}>Saved Trips</Text>
            <Text style={styles.subtitle}>{trips.length} trips saved</Text>
          </View>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => router.push('/(tabs)/create')}
          >
            <Plus size={16} color="#fff" />
            <Text style={styles.addButtonText}>New Trip</Text>
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.searchRow}>
          <View style={styles.searchContainer}>
            <Search size={18} color="#999" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search trips..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <X size={16} color="#999" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {renderStatusTabs()}

        <View style={styles.controlsRow}>
          <TouchableOpacity 
            style={styles.controlBtn}
            onPress={() => setShowSortModal(true)}
          >
            <ArrowUpDown size={16} color="#666" />
            <Text style={styles.controlBtnText}>
              {SORT_OPTIONS.find(o => o.value === sortBy)?.label}
            </Text>
            <ChevronDown size={14} color="#666" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.controlBtn, selectedTags.length > 0 && styles.controlBtnActive]}
            onPress={() => setShowFilterModal(true)}
          >
            <Filter size={16} color={selectedTags.length > 0 ? '#6B4EFF' : '#666'} />
            <Text style={[
              styles.controlBtnText,
              selectedTags.length > 0 && styles.controlBtnTextActive
            ]}>
              Filters{selectedTags.length > 0 ? ` (${selectedTags.length})` : ''}
            </Text>
          </TouchableOpacity>
          
          <View style={styles.viewToggle}>
            <TouchableOpacity 
              style={[styles.viewToggleBtn, viewMode === 'list' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('list')}
            >
              <List size={18} color={viewMode === 'list' ? '#6B4EFF' : '#999'} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.viewToggleBtn, viewMode === 'grid' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('grid')}
            >
              <Grid3X3 size={18} color={viewMode === 'grid' ? '#6B4EFF' : '#999'} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <FlatList
        data={displayedTrips}
        renderItem={renderTripItem}
        keyExtractor={(item) => item.id}
        key={viewMode}
        numColumns={viewMode === 'grid' ? 2 : 1}
        columnWrapperStyle={viewMode === 'grid' ? styles.gridWrapper : undefined}
        style={styles.content}
        contentContainerStyle={[
          styles.contentContainer,
          viewMode === 'grid' && styles.gridContainer,
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => loadTrips(true)}
            tintColor="#6B4EFF"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🗺️</Text>
            <Text style={styles.emptyTitle}>No trips found</Text>
            <Text style={styles.emptyMessage}>
              {activeStatus !== 'all' 
                ? `You don't have any ${STATUS_CONFIG[activeStatus].label.toLowerCase()} trips yet.`
                : 'Start exploring and save trips you love!'}
            </Text>
            <TouchableOpacity 
              style={styles.exploreButton}
              onPress={() => router.push('/(tabs)/discover')}
            >
              <Compass size={18} color="#fff" />
              <Text style={styles.exploreButtonText}>Discover Trips</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {renderFilterModal()}
      {renderSortModal()}
      {renderStatusChangeModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F6FD',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F6FD',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F6FD',
    padding: 24,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6B4EFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    gap: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#FDFCFF',
    paddingTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EAE6F2',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1C1B23',
    letterSpacing: -0.7,
  },
  subtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6B4EFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 22,
    gap: 6,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  searchRow: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  statusTabs: {
    marginBottom: 12,
  },
  statusTabsContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  statusTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: 'transparent',
    gap: 6,
    marginRight: 8,
  },
  statusTabActive: {
    backgroundColor: '#F5F5F5',
  },
  statusTabText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666',
  },
  statusTabTextActive: {
    fontWeight: '600',
  },
  countBadge: {
    backgroundColor: '#E0E0E0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    gap: 4,
  },
  controlBtnActive: {
    backgroundColor: '#EDE9FF',
  },
  controlBtnText: {
    fontSize: 13,
    color: '#666',
  },
  controlBtnTextActive: {
    color: '#6B4EFF',
    fontWeight: '500',
  },
  viewToggle: {
    flexDirection: 'row',
    marginLeft: 'auto',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 2,
  },
  viewToggleBtn: {
    padding: 8,
    borderRadius: 6,
  },
  viewToggleBtnActive: {
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  gridContainer: {
    padding: 12,
  },
  gridWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  listCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EAE6F2',
  },
  listImage: {
    width: '100%',
    height: 160,
  },
  listContent: {
    padding: 16,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  matchBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  matchText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10B981',
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 10,
  },
  listDetails: {
    gap: 6,
    marginBottom: 12,
  },
  listDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  listDetailText: {
    fontSize: 13,
    color: '#666',
  },
  listTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  tagPill: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  listActions: {
    flexDirection: 'row',
    gap: 10,
  },
  changeStatusBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#6B4EFF',
    gap: 4,
  },
  changeStatusText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B4EFF',
  },
  viewDetailsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#6B4EFF',
    gap: 4,
  },
  viewDetailsText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  listFavorite: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  gridCard: {
    width: (width - 36) / 2,
    backgroundColor: '#fff',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  gridImage: {
    width: '100%',
    height: 120,
  },
  gridStatusBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 3,
  },
  gridStatusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  gridFavorite: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 5,
  },
  gridContent: {
    padding: 10,
  },
  gridTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  gridDestination: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  gridMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  gridPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  gridDays: {
    fontSize: 12,
    color: '#666',
  },
  gridStatusChange: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    padding: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  emptyIcon: {
    fontSize: 56,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6B4EFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    gap: 8,
  },
  exploreButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  filterSectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  filterTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  filterTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    gap: 6,
  },
  filterTagSelected: {
    backgroundColor: '#6B4EFF',
  },
  filterTagText: {
    fontSize: 13,
    color: '#666',
  },
  filterTagTextSelected: {
    color: '#fff',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  clearFiltersBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  clearFiltersText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  applyFiltersBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#6B4EFF',
    alignItems: 'center',
  },
  applyFiltersText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  sortModalContent: {
    position: 'absolute',
    top: '40%',
    left: 20,
    right: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
  },
  sortModalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  sortOptionText: {
    fontSize: 15,
    color: '#666',
  },
  sortOptionTextActive: {
    color: '#6B4EFF',
    fontWeight: '600',
  },
  sortDirection: {
    backgroundColor: '#EDE9FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  sortDirectionText: {
    fontSize: 14,
    color: '#6B4EFF',
    fontWeight: '600',
  },
  statusModalContent: {
    position: 'absolute',
    top: '30%',
    left: 20,
    right: 20,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
  },
  statusModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  statusModalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  statusLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 20,
  },
  statusLoadingText: {
    fontSize: 14,
    color: '#666',
  },
  statusOptions: {
    gap: 10,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 12,
  },
  statusOptionActive: {
    borderWidth: 2,
  },
  statusOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusOptionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
});
