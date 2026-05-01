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
import { useColors, SPACING, RADIUS, OVERLAYS } from '@/constants/design';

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
  const colors = useColors();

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
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>Share Trip</Text>
              <Text style={[styles.sheetSubtitle, { color: colors.textMuted }]}>Share your trip as a reveal card</Text>
            </View>
            <TouchableOpacity style={[styles.closeButton, { backgroundColor: colors.surfaceRaised }]} onPress={onClose}>
              <X size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={[styles.revealCard, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}>
              <View style={styles.cardImageWrap}>
                <Image source={{ uri: trip.image }} style={styles.cardImage} />
                <LinearGradient
                  colors={['transparent', OVERLAYS.scrimPhoto]}
                  style={styles.cardGradient}
                />
                <View style={[styles.cardBadge, { backgroundColor: colors.accent + 'E0' }]}>
                  <Sparkles size={9} color={colors.textPrimary} />
                  <Text style={[styles.cardBadgeText, { color: colors.textPrimary }]}>Made with TripFind</Text>
                </View>
              </View>

              <View style={styles.cardBody}>
                <Text style={[styles.revealLabel, { color: colors.textMuted }]}>This reel becomes...</Text>
                <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{trip.title}</Text>
                <View style={styles.cardLocationRow}>
                  <MapPin size={12} color={colors.textMuted} />
                  <Text style={[styles.cardLocationText, { color: colors.textSecondary }]}>{trip.destination}</Text>
                </View>

                <View style={styles.cardMetaRow}>
                  <View style={styles.cardMetaItem}>
                    <Calendar size={13} color={colors.accent} />
                    <Text style={[styles.cardMetaText, { color: colors.textSecondary }]}>{trip.duration}</Text>
                  </View>
                  <View style={[styles.cardMetaDot, { backgroundColor: colors.border }]} />
                  <View style={styles.cardMetaItem}>
                    <DollarSign size={13} color={colors.accent} />
                    <Text style={[styles.cardMetaText, { color: colors.textSecondary }]}>{trip.budget}</Text>
                  </View>
                </View>

                {trip.highlights.length > 0 && (
                  <View style={styles.highlightsBlock}>
                    {trip.highlights.slice(0, 3).map((h, idx) => (
                      <View key={idx} style={styles.highlightRow}>
                        <View style={[styles.highlightDot, { backgroundColor: colors.accent }]} />
                        <Text style={[styles.highlightText, { color: colors.textSecondary }]}>{h}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {trip.vibes.length > 0 && (
                  <View style={styles.vibesRow}>
                    {trip.vibes.slice(0, 4).map((v, idx) => (
                      <View key={idx} style={[styles.vibePill, { backgroundColor: colors.accent + '1A' }]}>
                        <Text style={[styles.vibePillText, { color: colors.accent }]}>{v}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>

            <View style={styles.shareActions}>
              <TouchableOpacity style={styles.shareAction} onPress={handleCopyLink}>
                <View style={[styles.shareIconWrap, { backgroundColor: colors.accent + '1A' }]}>
                  <Copy size={20} color={colors.accent} />
                </View>
                <Text style={[styles.shareActionLabel, { color: colors.textSecondary }]}>Copy Link</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.shareAction} onPress={handleShareInstagram}>
                <View style={[styles.shareIconWrap, { backgroundColor: colors.accent + '1A' }]}>
                  <View style={styles.igIcon}>
                    <Text style={styles.igIconText}>IG</Text>
                  </View>
                </View>
                <Text style={[styles.shareActionLabel, { color: colors.textSecondary }]}>Story</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.shareAction} onPress={handleShareNative}>
                <View style={[styles.shareIconWrap, { backgroundColor: colors.accent + '1A' }]}>
                  <MessageCircle size={20} color={colors.accent} />
                </View>
                <Text style={[styles.shareActionLabel, { color: colors.textSecondary }]}>Messages</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.shareAction} onPress={handleShareNative}>
                <View style={[styles.shareIconWrap, { backgroundColor: colors.accent + '1A' }]}>
                  <Send size={20} color={colors.accent} />
                </View>
                <Text style={[styles.shareActionLabel, { color: colors.textSecondary }]}>More</Text>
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
    backgroundColor: OVERLAYS.scrim,
  },
  sheet: {
    borderTopLeftRadius: RADIUS.large + 8,
    borderTopRightRadius: RADIUS.large + 8,
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.huge - 8,
    maxHeight: '88%',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.xl,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  sheetSubtitle: {
    fontSize: 13,
    marginTop: 3,
    fontWeight: '500',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  revealCard: {
    borderRadius: RADIUS.large,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: SPACING.xl,
    shadowColor: '#000',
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
    top: SPACING.md,
    right: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 5,
    borderRadius: SPACING.sm + 2,
  },
  cardBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  cardBody: {
    padding: SPACING.lg + 2,
  },
  revealLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.6,
    marginBottom: 4,
  },
  cardLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: SPACING.md,
  },
  cardLocationText: {
    fontSize: 13,
    fontWeight: '500',
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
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
  },
  cardMetaText: {
    fontSize: 13,
    fontWeight: '600',
  },
  highlightsBlock: {
    marginBottom: SPACING.md,
    gap: 6,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
  },
  highlightDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  highlightText: {
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
  vibesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  vibePill: {
    paddingHorizontal: SPACING.sm + 3,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  vibePillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  shareActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 4,
    paddingBottom: SPACING.sm,
  },
  shareAction: {
    alignItems: 'center',
    gap: SPACING.sm,
  },
  shareIconWrap: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.medium + 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareActionLabel: {
    fontSize: 12,
    fontWeight: '500',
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
    fontWeight: '800',
    color: '#fff',
  },
});
