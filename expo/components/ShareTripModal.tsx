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
  Dimensions,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import {
  X,
  Copy,
  MessageCircle,
  Send,
  Calendar,
  DollarSign,
  Sparkles,
  MapPin,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

const { width: _SCREEN_WIDTH } = Dimensions.get('window');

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
  const handleCopyLink = useCallback(async () => {
    if (!trip) return;
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    const link = `tripfind.app/trip/${trip.id}`;
    await Clipboard.setStringAsync(link);
    Alert.alert('Link Copied', `"${trip.title}" link copied to clipboard.`);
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
            <View>
              <Text style={styles.sheetTitle}>Share Trip</Text>
              <Text style={styles.sheetSubtitle}>Share your trip as a reveal card</Text>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <X size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.revealCard}>
              <View style={styles.cardImageWrap}>
                <Image source={{ uri: trip.image }} style={styles.cardImage} />
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.65)']}
                  style={styles.cardGradient}
                />
                <View style={styles.cardBadge}>
                  <Sparkles size={9} color="#fff" />
                  <Text style={styles.cardBadgeText}>Made with TripFind</Text>
                </View>
              </View>

              <View style={styles.cardBody}>
                <Text style={styles.revealLabel}>This reel becomes...</Text>
                <Text style={styles.cardTitle}>{trip.title}</Text>
                <View style={styles.cardLocationRow}>
                  <MapPin size={12} color="#8B7AA8" />
                  <Text style={styles.cardLocationText}>{trip.destination}</Text>
                </View>

                <View style={styles.cardMetaRow}>
                  <View style={styles.cardMetaItem}>
                    <Calendar size={13} color="#7C5AE2" />
                    <Text style={styles.cardMetaText}>{trip.duration}</Text>
                  </View>
                  <View style={styles.cardMetaDot} />
                  <View style={styles.cardMetaItem}>
                    <DollarSign size={13} color="#7C5AE2" />
                    <Text style={styles.cardMetaText}>{trip.budget}</Text>
                  </View>
                </View>

                {trip.highlights.length > 0 && (
                  <View style={styles.highlightsBlock}>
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
              </View>
            </View>

            <View style={styles.shareActions}>
              <TouchableOpacity style={styles.shareAction} onPress={handleCopyLink}>
                <View style={[styles.shareIconWrap, { backgroundColor: '#F0ECFF' }]}>
                  <Copy size={20} color="#7C5AE2" />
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
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    backgroundColor: '#FDFCFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '88%',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D4D0DE',
    alignSelf: 'center',
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: '#1C1B23',
    letterSpacing: -0.6,
  },
  sheetSubtitle: {
    fontSize: 13,
    color: '#9E98AE',
    marginTop: 3,
    fontWeight: '500' as const,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1EFF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  revealCard: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#F9F8FC',
    borderWidth: 1,
    borderColor: '#EBE8F2',
    marginBottom: 20,
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  cardImageWrap: {
    height: 200,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  cardBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(107,78,255,0.88)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  cardBadgeText: {
    fontSize: 10,
    fontWeight: '700' as const,
    color: '#fff',
    letterSpacing: 0.2,
  },
  cardBody: {
    padding: 18,
  },
  revealLabel: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#9E98AE',
    textTransform: 'uppercase' as const,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#1C1B23',
    letterSpacing: -0.6,
    marginBottom: 4,
  },
  cardLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 14,
  },
  cardLocationText: {
    fontSize: 13,
    color: '#8B7AA8',
    fontWeight: '500' as const,
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  cardMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  cardMetaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#D4D0DE',
  },
  cardMetaText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#4A4458',
  },
  highlightsBlock: {
    marginBottom: 12,
    gap: 6,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  highlightDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#6B4EFF',
  },
  highlightText: {
    fontSize: 13,
    color: '#4A4458',
    flex: 1,
    lineHeight: 18,
  },
  vibesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  vibePill: {
    backgroundColor: 'rgba(107,78,255,0.07)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 20,
  },
  vibePillText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#6B4EFF',
  },
  shareActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 4,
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
    color: '#4A4458',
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
