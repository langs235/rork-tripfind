import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Image as ImageIcon,
  Map,
  FileText,
  Link,
  MapPin,
  Search,
  Check,
  ArrowLeft,
  Calendar,
  DollarSign,
  Clock,
  Navigation,
} from 'lucide-react-native';
import { messagingApi, MessageAttachment, AttachmentType, triggerHaptic } from '@/services/messagingService';

type TabType = 'Recent' | 'Albums' | 'Favorites';
type AttachmentCategory = 'photos' | 'trips' | 'location' | 'planner' | 'documents' | 'links';

interface Photo {
  id: string;
  uri: string;
  selected: boolean;
}

interface ShareOption {
  id: AttachmentCategory;
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}

const SHARE_OPTIONS: ShareOption[] = [
  {
    id: 'photos',
    icon: <ImageIcon size={22} color="#6C5CE7" />,
    title: 'Photos & Videos',
    description: 'Share your travel memories',
    color: '#6C5CE7',
  },
  {
    id: 'trips',
    icon: <Map size={22} color="#00B894" />,
    title: 'Trip Cards',
    description: 'Share saved destinations',
    color: '#00B894',
  },
  {
    id: 'planner',
    icon: <Calendar size={22} color="#0984E3" />,
    title: 'Planner Links',
    description: 'Share itineraries & plans',
    color: '#0984E3',
  },
  {
    id: 'location',
    icon: <MapPin size={22} color="#E17055" />,
    title: 'Location',
    description: 'Share a place or coordinates',
    color: '#E17055',
  },
  {
    id: 'documents',
    icon: <FileText size={22} color="#9B59B6" />,
    title: 'Documents',
    description: 'Share PDFs, tickets, bookings',
    color: '#9B59B6',
  },
  {
    id: 'links',
    icon: <Link size={22} color="#F39C12" />,
    title: 'Links',
    description: 'Share websites or articles',
    color: '#F39C12',
  },
];

const PHOTOS: Photo[] = [
  { id: '1', uri: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=300&h=300&fit=crop', selected: false },
  { id: '2', uri: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=300&h=300&fit=crop', selected: false },
  { id: '3', uri: 'https://images.unsplash.com/photo-1531973576160-7125cd663d86?w=300&h=300&fit=crop', selected: false },
  { id: '4', uri: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=300&h=300&fit=crop', selected: false },
  { id: '5', uri: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=300&h=300&fit=crop', selected: false },
  { id: '6', uri: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?w=300&h=300&fit=crop', selected: false },
  { id: '7', uri: 'https://images.unsplash.com/photo-1528164344705-47542687000d?w=300&h=300&fit=crop', selected: false },
  { id: '8', uri: 'https://images.unsplash.com/photo-1506665531195-3566af2b4dfa?w=300&h=300&fit=crop', selected: false },
  { id: '9', uri: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=300&h=300&fit=crop', selected: false },
];

export default function ChatAttachmentsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('Recent');
  const [photos, setPhotos] = useState<Photo[]>(PHOTOS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOption, setSelectedOption] = useState<AttachmentCategory>('photos');
  const [selectedAttachment, setSelectedAttachment] = useState<MessageAttachment | null>(null);
  const [linkUrl, setLinkUrl] = useState('');
  const [isSending, setIsSending] = useState(false);
  const { width } = Dimensions.get('window');
  const isWideScreen = width > 600;

  const tripCards = messagingApi.getTripCards();
  const plannerLinks = messagingApi.getPlannerLinks();
  const locations = messagingApi.getLocations();

  const selectedCount = photos.filter((p) => p.selected).length;

  const togglePhotoSelection = useCallback((id: string) => {
    setPhotos(prev =>
      prev.map((photo) =>
        photo.id === id ? { ...photo, selected: !photo.selected } : photo
      )
    );
  }, []);

  const handleSendPhotos = useCallback(async () => {
    const selectedPhotos = photos.filter((p) => p.selected);
    console.log('[Attachments] Sending photos:', selectedPhotos.length);
    triggerHaptic('light');
    router.back();
  }, [photos, router]);

  const handleSendAttachment = useCallback(async (attachment: MessageAttachment) => {
    console.log('[Attachments] Sending attachment:', attachment.type, attachment.id);
    setIsSending(true);
    triggerHaptic('light');

    try {
      await messagingApi.sendAttachment('current-chat', attachment);
      triggerHaptic('success');
      router.back();
    } catch (error) {
      console.log('[Attachments] Send failed:', error);
      triggerHaptic('error');
      setIsSending(false);
    }
  }, [router]);

  const handleSendLink = useCallback(async () => {
    if (!linkUrl.trim()) return;

    console.log('[Attachments] Sending link:', linkUrl);
    const attachment: MessageAttachment = {
      type: 'link',
      id: `link-${Date.now()}`,
      title: linkUrl,
      subtitle: 'Shared link',
      data: { url: linkUrl },
    };

    await handleSendAttachment(attachment);
  }, [linkUrl, handleSendAttachment]);

  const renderTab = (tab: TabType) => {
    const isActive = activeTab === tab;
    return (
      <TouchableOpacity
        key={tab}
        style={[styles.tab, isActive && styles.activeTab]}
        onPress={() => setActiveTab(tab)}
      >
        <Text style={[styles.tabText, isActive && styles.activeTabText]}>
          {tab}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderShareOption = (option: ShareOption) => {
    const isSelected = selectedOption === option.id;
    return (
      <TouchableOpacity
        key={option.id}
        style={[styles.shareOption, isSelected && styles.shareOptionSelected]}
        onPress={() => {
          setSelectedOption(option.id);
          setSelectedAttachment(null);
        }}
      >
        <View style={[styles.shareOptionIcon, { backgroundColor: `${option.color}15` }]}>
          {option.icon}
        </View>
        <View style={styles.shareOptionContent}>
          <Text style={styles.shareOptionTitle}>{option.title}</Text>
          <Text style={styles.shareOptionDescription}>{option.description}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderPhotoGrid = () => {
    const photoSize = isWideScreen ? 100 : (width - 64) / 3;

    return (
      <View style={styles.photoGrid}>
        {photos.map((photo) => (
          <TouchableOpacity
            key={photo.id}
            style={[styles.photoItem, { width: photoSize, height: photoSize }]}
            onPress={() => togglePhotoSelection(photo.id)}
          >
            <Image source={{ uri: photo.uri }} style={styles.photoImage} />
            {photo.selected && (
              <View style={styles.photoSelectedOverlay}>
                <View style={styles.checkBadge}>
                  <Check size={14} color="#fff" />
                </View>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderTripCard = (trip: MessageAttachment) => {
    const isSelected = selectedAttachment?.id === trip.id;
    const tripData = trip.data as { destination?: string; duration?: string; budget?: number };

    return (
      <TouchableOpacity
        key={trip.id}
        style={[styles.tripCard, isSelected && styles.tripCardSelected]}
        onPress={() => setSelectedAttachment(isSelected ? null : trip)}
      >
        {trip.imageUrl && (
          <Image source={{ uri: trip.imageUrl }} style={styles.tripCardImage} />
        )}
        <View style={styles.tripCardContent}>
          <Text style={styles.tripCardTitle} numberOfLines={1}>{trip.title}</Text>
          <View style={styles.tripCardMeta}>
            <MapPin size={12} color="#8E8E93" />
            <Text style={styles.tripCardMetaText}>{tripData?.destination || 'Unknown'}</Text>
          </View>
          <View style={styles.tripCardDetails}>
            <View style={styles.tripCardDetail}>
              <Clock size={12} color="#00B894" />
              <Text style={styles.tripCardDetailText}>{tripData?.duration || '7 days'}</Text>
            </View>
            <View style={styles.tripCardDetail}>
              <DollarSign size={12} color="#6C5CE7" />
              <Text style={styles.tripCardDetailText}>${tripData?.budget || 0}</Text>
            </View>
          </View>
        </View>
        {isSelected && (
          <View style={styles.selectedBadge}>
            <Check size={16} color="#fff" />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderPlannerLink = (planner: MessageAttachment) => {
    const isSelected = selectedAttachment?.id === planner.id;
    const plannerData = planner.data as { days?: number; activities?: number };

    return (
      <TouchableOpacity
        key={planner.id}
        style={[styles.plannerCard, isSelected && styles.plannerCardSelected]}
        onPress={() => setSelectedAttachment(isSelected ? null : planner)}
      >
        {planner.imageUrl && (
          <Image source={{ uri: planner.imageUrl }} style={styles.plannerCardImage} />
        )}
        <View style={styles.plannerCardContent}>
          <View style={styles.plannerCardHeader}>
            <Calendar size={14} color="#0984E3" />
            <Text style={styles.plannerCardType}>Itinerary</Text>
          </View>
          <Text style={styles.plannerCardTitle} numberOfLines={1}>{planner.title}</Text>
          <Text style={styles.plannerCardSubtitle}>
            {plannerData?.days || 0} days • {plannerData?.activities || 0} activities
          </Text>
        </View>
        {isSelected && (
          <View style={[styles.selectedBadge, { backgroundColor: '#0984E3' }]}>
            <Check size={16} color="#fff" />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderLocation = (location: MessageAttachment) => {
    const isSelected = selectedAttachment?.id === location.id;
    const locationData = location.data as { address?: string; lat?: number; lng?: number };

    return (
      <TouchableOpacity
        key={location.id}
        style={[styles.locationCard, isSelected && styles.locationCardSelected]}
        onPress={() => setSelectedAttachment(isSelected ? null : location)}
      >
        {location.imageUrl && (
          <Image source={{ uri: location.imageUrl }} style={styles.locationCardImage} />
        )}
        <View style={styles.locationCardContent}>
          <View style={styles.locationCardHeader}>
            <MapPin size={14} color="#E17055" />
            <Text style={styles.locationCardType}>Location</Text>
          </View>
          <Text style={styles.locationCardTitle} numberOfLines={1}>{location.title}</Text>
          <Text style={styles.locationCardSubtitle} numberOfLines={1}>
            {locationData?.address || location.subtitle}
          </Text>
        </View>
        <TouchableOpacity style={styles.navigationButton}>
          <Navigation size={16} color="#E17055" />
        </TouchableOpacity>
        {isSelected && (
          <View style={[styles.selectedBadge, { backgroundColor: '#E17055' }]}>
            <Check size={16} color="#fff" />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.mainContainer}>
        <View style={styles.shareContentPanel}>
          <View style={styles.panelHeader}>
            <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
              <ArrowLeft size={24} color="#1A1A2E" />
            </TouchableOpacity>
            <Text style={styles.panelTitle}>Share Content</Text>
            <View style={styles.closeButton} />
          </View>

          <ScrollView style={styles.optionsList} showsVerticalScrollIndicator={false}>
            {SHARE_OPTIONS.map(renderShareOption)}
          </ScrollView>
        </View>

        {selectedOption === 'photos' && (
          <View style={styles.photosPanel}>
            <View style={styles.photosPanelHeader}>
              <Text style={styles.photosPanelTitle}>Share Photos</Text>
              {selectedCount > 0 && (
                <TouchableOpacity style={styles.sendButton} onPress={handleSendPhotos}>
                  <Text style={styles.sendButtonText}>Send ({selectedCount})</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.searchContainer}>
              <Search size={18} color="#8E8E93" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search photos..."
                placeholderTextColor="#8E8E93"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <View style={styles.tabsContainer}>
              {(['Recent', 'Albums', 'Favorites'] as TabType[]).map(renderTab)}
            </View>

            <ScrollView
              style={styles.photosScroll}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.photosScrollContent}
            >
              {renderPhotoGrid()}
            </ScrollView>
          </View>
        )}

        {selectedOption === 'trips' && (
          <View style={styles.photosPanel}>
            <View style={styles.photosPanelHeader}>
              <Text style={styles.photosPanelTitle}>Share Trip Card</Text>
              {selectedAttachment && (
                <TouchableOpacity
                  style={[styles.sendButton, isSending && styles.sendButtonDisabled]}
                  onPress={() => handleSendAttachment(selectedAttachment)}
                  disabled={isSending}
                >
                  {isSending ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.sendButtonText}>Send</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.searchContainer}>
              <Search size={18} color="#8E8E93" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search trips..."
                placeholderTextColor="#8E8E93"
              />
            </View>

            <ScrollView
              style={styles.photosScroll}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.itemsScrollContent}
            >
              {tripCards.map(renderTripCard)}
            </ScrollView>
          </View>
        )}

        {selectedOption === 'planner' && (
          <View style={styles.photosPanel}>
            <View style={styles.photosPanelHeader}>
              <Text style={styles.photosPanelTitle}>Share Itinerary</Text>
              {selectedAttachment && (
                <TouchableOpacity
                  style={[styles.sendButton, styles.plannerSendButton, isSending && styles.sendButtonDisabled]}
                  onPress={() => handleSendAttachment(selectedAttachment)}
                  disabled={isSending}
                >
                  {isSending ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.sendButtonText}>Send</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.searchContainer}>
              <Search size={18} color="#8E8E93" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search itineraries..."
                placeholderTextColor="#8E8E93"
              />
            </View>

            <ScrollView
              style={styles.photosScroll}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.itemsScrollContent}
            >
              {plannerLinks.map(renderPlannerLink)}
            </ScrollView>
          </View>
        )}

        {selectedOption === 'location' && (
          <View style={styles.photosPanel}>
            <View style={styles.photosPanelHeader}>
              <Text style={styles.photosPanelTitle}>Share Location</Text>
              {selectedAttachment && (
                <TouchableOpacity
                  style={[styles.sendButton, styles.locationSendButton, isSending && styles.sendButtonDisabled]}
                  onPress={() => handleSendAttachment(selectedAttachment)}
                  disabled={isSending}
                >
                  {isSending ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.sendButtonText}>Send</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.searchContainer}>
              <Search size={18} color="#8E8E93" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search locations..."
                placeholderTextColor="#8E8E93"
              />
            </View>

            <TouchableOpacity style={styles.currentLocationButton}>
              <Navigation size={18} color="#E17055" />
              <Text style={styles.currentLocationText}>Share Current Location</Text>
            </TouchableOpacity>

            <Text style={styles.sectionLabel}>Recent Locations</Text>

            <ScrollView
              style={styles.photosScroll}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.itemsScrollContent}
            >
              {locations.map(renderLocation)}
            </ScrollView>
          </View>
        )}

        {selectedOption === 'documents' && (
          <View style={styles.photosPanel}>
            <View style={styles.photosPanelHeader}>
              <Text style={styles.photosPanelTitle}>Share Documents</Text>
            </View>
            <View style={styles.emptyState}>
              <FileText size={48} color="#8E8E93" />
              <Text style={styles.emptyStateTitle}>Select Documents</Text>
              <Text style={styles.emptyStateText}>Share PDFs, tickets, or bookings</Text>
              <TouchableOpacity style={styles.browseButton}>
                <Text style={styles.browseButtonText}>Browse Files</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {selectedOption === 'links' && (
          <View style={styles.photosPanel}>
            <View style={styles.photosPanelHeader}>
              <Text style={styles.photosPanelTitle}>Share Links</Text>
            </View>
            <View style={styles.linkInputContainer}>
              <TextInput
                style={styles.linkInput}
                placeholder="Paste a link here..."
                placeholderTextColor="#8E8E93"
                value={linkUrl}
                onChangeText={setLinkUrl}
                autoCapitalize="none"
                keyboardType="url"
              />
              <TouchableOpacity
                style={[styles.shareLinkButton, !linkUrl.trim() && styles.shareLinkButtonDisabled]}
                onPress={handleSendLink}
                disabled={!linkUrl.trim() || isSending}
              >
                {isSending ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.shareLinkButtonText}>Share</Text>
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionLabel}>Recent Links</Text>
            <View style={styles.recentLinksList}>
              <TouchableOpacity style={styles.recentLinkItem}>
                <Link size={16} color="#F39C12" />
                <Text style={styles.recentLinkText} numberOfLines={1}>booking.com/tokyo-hotel...</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.recentLinkItem}>
                <Link size={16} color="#F39C12" />
                <Text style={styles.recentLinkText} numberOfLines={1}>tripadvisor.com/bali-tours...</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  mainContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  shareContentPanel: {
    flex: 1,
    backgroundColor: '#fff',
    borderRightWidth: 1,
    borderRightColor: '#F0F0F0',
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1A1A2E',
  },
  optionsList: {
    flex: 1,
    padding: 16,
  },
  shareOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  shareOptionSelected: {
    backgroundColor: '#F0EDFF',
    borderColor: '#6C5CE7',
  },
  shareOptionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  shareOptionContent: {
    flex: 1,
  },
  shareOptionTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1A1A2E',
    marginBottom: 2,
  },
  shareOptionDescription: {
    fontSize: 13,
    color: '#8E8E93',
  },
  photosPanel: {
    flex: 1,
    backgroundColor: '#fff',
  },
  photosPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  photosPanelTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1A1A2E',
  },
  sendButton: {
    backgroundColor: '#00B894',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 70,
    alignItems: 'center',
  },
  plannerSendButton: {
    backgroundColor: '#0984E3',
  },
  locationSendButton: {
    backgroundColor: '#E17055',
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#fff',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: '#1A1A2E',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
  },
  activeTab: {
    backgroundColor: '#6C5CE7',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
  },
  photosScroll: {
    flex: 1,
  },
  photosScrollContent: {
    padding: 16,
  },
  itemsScrollContent: {
    padding: 16,
    gap: 12,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  photoItem: {
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoSelectedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(108, 92, 231, 0.4)',
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    padding: 6,
  },
  checkBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#6C5CE7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  tripCard: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  tripCardSelected: {
    borderColor: '#00B894',
    backgroundColor: '#E8F8F5',
  },
  tripCardImage: {
    width: 100,
    height: 100,
  },
  tripCardContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  tripCardTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1A1A2E',
    marginBottom: 4,
  },
  tripCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  tripCardMetaText: {
    fontSize: 13,
    color: '#8E8E93',
  },
  tripCardDetails: {
    flexDirection: 'row',
    gap: 12,
  },
  tripCardDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tripCardDetailText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500' as const,
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#00B894',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plannerCard: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  plannerCardSelected: {
    borderColor: '#0984E3',
    backgroundColor: '#EBF5FB',
  },
  plannerCardImage: {
    width: 80,
    height: 80,
  },
  plannerCardContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  plannerCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  plannerCardType: {
    fontSize: 11,
    color: '#0984E3',
    fontWeight: '600' as const,
    textTransform: 'uppercase',
  },
  plannerCardTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1A1A2E',
    marginBottom: 2,
  },
  plannerCardSubtitle: {
    fontSize: 13,
    color: '#8E8E93',
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  locationCardSelected: {
    borderColor: '#E17055',
    backgroundColor: '#FDEDEB',
  },
  locationCardImage: {
    width: 70,
    height: 70,
  },
  locationCardContent: {
    flex: 1,
    padding: 12,
  },
  locationCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  locationCardType: {
    fontSize: 11,
    color: '#E17055',
    fontWeight: '600' as const,
    textTransform: 'uppercase',
  },
  locationCardTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1A1A2E',
    marginBottom: 2,
  },
  locationCardSubtitle: {
    fontSize: 12,
    color: '#8E8E93',
  },
  navigationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FDEDEB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  currentLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 14,
    backgroundColor: '#FDEDEB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E17055',
    borderStyle: 'dashed',
  },
  currentLocationText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#E17055',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1A1A2E',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1A1A2E',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 20,
  },
  browseButton: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  browseButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#fff',
  },
  linkInputContainer: {
    padding: 16,
  },
  linkInput: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1A1A2E',
    marginBottom: 12,
  },
  shareLinkButton: {
    backgroundColor: '#F39C12',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  shareLinkButtonDisabled: {
    backgroundColor: '#E8E8E8',
  },
  shareLinkButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#fff',
  },
  recentLinksList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  recentLinkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 10,
  },
  recentLinkText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
});
