import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
  Platform,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Sparkles, Copy, MessageCircle, Send, RefreshCw } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import TripStoryCard from '@/components/TripStoryCard';
import { useTripCollaboration } from '@/contexts/TripCollaborationContext';

export default function TripStoryScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const { getTripById, generateStory } = useTripCollaboration();
  const resolvedId = tripId ?? '1';
  const trip = getTripById(resolvedId);

  const [isGenerating, setIsGenerating] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const story = trip?.story ?? null;

  useEffect(() => {
    if (story) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]).start();
    }
  }, [story, fadeAnim, slideAnim]);

  const handleGenerate = useCallback(async () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setIsGenerating(true);
    fadeAnim.setValue(0);
    slideAnim.setValue(30);

    await new Promise(resolve => setTimeout(resolve, 2000));
    generateStory(resolvedId);
    setIsGenerating(false);

    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    console.log('[Story] Generated story for trip:', resolvedId);
  }, [resolvedId, generateStory, fadeAnim, slideAnim]);

  const handleCopyLink = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    Alert.alert('Link Copied', 'Story link copied to clipboard.');
    console.log('[Story] Link copied');
  }, []);

  const handleShareNative = useCallback(async () => {
    if (!story) return;
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Share', 'Link copied to clipboard!');
      } else {
        await Share.share({
          title: `${story.title} - TripFind`,
          message: `Check out my trip recap: ${story.title}\n${story.duration} • ${story.budget}\n\ntripfind.app/story/${story.id}`,
        });
      }
    } catch (e) {
      console.log('[Story] Share error:', e);
    }
  }, [story]);

  const handleShareInstagram = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    Alert.alert('Instagram Story', 'Trip recap card saved! Open Instagram to share to your story.');
    console.log('[Story] Instagram share');
  }, []);

  if (!trip) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Trip Story' }} />
        <View style={styles.center}>
          <Text style={styles.emptyText}>Trip not found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Trip Recap' }} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {!story && !isGenerating && (
          <View style={styles.generateSection}>
            <View style={styles.generateIcon}>
              <Sparkles size={32} color="#7C5AE2" />
            </View>
            <Text style={styles.generateTitle}>Create Trip Recap</Text>
            <Text style={styles.generateSubtitle}>
              Generate a beautiful shareable recap from your trip itinerary and photos.
            </Text>
            <TouchableOpacity
              style={styles.generateButton}
              onPress={handleGenerate}
              activeOpacity={0.85}
              testID="generate-story-btn"
            >
              <Sparkles size={18} color="#fff" />
              <Text style={styles.generateButtonText}>Generate Recap</Text>
            </TouchableOpacity>
          </View>
        )}

        {isGenerating && (
          <View style={styles.loadingSection}>
            <ActivityIndicator size="large" color="#7C5AE2" />
            <Text style={styles.loadingTitle}>Creating your recap...</Text>
            <Text style={styles.loadingSubtitle}>Combining your itinerary and photos</Text>
          </View>
        )}

        {story && !isGenerating && (
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            <TripStoryCard story={story} />

            <View style={styles.shareSection}>
              <Text style={styles.shareTitle}>Share Your Recap</Text>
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
            </View>

            <TouchableOpacity
              style={styles.regenerateButton}
              onPress={handleGenerate}
              activeOpacity={0.8}
            >
              <RefreshCw size={16} color="#7C5AE2" />
              <Text style={styles.regenerateText}>Regenerate Recap</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scrollContent: {
    paddingVertical: 24,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  generateSection: {
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 80,
  },
  generateIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  generateTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#1F2937',
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  generateSubtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#7C5AE2',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 32,
    shadowColor: '#7C5AE2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#fff',
  },
  loadingSection: {
    alignItems: 'center',
    paddingTop: 100,
    gap: 16,
  },
  loadingTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1F2937',
  },
  loadingSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  shareSection: {
    paddingHorizontal: 20,
    marginTop: 28,
  },
  shareTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1F2937',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  shareActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  shareAction: {
    alignItems: 'center',
    gap: 8,
  },
  shareIconWrap: {
    width: 54,
    height: 54,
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
  regenerateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
    paddingVertical: 14,
    marginHorizontal: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#7C5AE2',
  },
  regenerateText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#7C5AE2',
  },
});
