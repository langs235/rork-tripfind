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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Link2, ImagePlus, Sparkles, Compass, Heart, X, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { useAppSettings } from '@/contexts/AppSettingsContext';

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

  const headlineOpacity = useRef(new Animated.Value(0)).current;
  const headlineTranslate = useRef(new Animated.Value(18)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const cardAnimations = useRef(
    [0, 1, 2].map(() => ({
      opacity: new Animated.Value(0),
      translate: new Animated.Value(24),
    }))
  ).current;
  const discoverOpacity = useRef(new Animated.Value(0)).current;

  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [showVibeModal, setShowVibeModal] = useState(false);
  const [vibeInput, setVibeInput] = useState('');

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(headlineOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(headlineTranslate, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.stagger(
        100,
        cardAnimations.map((anim) =>
          Animated.parallel([
            Animated.timing(anim.opacity, {
              toValue: 1,
              duration: 350,
              useNativeDriver: true,
            }),
            Animated.timing(anim.translate, {
              toValue: 0,
              duration: 350,
              useNativeDriver: true,
            }),
          ])
        )
      ),
      Animated.timing(discoverOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [headlineOpacity, headlineTranslate, subtitleOpacity, cardAnimations, discoverOpacity]);

  const handlePasteLink = useCallback(() => {
    console.log('Create: opening link input modal');
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setLinkInput('');
    setShowLinkModal(true);
  }, []);

  const handleLinkSubmit = useCallback(() => {
    const trimmed = linkInput.trim();
    if (!trimmed) {
      Alert.alert('Missing link', 'Please enter a URL to continue.');
      return;
    }
    console.log('Create: link submitted:', trimmed);
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setShowLinkModal(false);
    setLinkInput('');
    router.push({
      pathname: '/(tabs)/(trips)/create-trip',
      params: { prefill: trimmed, source: 'link' },
    });
  }, [linkInput, router]);

  const handleUploadPhoto = useCallback(async () => {
    console.log('Create: opening image picker');
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (!result.canceled && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        console.log('Create: photo selected:', uri);
        router.push({
          pathname: '/(tabs)/(trips)/create-trip',
          params: { prefill: uri, source: 'photo' },
        });
      }
    } catch (err) {
      console.error('Create: image picker error:', err);
      Alert.alert('Error', 'Could not open gallery. Please try again.');
    }
  }, [router]);

  const handleDescribeVibe = useCallback(() => {
    console.log('Create: opening vibe input');
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setVibeInput('');
    setShowVibeModal(true);
  }, []);

  const handleVibeSubmit = useCallback(() => {
    const trimmed = vibeInput.trim();
    if (!trimmed) {
      Alert.alert('Missing description', 'Please describe a vibe or destination.');
      return;
    }
    console.log('Create: vibe submitted:', trimmed);
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setShowVibeModal(false);
    setVibeInput('');
    router.push({
      pathname: '/(tabs)/(trips)/create-trip',
      params: { prefill: trimmed, source: 'vibe' },
    });
  }, [vibeInput, router]);

  const handleVibeSuggestion = useCallback((suggestion: string) => {
    console.log('Create: vibe suggestion tapped:', suggestion);
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setVibeInput(suggestion);
  }, []);

  const handleDiscover = useCallback(() => {
    console.log('Navigate to Discover');
    router.push('/(tabs)/discover');
  }, [router]);

  const handleSwipeMode = useCallback(() => {
    console.log('Navigate to Swipe Mode via Discover');
    router.push('/(tabs)/discover');
  }, [router]);

  const ACTION_ITEMS = [
    {
      id: 'link',
      label: 'Paste Reel / Link',
      subtitle: 'From Instagram, TikTok, or any URL',
      icon: Link2,
      color: '#FF6B6B',
      bg: isDarkMode ? '#2A1A1A' : '#FFF0F0',
      onPress: handlePasteLink,
    },
    {
      id: 'photo',
      label: 'Upload Photo',
      subtitle: 'A place that caught your eye',
      icon: ImagePlus,
      color: '#0EA5E9',
      bg: isDarkMode ? '#1A2230' : '#EFF8FF',
      onPress: handleUploadPhoto,
    },
    {
      id: 'vibe',
      label: 'Describe a Vibe',
      subtitle: '"Cozy village with great food"',
      icon: Sparkles,
      color: '#F59E0B',
      bg: isDarkMode ? '#2A2210' : '#FFFBEB',
      onPress: handleDescribeVibe,
    },
  ] as const;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isDarkMode ? [colors.backgroundColor, colors.backgroundColor] : ['#F7F5FF', '#EFEAFF']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.content}>
          <View style={styles.brandRow}>
            <Animated.Text
              style={[
                styles.brand,
                { color: colors.primary, opacity: headlineOpacity },
              ]}
            >
              TripFind
            </Animated.Text>
          </View>

          <View style={styles.header}>
            <Animated.Text
              style={[
                styles.headline,
                { color: colors.text },
                {
                  opacity: headlineOpacity,
                  transform: [{ translateY: headlineTranslate }],
                },
              ]}
            >
              Turn inspiration{'\n'}into a trip
            </Animated.Text>
            <Animated.Text
              style={[
                styles.subtitle,
                { color: colors.textTertiary, opacity: subtitleOpacity },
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
                  style={{
                    opacity: anim.opacity,
                    transform: [{ translateY: anim.translate }],
                  }}
                >
                  <TouchableOpacity
                    style={[
                      styles.actionRow,
                      {
                        backgroundColor: isDarkMode ? colors.surface : '#FFFFFF',
                        borderColor: isDarkMode ? colors.border : '#F0EDF7',
                      },
                    ]}
                    activeOpacity={0.7}
                    onPress={item.onPress}
                    testID={`create-action-${item.id}`}
                  >
                    <View
                      style={[
                        styles.actionIconWrap,
                        { backgroundColor: item.bg },
                      ]}
                    >
                      <IconComp size={20} color={item.color} strokeWidth={2} />
                    </View>
                    <View style={styles.actionText}>
                      <Text
                        style={[styles.actionLabel, { color: colors.text }]}
                      >
                        {item.label}
                      </Text>
                      <Text
                        style={[
                          styles.actionSubtitle,
                          { color: colors.textMuted },
                        ]}
                      >
                        {item.subtitle}
                      </Text>
                    </View>
                    <ChevronRight size={18} color={colors.textMuted} />
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>

          <Animated.View style={[styles.bottomLinks, { opacity: discoverOpacity }]}>
            <TouchableOpacity
              style={styles.discoverButton}
              onPress={handleDiscover}
              activeOpacity={0.6}
              testID="create-discover-link"
            >
              <Compass size={15} color={colors.textMuted} strokeWidth={1.8} />
              <Text style={[styles.discoverText, { color: colors.textMuted }]}>
                Need inspiration?{' '}
                <Text style={[styles.discoverLink, { color: colors.primary }]}>
                  Discover
                </Text>
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.swipeButton}
              onPress={handleSwipeMode}
              activeOpacity={0.6}
              testID="create-swipe-link"
            >
              <Heart size={13} color={colors.textMuted} strokeWidth={1.8} />
              <Text style={[styles.discoverText, { color: colors.textMuted }]}>
                Try{' '}
                <Text style={[styles.discoverLink, { color: colors.primary }]}>
                  Swipe Mode
                </Text>
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </SafeAreaView>

      <Modal
        visible={showLinkModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLinkModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setShowLinkModal(false)}
          />
          <View style={[styles.modalSheet, { backgroundColor: isDarkMode ? colors.surface : '#fff' }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Paste Reel / Link</Text>
              <TouchableOpacity onPress={() => setShowLinkModal(false)} style={styles.modalClose}>
                <X size={20} color={colors.textTertiary} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.modalHint, { color: colors.textTertiary }]}>
              Paste a link from Instagram, TikTok, YouTube, or any travel URL.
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
              placeholder="https://instagram.com/reel/..."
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
              style={[
                styles.modalSubmitButton,
                !linkInput.trim() && styles.modalSubmitDisabled,
              ]}
              onPress={handleLinkSubmit}
              activeOpacity={linkInput.trim() ? 0.8 : 1}
              testID="link-submit"
            >
              <Text style={styles.modalSubmitText}>Continue</Text>
              <ChevronRight size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={showVibeModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowVibeModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setShowVibeModal(false)}
          />
          <View style={[styles.modalSheet, { backgroundColor: isDarkMode ? colors.surface : '#fff' }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Describe a Vibe</Text>
              <TouchableOpacity onPress={() => setShowVibeModal(false)} style={styles.modalClose}>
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
              <Text style={[styles.suggestionsLabel, { color: colors.textTertiary }]}>
                Try one of these:
              </Text>
              <View style={styles.suggestionsGrid}>
                {VIBE_SUGGESTIONS.map((s, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[
                      styles.suggestionChip,
                      {
                        backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F5F3FF',
                        borderColor: isDarkMode ? colors.border : '#EDE9FE',
                      },
                      vibeInput === s && {
                        backgroundColor: isDarkMode ? '#3B2A6E' : '#EDE9FE',
                        borderColor: colors.primary,
                      },
                    ]}
                    onPress={() => handleVibeSuggestion(s)}
                    activeOpacity={0.7}
                    testID={`vibe-suggestion-${i}`}
                  >
                    <Text
                      style={[
                        styles.suggestionText,
                        { color: vibeInput === s ? colors.primary : colors.textSecondary },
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
              style={[
                styles.modalSubmitButton,
                !vibeInput.trim() && styles.modalSubmitDisabled,
              ]}
              onPress={handleVibeSubmit}
              activeOpacity={vibeInput.trim() ? 0.8 : 1}
              testID="vibe-submit"
            >
              <Sparkles size={18} color="#fff" />
              <Text style={styles.modalSubmitText}>See what AI finds</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  brandRow: {
    marginBottom: 8,
  },
  brand: {
    fontSize: 15,
    fontWeight: '700' as const,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  },
  header: {
    marginBottom: 32,
  },
  headline: {
    fontSize: 34,
    fontWeight: '700' as const,
    letterSpacing: -0.8,
    lineHeight: 42,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    marginTop: 12,
    fontWeight: '400' as const,
  },
  actions: {
    gap: 10,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 14,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  actionIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    flex: 1,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '600' as const,
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 13,
    fontWeight: '400' as const,
  },
  bottomLinks: {
    alignItems: 'center',
    marginTop: 32,
    gap: 8,
  },
  discoverButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  swipeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  discoverText: {
    fontSize: 13,
    fontWeight: '400' as const,
  },
  discoverLink: {
    fontWeight: '600' as const,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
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
    backgroundColor: '#D1D5DB',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHint: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  modalInput: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    borderWidth: 1,
    marginBottom: 16,
  },
  modalTextarea: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    borderWidth: 1,
    minHeight: 100,
    marginBottom: 12,
    lineHeight: 22,
  },
  suggestionsSection: {
    marginBottom: 16,
  },
  suggestionsLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  suggestionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  suggestionText: {
    fontSize: 13,
    fontWeight: '500' as const,
  },
  modalSubmitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#6B4EFF',
    borderRadius: 14,
    paddingVertical: 16,
  },
  modalSubmitDisabled: {
    opacity: 0.5,
  },
  modalSubmitText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#fff',
  },
});
