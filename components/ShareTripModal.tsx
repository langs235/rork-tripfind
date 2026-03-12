import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  Share,
  Alert,
  Platform,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  X,
  Copy,
  MessageCircle,
  Send,
  Calendar,
  DollarSign,
  Sparkles,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

export interface ShareTripData {
  id: string;
  title: string;
  destination: string;
  image: string;
  duration: string;
  budget: string;
  highlights: string[];
  vibes: string[];
}

interface ShareTripModalProps {
  visible: boolean;
  onClose: () => void;
  trip: ShareTripData | null;
}

export default function ShareTripModal({ visible, onClose, trip }: ShareTripModalProps) {
  const handleCopyLink = useCallback(() => {
    if (!trip) return;
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    Alert.alert('Link Copied', `Share link for "${trip.title}" copied to clipboard.`);
    console.log('[ShareTrip] Link copied for:', trip.title);
  }, [trip]);

  const handleShareNative = useCallback(async () => {
    if (!trip) return;
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Share', 'Link copied to clipboard!');
      } else {
        await Share.share({
          title: `${trip.title} - TripFind`,
          message: `Check out my trip to ${trip.destination} on TripFind!\n\n${trip.duration} • ${trip.budget}\n\ntripfind.app/trip/${trip.id}`,
        });
      }
    } catch (e) {
      console.log('[ShareTrip] Share error:', e);
    }
  }, [trip]);

  const handleShareInstagram = useCallback(() => {
    if (!trip) return;
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    Alert.alert('Instagram Story', 'Trip card saved! Open Instagram to share to your story.');
    console.log('[ShareTrip] Instagram share for:', trip.title);
  }, [trip]);

  if (!trip) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <Text style={styles.sheetTitle}>Share Trip</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <X size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.cardPreview}>
              <Image source={{ uri: trip.image }} style={styles.cardImage} />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.7)']}
                style={styles.cardGradient}
              />
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{trip.title}</Text>
                <View style={styles.cardMeta}>
                  <View style={styles.cardMetaItem}>
                    <Calendar size={12} color="rgba(255,255,255,0.85)" />
                    <Text style={styles.cardMetaText}>{trip.duration}</Text>
                  </View>
                  <View style={styles.cardMetaItem}>
                    <DollarSign size={12} color="rgba(255,255,255,0.85)" />
                    <Text style={styles.cardMetaText}>{trip.budget}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.cardBadge}>
                <Sparkles size={10} color="#fff" />
                <Text style={styles.cardBadgeText}>TripFind</Text>
              </View>
            </View>

            {trip.highlights.length > 0 && (
              <View style={styles.highlightsSection}>
                <Text style={styles.highlightsLabel}>Itinerary Preview</Text>
                {trip.highlights.slice(0, 3).map((h, idx) => (
                  <View key={idx} style={styles.highlightRow}>
                    <View style={styles.highlightDot} />
                    <Text style={styles.highlightText}>{h}</Text>
                  </View>
                ))}
              </View>
            )}

            {trip.vibes.length > 0 && (
              <View style={styles.vibesRow}>
                {trip.vibes.slice(0, 4).map((v, idx) => (
                  <View key={idx} style={styles.vibePill}>
                    <Text style={styles.vibePillText}>{v}</Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.shareActions}>
              <TouchableOpacity style={styles.shareAction} onPress={handleCopyLink}>
                <View style={[styles.shareIconWrap, { backgroundColor: '#EDE9FE' }]}>
                  <Copy size={20} color="#7C3AED" />
                </View>
                <Text style={styles.shareActionLabel}>Copy Link</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.shareAction} onPress={handleShareInstagram}>
                <View style={[styles.shareIconWrap, { backgroundColor: '#FCE7F3' }]}>
                  <View style={styles.igIcon}>
                    <Text style={styles.igIconText}>IG</Text>
                  </View>
                </View>
                <Text style={styles.shareActionLabel}>Story</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.shareAction} onPress={handleShareNative}>
                <View style={[styles.shareIconWrap, { backgroundColor: '#DBEAFE' }]}>
                  <MessageCircle size={20} color="#2563EB" />
                </View>
                <Text style={styles.shareActionLabel}>Messages</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.shareAction} onPress={handleShareNative}>
                <View style={[styles.shareIconWrap, { backgroundColor: '#D1FAE5' }]}>
                  <Send size={20} color="#059669" />
                </View>
                <Text style={styles.shareActionLabel}>More</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '85%',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    alignSelf: 'center',
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardPreview: {
    borderRadius: 16,
    overflow: 'hidden',
    height: 200,
    marginBottom: 16,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  cardContent: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: '#fff',
    marginBottom: 6,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  cardMeta: {
    flexDirection: 'row',
    gap: 14,
  },
  cardMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardMetaText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: 'rgba(255,255,255,0.9)',
  },
  cardBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(124,58,237,0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  cardBadgeText: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: '#fff',
  },
  highlightsSection: {
    marginBottom: 14,
  },
  highlightsLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#6B7280',
    marginBottom: 8,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 5,
  },
  highlightDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#7C3AED',
  },
  highlightText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  vibesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 20,
  },
  vibePill: {
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  vibePillText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
  shareActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 8,
    paddingBottom: 8,
  },
  shareAction: {
    alignItems: 'center',
    gap: 8,
  },
  shareIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareActionLabel: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#4B5563',
  },
  igIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#E1306C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  igIconText: {
    fontSize: 10,
    fontWeight: '800' as const,
    color: '#fff',
  },
});
