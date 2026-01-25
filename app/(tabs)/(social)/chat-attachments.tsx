import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  X,
  Image as ImageIcon,
  Map,
  FileText,
  Link,
  MapPin,
  Search,
  Check,
  ArrowLeft,
} from 'lucide-react-native';

type TabType = 'Recent' | 'Albums' | 'Favorites';

interface Photo {
  id: string;
  uri: string;
  selected: boolean;
}

interface ShareOption {
  id: string;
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
    id: 'location',
    icon: <MapPin size={22} color="#E17055" />,
    title: 'Location',
    description: 'Share a place or coordinates',
    color: '#E17055',
  },
  {
    id: 'documents',
    icon: <FileText size={22} color="#0984E3" />,
    title: 'Documents',
    description: 'Share PDFs, tickets, bookings',
    color: '#0984E3',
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
  const [selectedOption, setSelectedOption] = useState<string | null>('photos');
  const { width } = Dimensions.get('window');
  const isWideScreen = width > 600;

  const selectedCount = photos.filter((p) => p.selected).length;

  const togglePhotoSelection = (id: string) => {
    setPhotos(
      photos.map((photo) =>
        photo.id === id ? { ...photo, selected: !photo.selected } : photo
      )
    );
  };

  const handleSend = () => {
    const selectedPhotos = photos.filter((p) => p.selected);
    console.log('Sending photos:', selectedPhotos);
    router.back();
  };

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
        onPress={() => setSelectedOption(option.id)}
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
                <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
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
              <Text style={styles.photosPanelTitle}>Share Trip Cards</Text>
            </View>
            <View style={styles.emptyState}>
              <Map size={48} color="#8E8E93" />
              <Text style={styles.emptyStateTitle}>Select a Trip</Text>
              <Text style={styles.emptyStateText}>Choose from your saved destinations</Text>
            </View>
          </View>
        )}

        {selectedOption === 'location' && (
          <View style={styles.photosPanel}>
            <View style={styles.photosPanelHeader}>
              <Text style={styles.photosPanelTitle}>Share Location</Text>
            </View>
            <View style={styles.emptyState}>
              <MapPin size={48} color="#8E8E93" />
              <Text style={styles.emptyStateTitle}>Share Your Location</Text>
              <Text style={styles.emptyStateText}>Send a place or your current coordinates</Text>
            </View>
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
              />
              <TouchableOpacity style={styles.shareLinkButton}>
                <Text style={styles.shareLinkButtonText}>Share</Text>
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
    backgroundColor: '#6C5CE7',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  shareLinkButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#fff',
  },
});
