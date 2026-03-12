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
  const headlineTranslate = useRef(new Animated.Value(14)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const cardAnimations = useRef(
    [0, 1, 2].map(() => ({
      opacity: new Animated.Value(0),
      translate: new Animated.Value(20),
    }))
  ).current;
  const footerOpacity = useRef(new Animated.Value(0)).current;

  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [showVibeModal, setShowVibeModal] = useState(false);
  const [vibeInput, setVibeInput] = useState('');

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(headlineOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(headlineTranslate, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.stagger(
        90,
        cardAnimations.map((anim) =>
          Animated.parallel([
            Animated.timing(anim.opacity, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(anim.translate, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
          ])
        )
      ),
      Animated.timing(footerOpacity, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
    ]).start();
  }, [headlineOpacity, headlineTranslate, subtitleOpacity, cardAnimations, footerOpacity]);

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
    console.log('Navigate to Swipe Mode');
    router.push({ pathname: '/(tabs)/discover', params: { openSwipe: 'true' } });
  }, [router]);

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
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.content}>
            <Animated.View
              style={[
                styles.brandContainer,
                { opacity: headlineOpacity },
              ]}
            >
              <Sparkles size={13} color={isDarkMode ? colors.primary : '#7C5AE2'} strokeWidth={2} />
              <Text
                style={[
                  styles.brand,
                  { color: isDarkMode ? colors.primary : '#7C5AE2' },
                ]}
              >
                TripFind
              </Text>
            </Animated.View>

            <View style={styles.headlineBlock}>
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
                    style={{
                      opacity: anim.opacity,
                      transform: [{ translateY: anim.translate }],
                    }}
                  >
                    <TouchableOpacity
                      style={[
                        styles.actionRow,
                        {
                          backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.82)',
                          borderColor: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(124,90,226,0.08)',
                        },
                      ]}
                      activeOpacity={0.7}
                      onPress={item.onPress}
                      testID={`create-action-${item.id}`}
                    >
                      <View
                        style={[
                          styles.actionIconWrap,
                          { backgroundColor: item.iconBg },
                        ]}
                      >
                        <IconComp size={20} color={item.accentColor} strokeWidth={2} />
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
                            { color: isDarkMode ? colors.textMuted : '#8C829E' },
                          ]}
                        >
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
              <TouchableOpacity
                style={styles.footerButton}
                onPress={handleDiscover}
                activeOpacity={0.6}
                testID="create-discover-link"
              >
                <Compass size={14} color={isDarkMode ? colors.textMuted : '#9B91AC'} strokeWidth={1.8} />
                <Text style={[styles.footerText, { color: isDarkMode ? colors.textMuted : '#9B91AC' }]}>
                  Need inspiration?{' '}
                  <Text style={[styles.footerLink, { color: isDarkMode ? colors.primary : '#7C5AE2' }]}>
                    Discover
                  </Text>
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.footerButton}
                onPress={handleSwipeMode}
                activeOpacity={0.6}
                testID="create-swipe-link"
              >
                <Heart size={12} color={isDarkMode ? colors.textMuted : '#9B91AC'} strokeWidth={1.8} />
                <Text style={[styles.footerText, { color: isDarkMode ? colors.textMuted : '#9B91AC' }]}>
                  Try{' '}
                  <Text style={[styles.footerLink, { color: isDarkMode ? colors.primary : '#7C5AE2' }]}>
                    Swipe Mode
                  </Text>
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </ScrollView>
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
              <TouchableOpacity onPress={() => setShowLinkModal(false)} style={[styles.modalClose, { backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F3F4F6' }]}>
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
              <TouchableOpacity onPress={() => setShowVibeModal(false)} style={[styles.modalClose, { backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F3F4F6' }]}>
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
                    testID={`vibe-suggestion-${i}`}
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
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 28,
    paddingVertical: 20,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 32,
  },
  brand: {
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 3.5,
    textTransform: 'uppercase' as const,
  },
  headlineBlock: {
    marginBottom: 56,
  },
  headline: {
    fontSize: 36,
    fontWeight: '800' as const,
    letterSpacing: -1,
    lineHeight: 42,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    marginTop: 14,
    fontWeight: '400' as const,
    letterSpacing: 0.15,
  },
  actions: {
    gap: 10,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 16,
    gap: 14,
    borderWidth: 1,
  },
  actionIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    flex: 1,
  },
  actionLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  actionSubtitle: {
    fontSize: 12,
    fontWeight: '400' as const,
    letterSpacing: 0.05,
  },
  footerLinks: {
    alignItems: 'center',
    marginTop: 52,
    gap: 12,
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  footerText: {
    fontSize: 13,
    fontWeight: '400' as const,
    letterSpacing: 0.1,
  },
  footerLink: {
    fontWeight: '600' as const,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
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
    backgroundColor: '#D4D0DE',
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
    letterSpacing: -0.4,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHint: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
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
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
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
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  modalSubmitDisabled: {
    opacity: 0.45,
  },
  modalSubmitText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#fff',
  },
});
