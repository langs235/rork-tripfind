import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  Modal,
  Dimensions,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Camera, Download, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import type { TripPhoto } from '@/types/album';
import { useColors, SPACING, RADIUS } from '@/constants/design';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PHOTO_SIZE = (SCREEN_WIDTH - 48 - 8) / 3;

interface SharedAlbumProps {
  photos: TripPhoto[];
  canUpload: boolean;
  canDownload: boolean;
  onAddPhoto: (photo: TripPhoto) => void;
  onRemovePhoto: (photoId: string) => void;
  tripId: string;
}

export default function SharedAlbum({
  photos,
  canUpload,
  canDownload,
  onAddPhoto,
  onRemovePhoto,
  tripId,
}: SharedAlbumProps) {
  const colors = useColors();
  const [viewerVisible, setViewerVisible] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const handlePhotoPress = useCallback((index: number) => {
    setSelectedIndex(index);
    setViewerVisible(true);
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    console.log('[Album] Viewing photo at index:', index);
  }, []);

  const handleUpload = useCallback(async () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsMultipleSelection: true,
        selectionLimit: 5,
      });
      if (!result.canceled && result.assets.length > 0) {
        setIsUploading(true);
        for (const asset of result.assets) {
          const newPhoto: TripPhoto = {
            id: `p_${Date.now()}_${Math.random().toString(36).slice(2)}`,
            tripId,
            uploaderId: 'u1',
            uploaderName: 'You',
            uploaderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
            imageUrl: asset.uri,
            createdAt: new Date().toISOString(),
          };
          onAddPhoto(newPhoto);
          console.log('[Album] Photo uploaded:', newPhoto.id);
        }
        setIsUploading(false);
        if (Platform.OS !== 'web') {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    } catch (err) {
      setIsUploading(false);
      console.error('[Album] Upload error:', err);
      Alert.alert('Error', 'Could not upload photos. Please try again.');
    }
  }, [tripId, onAddPhoto]);

  const handleDelete = useCallback((photoId: string) => {
    Alert.alert('Remove Photo', 'Are you sure you want to remove this photo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          onRemovePhoto(photoId);
          setViewerVisible(false);
          console.log('[Album] Photo removed:', photoId);
        },
      },
    ]);
  }, [onRemovePhoto]);

  const handleDownload = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    Alert.alert('Saved', 'Photo saved to your device.');
    console.log('[Album] Photo downloaded');
  }, []);

  const handleViewerNav = useCallback((direction: 'prev' | 'next') => {
    setSelectedIndex(prev => {
      if (direction === 'prev') return Math.max(0, prev - 1);
      return Math.min(photos.length - 1, prev + 1);
    });
  }, [photos.length]);

  const selectedPhoto = photos[selectedIndex];

  const renderPhoto = useCallback(({ item, index }: { item: TripPhoto; index: number }) => (
    <TouchableOpacity
      style={styles.photoCell}
      onPress={() => handlePhotoPress(index)}
      activeOpacity={0.85}
      testID={`album-photo-${item.id}`}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.photoImage} />
      <View style={styles.photoOverlay}>
        <Image source={{ uri: item.uploaderAvatar }} style={styles.uploaderMini} />
      </View>
    </TouchableOpacity>
  ), [handlePhotoPress]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Shared Album</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {photos.length} photo{photos.length !== 1 ? 's' : ''}
          </Text>
        </View>
        {canUpload && (
          <TouchableOpacity
            style={[styles.uploadButton, { backgroundColor: colors.accent }]}
            onPress={handleUpload}
            disabled={isUploading}
            activeOpacity={0.8}
            testID="album-upload-btn"
          >
            {isUploading ? (
              <ActivityIndicator size="small" color={colors.textPrimary} />
            ) : (
              <>
                <Camera size={16} color={colors.textPrimary} />
                <Text style={[styles.uploadText, { color: colors.textPrimary }]}>Add Photos</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

      {photos.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.surfaceRaised }]}>
            <Camera size={32} color={colors.textMuted} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No photos yet</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
            {canUpload
              ? 'Be the first to share a photo from this trip'
              : 'Photos shared by trip members will appear here'}
          </Text>
          {canUpload && (
            <TouchableOpacity style={[styles.emptyUploadBtn, { borderColor: colors.accent }]} onPress={handleUpload}>
              <Camera size={16} color={colors.accent} />
              <Text style={[styles.emptyUploadText, { color: colors.accent }]}>Upload Photo</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={photos}
          renderItem={renderPhoto}
          keyExtractor={item => item.id}
          numColumns={3}
          columnWrapperStyle={styles.photoRow}
          scrollEnabled={false}
          contentContainerStyle={styles.photoGrid}
        />
      )}

      <Modal
        visible={viewerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setViewerVisible(false)}
      >
        <View style={styles.viewerOverlay}>
          <View style={styles.viewerHeader}>
            <TouchableOpacity style={styles.viewerClose} onPress={() => setViewerVisible(false)}>
              <X size={22} color={colors.textPrimary} />
            </TouchableOpacity>
            <View style={styles.viewerCounter}>
              <Text style={[styles.viewerCounterText, { color: colors.textPrimary }]}>
                {selectedIndex + 1} / {photos.length}
              </Text>
            </View>
            <View style={styles.viewerActions}>
              {canDownload && (
                <TouchableOpacity style={styles.viewerAction} onPress={handleDownload}>
                  <Download size={20} color={colors.textPrimary} />
                </TouchableOpacity>
              )}
              {selectedPhoto?.uploaderId === 'u1' && (
                <TouchableOpacity style={styles.viewerAction} onPress={() => selectedPhoto && handleDelete(selectedPhoto.id)}>
                  <Trash2 size={20} color={colors.danger} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {selectedPhoto && (
            <View style={styles.viewerImageContainer}>
              {selectedIndex > 0 && (
                <TouchableOpacity style={[styles.navArrow, styles.navLeft]} onPress={() => handleViewerNav('prev')}>
                  <ChevronLeft size={28} color={colors.textPrimary} />
                </TouchableOpacity>
              )}
              <Image source={{ uri: selectedPhoto.imageUrl }} style={styles.viewerImage} resizeMode="contain" />
              {selectedIndex < photos.length - 1 && (
                <TouchableOpacity style={[styles.navArrow, styles.navRight]} onPress={() => handleViewerNav('next')}>
                  <ChevronRight size={28} color={colors.textPrimary} />
                </TouchableOpacity>
              )}
            </View>
          )}

          {selectedPhoto && (
            <View style={styles.viewerFooter}>
              <View style={styles.uploaderRow}>
                <Image source={{ uri: selectedPhoto.uploaderAvatar }} style={styles.uploaderAvatar} />
                <View>
                  <Text style={[styles.uploaderName, { color: colors.textPrimary }]}>{selectedPhoto.uploaderName}</Text>
                  <Text style={[styles.photoDate, { color: colors.textMuted }]}>
                    {new Date(selectedPhoto.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              </View>
              {selectedPhoto.caption && (
                <Text style={[styles.photoCaption, { color: colors.textSecondary }]}>{selectedPhoto.caption}</Text>
              )}
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderRadius: RADIUS.medium - 2,
    minWidth: 100,
    justifyContent: 'center',
  },
  uploadText: {
    fontSize: 13,
    fontWeight: '600',
  },
  photoGrid: {
    paddingHorizontal: SPACING.xl,
  },
  photoRow: {
    gap: 4,
    marginBottom: 4,
  },
  photoCell: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: RADIUS.medium - 2,
    overflow: 'hidden',
    position: 'relative',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoOverlay: {
    position: 'absolute',
    bottom: 6,
    left: 6,
  },
  uploaderMini: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.huge,
    paddingHorizontal: SPACING.xxxl,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.xl,
  },
  emptyUploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.medium - 2,
    borderWidth: 1,
  },
  emptyUploadText: {
    fontSize: 14,
    fontWeight: '600',
  },
  viewerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
  },
  viewerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: 60,
    paddingBottom: SPACING.md,
  },
  viewerClose: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerCounter: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: 14,
  },
  viewerCounterText: {
    fontSize: 13,
    fontWeight: '600',
  },
  viewerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  viewerAction: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerImageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  viewerImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 1.2,
  },
  navArrow: {
    position: 'absolute',
    top: '45%',
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLeft: {
    left: SPACING.md,
  },
  navRight: {
    right: SPACING.md,
  },
  viewerFooter: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: 44,
    paddingTop: SPACING.md,
  },
  uploaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  uploaderAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  uploaderName: {
    fontSize: 14,
    fontWeight: '600',
  },
  photoDate: {
    fontSize: 12,
    marginTop: 1,
  },
  photoCaption: {
    fontSize: 14,
    lineHeight: 20,
  },
});
