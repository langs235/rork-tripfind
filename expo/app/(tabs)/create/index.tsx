import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Modal,
  TextInput,
  Platform,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Link2, ImagePlus, Sparkles, X, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { usePendingMedia } from '@/contexts/PendingMediaContext';
import { supabase } from '@/lib/supabase';
import { getRecentConfirmedExamples } from '@/lib/imagelearning';
import { useUsage } from '@/hooks/useUsage';
import PaywallModal from '@/components/PaywallModal';

const VIBE_SUGGESTIONS = [
  'Luxury island with caves and turquoise water',
  'Budget backpacking through Japan',
  'Romantic Santorini sunset trip',
  'Adventure in Bali with waterfalls',
  'Cozy European village with great food',
  'Safari and wildlife in Kenya',
] as const;

export default function CreateScreen() {
  const router = useRouter();
  const { colors, isDarkMode } = useAppSettings();
  const { user } = useAuth();
  const { setPendingMedia } = usePendingMedia();

  const headlineOpacity = useRef(new Animated.Value(0)).current;
  const headlineTranslate = useRef(new Animated.Value(14)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const cardAnimations = useRef(
    [0, 1, 2].map(() => ({
      opacity: new Animated.Value(0),
      translate: new Animated.Value(20),
    }))
  ).current;
  const footerOpacity = useRef(new Animated.Value(0)).current;

  const { canDetect, usage } = useUsage(user?.id);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [showVibeModal, setShowVibeModal] = useState(false);
  const [vibeInput, setVibeInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [paywallVisible, setPaywallVisible] = useState(false);

  interface BuiltTrip {
    id: string;
    cluster_key: string;
    destination_country: string;
    destination_emoji: string | null;
    status: 'generating' | 'generated';
    generated_trip_request_id: string | null;
  }
  const [builtTrips, setBuiltTrips] = useState<BuiltTrip[]>([]);

  const loadBuiltTrips = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('clusters')
      .select('id, cluster_key, destination_country, destination_emoji, status, generated_trip_request_id')
      .eq('user_id', user.id)
      .in('status', ['generating', 'generated'])
      .order('updated_at', { ascending: false })
      .limit(3);
    if (data) setBuiltTrips(data as BuiltTrip[]);
  }, [user]);

  useFocusEffect(useCallback(() => { void loadBuiltTrips(); }, [loadBuiltTrips]));

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(headlineOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(headlineTranslate, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
      Animated.timing(subtitleOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.stagger(
        90,
        cardAnimations.map((anim) =>
          Animated.parallel([
            Animated.timing(anim.opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.timing(anim.translate, { toValue: 0, duration: 300, useNativeDriver: true }),
          ])
        )
      ),
      Animated.timing(footerOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();
  }, [headlineOpacity, headlineTranslate, subtitleOpacity, cardAnimations, footerOpacity]);

  // Upload photo to Supabase Storage and insert media_inputs row (requires active session)
  const uploadPhotoAndDetect = useCallback(async (uri: string) => {
    if (!canDetect) {
      setPaywallVisible(true);
      return;
    }
    setIsUploading(true);
    try {
      // Convert to JPEG (handles HEIC and any other format from iOS/Android)
      const manipulated = await ImageManipulator.manipulateAsync(
        uri,
        [],
        { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG }
      );

      // Read as base64 via FileSystem — avoids React Native blob corruption on mobile
      const base64 = await FileSystem.readAsStringAsync(manipulated.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Decode base64 → ArrayBuffer for a clean binary upload
      const binaryString = atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const fileName = `${user.id}/${Date.now()}.jpg`;

      // Upload to Supabase Storage bucket "media"
      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(fileName, bytes, { contentType: 'image/jpeg' });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage.from('media').getPublicUrl(fileName);

      // Fetch recent confirmed examples for Claude context (best-effort, non-blocking)
      const referenceExamples = await getRecentConfirmedExamples(5);

      // Insert row into media_inputs
      const { data: mediaRow, error: insertError } = await supabase
        .from('media_inputs')
        .insert({
          user_id: user.id,
          type: 'image',
          source_url: urlData.publicUrl,
          storage_path: fileName,
          processing_status: 'pending',
          reference_examples: referenceExamples.length > 0 ? referenceExamples : null,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Trigger Edge Function via direct fetch (fire-and-forget)
      fetch('https://tbxbmdlndvemiswbhygk.supabase.co/functions/v1/process-location', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRieGJtZGxuZHZlbWlzd2JoeWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ4NzMsImV4cCI6MjA4ODM5MDg3M30.lwTd9A5xaMeKi7ASNL3XkcXHudF-BqE2Vfu-BLaejGo',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRieGJtZGxuZHZlbWlzd2JoeWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ4NzMsImV4cCI6MjA4ODM5MDg3M30.lwTd9A5xaMeKi7ASNL3XkcXHudF-BqE2Vfu-BLaejGo',
        },
        body: JSON.stringify({ mediaId: mediaRow.id }),
      }).then(r => r.json()).then(d => console.log('[process-location] response:', d)).catch(e => Alert.alert('Edge Function Error', String(e)));

      // Navigate to detecting screen
      router.push({
        pathname: '/(tabs)/(trips)/detecting',
        params: { mediaId: mediaRow.id },
      });
    } catch (err: unknown) {
      console.error('[Create] Upload error:', err);
      Alert.alert('Upload failed', 'Could not upload the photo. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }, [user, router]);

  // Insert TikTok/Instagram link row into media_inputs (requires active session)
  const submitLinkAndDetect = useCallback(async (link: string) => {
    if (!canDetect) {
      setPaywallVisible(true);
      return;
    }
    const isInstagram = link.includes('instagram.com') || link.includes('instagr.am');
    const isTikTok = link.includes('tiktok.com') || link.includes('vm.tiktok.com');

    if (!isInstagram && !isTikTok) {
      Alert.alert('Unsupported link', 'Please paste a TikTok or Instagram Reels link.');
      return;
    }

    if (isInstagram) {
      Alert.alert('Instagram coming soon', 'Instagram Reels detection is not supported yet. Try a TikTok link instead.');
      return;
    }

    setIsUploading(true);
    try {
      // Fetch recent confirmed examples for Claude context (best-effort, non-blocking)
      const referenceExamples = await getRecentConfirmedExamples(5);

      const { data: mediaRow, error: insertError } = await supabase
        .from('media_inputs')
        .insert({
          user_id: user.id,
          type: 'tiktok',
          source_url: link,
          storage_path: null,
          processing_status: 'pending',
          reference_examples: referenceExamples.length > 0 ? referenceExamples : null,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Trigger Edge Function via direct fetch (fire-and-forget)
      fetch('https://tbxbmdlndvemiswbhygk.supabase.co/functions/v1/process-location', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRieGJtZGxuZHZlbWlzd2JoeWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ4NzMsImV4cCI6MjA4ODM5MDg3M30.lwTd9A5xaMeKi7ASNL3XkcXHudF-BqE2Vfu-BLaejGo',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRieGJtZGxuZHZlbWlzd2JoeWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ4NzMsImV4cCI6MjA4ODM5MDg3M30.lwTd9A5xaMeKi7ASNL3XkcXHudF-BqE2Vfu-BLaejGo',
        },
        body: JSON.stringify({ mediaId: mediaRow.id }),
      }).then(r => r.json()).then(d => console.log('[process-location] response:', d)).catch(e => Alert.alert('Edge Function Error', String(e)));

      router.push({
        pathname: '/(tabs)/(trips)/detecting',
        params: { mediaId: mediaRow.id },
      });
    } catch (err: unknown) {
      console.error('[Create] Link insert error:', err);
      Alert.alert('Error', 'Could not submit the link. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }, [user, router]);

  const handlePasteLink = useCallback(() => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLinkInput('');
    setShowLinkModal(true);
  }, []);

  const handleLinkSubmit = useCallback(async () => {
    const trimmed = linkInput.trim();
    if (!trimmed) {
      Alert.alert('Missing link', 'Please enter a URL to continue.');
      return;
    }
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowLinkModal(false);
    setLinkInput('');
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      void submitLinkAndDetect(trimmed);
    } else {
      setPendingMedia({ type: 'tiktok', sourceUrl: trimmed });
      router.push('/(tabs)/(trips)/auth-wall');
    }
  }, [linkInput, submitLinkAndDetect, setPendingMedia, router]);

  const handleUploadPhoto = useCallback(async () => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (!result.canceled && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          await uploadPhotoAndDetect(uri);
        } else {
          setPendingMedia({ type: 'image', localUri: uri });
          router.push('/(tabs)/(trips)/auth-wall');
        }
      }
    } catch (err) {
      console.error('[Create] Image picker error:', err);
      Alert.alert('Error', 'Could not open gallery. Please try again.');
    }
  }, [uploadPhotoAndDetect, setPendingMedia, router]);

  const handleDescribeVibe = useCallback(() => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setVibeInput('');
    setShowVibeModal(true);
  }, []);

  const handleVibeSubmit = useCallback(async () => {
    const trimmed = vibeInput.trim();
    if (!trimmed) {
      Alert.alert('Missing description', 'Please describe a vibe or destination.');
      return;
    }
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowVibeModal(false);
    setVibeInput('');
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      router.push({
        pathname: '/(tabs)/(trips)/trip-filters',
        params: { destinationName: trimmed, destinationCountry: '', source: 'vibe' },
      });
    } else {
      setPendingMedia({ type: 'vibe', description: trimmed });
      router.push('/(tabs)/(trips)/auth-wall');
    }
  }, [vibeInput, router, setPendingMedia]);

  const handleVibeSuggestion = useCallback((suggestion: string) => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setVibeInput(suggestion);
  }, []);

  const ACTION_ITEMS = [
    {
      id: 'link',
      label: 'Paste Reel / Link',
      subtitle: 'From Instagram, TikTok, or any URL',
      icon: Link2,
      accentColor: '#E8475F',
      iconBg: isDarkMode ? '#2A1418' : '#FEF1F2',
      onPress: handlePasteLink,
    },
    {
      id: 'photo',
      label: 'Upload Photo',
      subtitle: 'A place that caught your eye',
      icon: ImagePlus,
      accentColor: '#0E8FD2',
      iconBg: isDarkMode ? '#0F1D2C' : '#EEF7FD',
      onPress: handleUploadPhoto,
    },
    {
      id: 'vibe',
      label: 'Describe a Vibe',
      subtitle: '"Cozy village with great food"',
      icon: Sparkles,
      accentColor: '#D4810B',
      iconBg: isDarkMode ? '#251C0E' : '#FDF8EF',
      onPress: handleDescribeVibe,
    },
  ] as const;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isDarkMode
          ? [colors.backgroundColor, '#12101C', '#170F26', '#0E0B14']
          : ['#EBE3FF', '#E2D8FC', '#E9E0FF', '#F0EAFF', '#F6F3FF']
        }
        style={StyleSheet.absoluteFill}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
      />

      {/* Upload overlay */}
      {isUploading && (
        <View style={styles.uploadOverlay}>
          <View style={styles.uploadCard}>
            <ActivityIndicator size="large" color="#6B4EFF" />
            <Text style={styles.uploadText}>Uploading...</Text>
          </View>
        </View>
      )}

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.content}>
            <Animated.View style={[styles.brandContainer, { opacity: headlineOpacity }]}>
              <Sparkles size={13} color={isDarkMode ? colors.primary : '#7C5AE2'} strokeWidth={2} />
              <Text style={[styles.brand, { color: isDarkMode ? colors.primary : '#7C5AE2' }]}>
                TripFind
              </Text>
            </Animated.View>

            <View style={styles.headlineBlock}>
              <Animated.Text
                style={[
                  styles.headline,
                  { color: colors.text },
                  { opacity: headlineOpacity, transform: [{ translateY: headlineTranslate }] },
                ]}
              >
                Turn inspiration{'\n'}into a trip
              </Animated.Text>
              <Animated.Text
                style={[
                  styles.subtitle,
                  { color: isDarkMode ? colors.textTertiary : '#6B6087' },
                  { opacity: subtitleOpacity },
                ]}
              >
                Paste a reel, upload a photo, or describe your vibe.
              </Animated.Text>
            </View>

            <View style={styles.actions}>
              {ACTION_ITEMS.map((item, index) => {
                const IconComp = item.icon;
                const anim = cardAnimations[index];
                return (
                  <Animated.View
                    key={item.id}
                    style={{ opacity: anim.opacity, transform: [{ translateY: anim.translate }] }}
                  >
                    <TouchableOpacity
                      style={[
                        styles.actionRow,
                        {
                          backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.82)',
                          borderColor: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(124,90,226,0.08)',
                          opacity: isUploading ? 0.5 : 1,
                        },
                      ]}
                      activeOpacity={0.7}
                      onPress={item.onPress}
                      disabled={isUploading}
                      testID={`create-action-${item.id}`}
                    >
                      <View style={[styles.actionIconWrap, { backgroundColor: item.iconBg }]}>
                        <IconComp size={20} color={item.accentColor} strokeWidth={2} />
                      </View>
                      <View style={styles.actionText}>
                        <Text style={[styles.actionLabel, { color: colors.text }]}>{item.label}</Text>
                        <Text style={[styles.actionSubtitle, { color: isDarkMode ? colors.textMuted : '#8C829E' }]}>
                          {item.subtitle}
                        </Text>
                      </View>
                      <ChevronRight size={16} color={isDarkMode ? colors.textMuted : '#B5ADC4'} />
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </View>

            <Animated.View style={[styles.footerLinks, { opacity: footerOpacity }]}>
              <Text style={[styles.footerHint, { color: isDarkMode ? colors.textMuted : '#9B91AC' }]}>
                AI detects your destination and builds a full trip in minutes.
              </Text>
            </Animated.View>

            {builtTrips.length > 0 && (
              <View style={styles.builtSection}>
                <Text style={[styles.builtTitle, { color: colors.text }]}>
                  Built just for you
                </Text>
                {builtTrips.map((trip) => (
                  <TouchableOpacity
                    key={trip.id}
                    style={[
                      styles.builtCard,
                      {
                        backgroundColor: isDarkMode ? 'rgba(155,89,182,0.12)' : '#F5F0FF',
                        borderColor: isDarkMode ? 'rgba(155,89,182,0.35)' : '#D8C8FF',
                      },
                    ]}
                    activeOpacity={trip.status === 'generated' ? 0.75 : 1}
                    disabled={trip.status !== 'generated'}
                    onPress={() => {
                      if (trip.status === 'generated' && trip.generated_trip_request_id) {
                        router.push({
                          pathname: '/(tabs)/(trips)/trip-results',
                          params: { tripRequestId: trip.generated_trip_request_id },
                        });
                      }
                    }}
                  >
                    <Text style={styles.builtEmoji}>{trip.destination_emoji ?? '🌍'}</Text>
                    <View style={styles.builtInfo}>
                      <Text style={[styles.builtCountry, { color: colors.text }]}>
                        {trip.destination_country}
                      </Text>
                      <Text style={[styles.builtSub, { color: colors.textSecondary }]}>
                        {trip.status === 'generated' ? 'Tap to see your trip' : 'Building your itinerary...'}
                      </Text>
                    </View>
                    {trip.status === 'generating' ? (
                      <ActivityIndicator size="small" color="#9B59B6" />
                    ) : (
                      <ChevronRight size={16} color="#9B59B6" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Link Modal */}
      <Modal visible={showLinkModal} transparent animationType="slide" onRequestClose={() => setShowLinkModal(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setShowLinkModal(false)} />
          <View style={[styles.modalSheet, { backgroundColor: isDarkMode ? colors.surface : '#fff' }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Paste Reel / Link</Text>
              <TouchableOpacity
                onPress={() => setShowLinkModal(false)}
                style={[styles.modalClose, { backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F3F4F6' }]}
              >
                <X size={20} color={colors.textTertiary} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.modalHint, { color: colors.textTertiary }]}>
              Paste a TikTok or Instagram link. AI will detect the destination.
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F9FAFB',
                  color: colors.text,
                  borderColor: isDarkMode ? colors.border : '#E5E7EB',
                },
              ]}
              placeholder="https://tiktok.com/... or instagram.com/reel/..."
              placeholderTextColor={colors.textMuted}
              value={linkInput}
              onChangeText={setLinkInput}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              autoFocus
              testID="link-input"
            />
            <TouchableOpacity
              style={[styles.modalSubmitButton, !linkInput.trim() && styles.modalSubmitDisabled]}
              onPress={handleLinkSubmit}
              activeOpacity={linkInput.trim() ? 0.8 : 1}
              testID="link-submit"
            >
              <Text style={styles.modalSubmitText}>Detect Location</Text>
              <ChevronRight size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Vibe Modal */}
      <Modal visible={showVibeModal} transparent animationType="slide" onRequestClose={() => setShowVibeModal(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setShowVibeModal(false)} />
          <View style={[styles.modalSheet, { backgroundColor: isDarkMode ? colors.surface : '#fff' }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Describe a Vibe</Text>
              <TouchableOpacity
                onPress={() => setShowVibeModal(false)}
                style={[styles.modalClose, { backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F3F4F6' }]}
              >
                <X size={20} color={colors.textTertiary} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.modalHint, { color: colors.textTertiary }]}>
              Describe your dream trip. Be as specific or vague as you like.
            </Text>
            <TextInput
              style={[
                styles.modalTextarea,
                {
                  backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F9FAFB',
                  color: colors.text,
                  borderColor: isDarkMode ? colors.border : '#E5E7EB',
                },
              ]}
              placeholder='"Cozy village in Portugal with great food and sunsets"'
              placeholderTextColor={colors.textMuted}
              value={vibeInput}
              onChangeText={setVibeInput}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              autoFocus
              testID="vibe-input"
            />
            <View style={styles.suggestionsSection}>
              <Text style={[styles.suggestionsLabel, { color: colors.textTertiary }]}>Try one of these:</Text>
              <View style={styles.suggestionsGrid}>
                {VIBE_SUGGESTIONS.map((s, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[
                      styles.suggestionChip,
                      {
                        backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F8F5FF',
                        borderColor: isDarkMode ? colors.border : '#E8E0FD',
                      },
                      vibeInput === s && {
                        backgroundColor: isDarkMode ? '#3B2A6E' : '#EDE5FF',
                        borderColor: isDarkMode ? colors.primary : '#7C5AE2',
                      },
                    ]}
                    onPress={() => handleVibeSuggestion(s)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.suggestionText,
                        { color: vibeInput === s ? (isDarkMode ? colors.primary : '#7C5AE2') : colors.textSecondary },
                      ]}
                      numberOfLines={1}
                    >
                      {s}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <TouchableOpacity
              style={[styles.modalSubmitButton, !vibeInput.trim() && styles.modalSubmitDisabled]}
              onPress={handleVibeSubmit}
              activeOpacity={vibeInput.trim() ? 0.8 : 1}
              testID="vibe-submit"
            >
              <Sparkles size={18} color="#fff" />
              <Text style={styles.modalSubmitText}>Plan This Trip</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <PaywallModal
        visible={paywallVisible}
        onClose={() => setPaywallVisible(false)}
        limitType="detection"
        currentTier={usage.tier}
        used={usage.detections_used}
        limit={usage.detections_limit ?? 5}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center' },
  content: { paddingHorizontal: 28, paddingVertical: 20 },
  brandContainer: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 32 },
  brand: { fontSize: 11, fontWeight: '700' as const, letterSpacing: 3.5, textTransform: 'uppercase' as const },
  headlineBlock: { marginBottom: 56 },
  headline: { fontSize: 36, fontWeight: '800' as const, letterSpacing: -1, lineHeight: 42 },
  subtitle: { fontSize: 15, lineHeight: 23, marginTop: 14, fontWeight: '400' as const, letterSpacing: 0.15 },
  actions: { gap: 10 },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 16,
    gap: 14,
    borderWidth: 1,
  },
  actionIconWrap: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  actionText: { flex: 1 },
  actionLabel: { fontSize: 16, fontWeight: '600' as const, marginBottom: 2, letterSpacing: -0.2 },
  actionSubtitle: { fontSize: 12, fontWeight: '400' as const, letterSpacing: 0.05 },
  footerLinks: { alignItems: 'center', marginTop: 52 },
  footerHint: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    zIndex: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  uploadText: { fontSize: 15, fontWeight: '600' as const, color: '#1A1A1A' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '85%',
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D4D0DE',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  modalTitle: { fontSize: 20, fontWeight: '700' as const, letterSpacing: -0.4 },
  modalClose: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  modalHint: { fontSize: 14, lineHeight: 20, marginBottom: 16 },
  modalInput: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    borderWidth: 1,
    marginBottom: 16,
    letterSpacing: 0.1,
  },
  modalTextarea: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    borderWidth: 1,
    minHeight: 100,
    marginBottom: 12,
    lineHeight: 22,
    letterSpacing: 0.1,
  },
  suggestionsSection: { marginBottom: 16 },
  suggestionsLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  suggestionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  suggestionChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  suggestionText: { fontSize: 13, fontWeight: '500' as const },
  modalSubmitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#6B4EFF',
    borderRadius: 14,
    paddingVertical: 16,
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  modalSubmitDisabled: { opacity: 0.45 },
  modalSubmitText: { fontSize: 16, fontWeight: '600' as const, color: '#fff' },
  builtSection: { marginTop: 32, gap: 10 },
  builtTitle: { fontSize: 13, fontWeight: '700' as const, letterSpacing: 0.4, textTransform: 'uppercase' as const, opacity: 0.6, marginBottom: 2 },
  builtCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 13,
    paddingHorizontal: 14,
    gap: 12,
  },
  builtEmoji: { fontSize: 28 },
  builtInfo: { flex: 1 },
  builtCountry: { fontSize: 15, fontWeight: '600' as const, letterSpacing: -0.2 },
  builtSub: { fontSize: 12, marginTop: 1 },
});
