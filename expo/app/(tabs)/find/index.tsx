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
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Link2, ImagePlus, Play, X, ChevronRight, Zap } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/contexts/AuthContext';
import { usePendingMedia } from '@/contexts/PendingMediaContext';
import { supabase } from '@/lib/supabase';
import { getRecentConfirmedExamples } from '@/lib/imagelearning';
import { useUsage } from '@/hooks/useUsage';
import { useColors, SPACING, RADIUS } from '@/constants/design';
import CreditPaywallModal from '@/components/CreditPaywallModal';

const SUPABASE_URL = 'https://tbxbmdlndvemiswbhygk.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRieGJtZGxuZHZlbWlzd2JoeWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ4NzMsImV4cCI6MjA4ODM5MDg3M30.lwTd9A5xaMeKi7ASNL3XkcXHudF-BqE2Vfu-BLaejGo';

export default function FindScreen() {
  const router = useRouter();
  const colors = useColors();
  const { user } = useAuth();
  const { setPendingMedia } = usePendingMedia();
  const { canDetect, usage } = useUsage(user?.id);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const card0Anim = useRef(new Animated.Value(0)).current;
  const card1Anim = useRef(new Animated.Value(0)).current;
  const card2Anim = useRef(new Animated.Value(0)).current;
  const footerAnim = useRef(new Animated.Value(0)).current;

  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [paywallVisible, setPaywallVisible] = useState(false);

  useFocusEffect(useCallback(() => {
    headerAnim.setValue(0);
    card0Anim.setValue(0);
    card1Anim.setValue(0);
    card2Anim.setValue(0);
    footerAnim.setValue(0);
    Animated.sequence([
      Animated.timing(headerAnim, { toValue: 1, duration: 480, useNativeDriver: true }),
      Animated.stagger(80, [
        Animated.timing(card0Anim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(card1Anim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(card2Anim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]),
      Animated.timing(footerAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();
  }, []));

  const uploadPhotoAndDetect = useCallback(async (uri: string) => {
    if (!canDetect) { setPaywallVisible(true); return; }
    setIsUploading(true);
    try {
      const manipulated = await ImageManipulator.manipulateAsync(
        uri, [], { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG }
      );

      let bytes: Uint8Array;
      if (Platform.OS === 'web') {
        // On web ImageManipulator returns a blob/data URL — fetch handles both.
        // FileSystem.readAsStringAsync is not available on web.
        const response = await fetch(manipulated.uri);
        const arrayBuffer = await response.arrayBuffer();
        bytes = new Uint8Array(arrayBuffer);
      } else {
        const base64 = await FileSystem.readAsStringAsync(manipulated.uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const binaryString = atob(base64);
        bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
      }

      const fileName = `${user!.id}/${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from('media').upload(fileName, bytes, { contentType: 'image/jpeg' });
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from('media').getPublicUrl(fileName);
      const referenceExamples = await getRecentConfirmedExamples(5);

      const { data: mediaRow, error: insertError } = await supabase
        .from('media_inputs')
        .insert({
          user_id: user!.id,
          type: 'image',
          source_url: urlData.publicUrl,
          storage_path: fileName,
          processing_status: 'pending',
          reference_examples: referenceExamples.length > 0 ? referenceExamples : null,
        })
        .select().single();
      if (insertError) throw insertError;

      fetch(`${SUPABASE_URL}/functions/v1/process-location`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'apikey': SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ mediaId: mediaRow.id }),
      }).catch(e => console.error('[Find] Edge fn error:', e));

      router.push({ pathname: '/(tabs)/(trips)/detecting', params: { mediaId: mediaRow.id } });
    } catch (err) {
      console.error('[Find] Upload error:', err);
      Alert.alert('Upload failed', 'Could not upload. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }, [user, router, canDetect]);

  const submitLinkAndDetect = useCallback(async (link: string) => {
    if (!canDetect) { setPaywallVisible(true); return; }
    const isTikTok = link.includes('tiktok.com') || link.includes('vm.tiktok.com');
    const isInstagram = link.includes('instagram.com') || link.includes('instagr.am');
    if (!isTikTok && !isInstagram) {
      Alert.alert('Unsupported link', 'Please paste a TikTok or Instagram Reels link.');
      return;
    }
    if (isInstagram) {
      Alert.alert('Instagram coming soon', 'Try a TikTok link instead.');
      return;
    }
    setIsUploading(true);
    try {
      const referenceExamples = await getRecentConfirmedExamples(5);
      const { data: mediaRow, error } = await supabase
        .from('media_inputs')
        .insert({
          user_id: user!.id,
          type: 'tiktok',
          source_url: link,
          storage_path: null,
          processing_status: 'pending',
          reference_examples: referenceExamples.length > 0 ? referenceExamples : null,
        })
        .select().single();
      if (error) throw error;

      fetch(`${SUPABASE_URL}/functions/v1/process-location`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'apikey': SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ mediaId: mediaRow.id }),
      }).catch(e => console.error('[Find] Edge fn error:', e));

      router.push({ pathname: '/(tabs)/(trips)/detecting', params: { mediaId: mediaRow.id } });
    } catch (err) {
      console.error('[Find] Link error:', err);
      Alert.alert('Error', 'Could not submit the link. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }, [user, router, canDetect]);

  const handleUploadPhoto = useCallback(async () => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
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
      Alert.alert('Error', 'Could not open gallery.');
    }
  }, [uploadPhotoAndDetect, setPendingMedia, router]);

  const handlePasteLink = useCallback(() => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLinkInput('');
    setShowLinkModal(true);
  }, []);

  const handleLinkSubmit = useCallback(async () => {
    const trimmed = linkInput.trim();
    if (!trimmed) { Alert.alert('Missing link', 'Please enter a URL.'); return; }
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

  const handleInspire = useCallback(() => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/(tabs)/discover');
  }, [router]);

  const checksUsed = usage.detections_used;
  const checksLimit = usage.detections_limit ?? 3;
  const checksLeft = Math.max(0, checksLimit - checksUsed);

  const cardAnims = [card0Anim, card1Anim, card2Anim];

  const ACTIONS = [
    {
      id: 'photo',
      icon: ImagePlus,
      label: 'Upload photo',
      sub: 'A screenshot or photo from anywhere',
      onPress: handleUploadPhoto,
    },
    {
      id: 'link',
      icon: Link2,
      label: 'Paste Reel / link',
      sub: 'TikTok, Instagram, or any URL',
      onPress: handlePasteLink,
    },
    {
      id: 'inspire',
      icon: Play,
      label: 'Choose from Inspire',
      sub: 'Browse curated travel cards',
      onPress: handleInspire,
    },
  ] as const;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.background, colors.accent + '18', colors.background]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
      />

      {isUploading && (
        <View style={styles.uploadOverlay}>
          <View style={[styles.uploadCard, { backgroundColor: colors.surface }]}>
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={[styles.uploadText, { color: colors.textPrimary }]}>Checking your trip...</Text>
          </View>
        </View>
      )}

      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.inner}>
          {/* Header row: brand + credits */}
          <Animated.View style={[styles.topRow, { opacity: headerAnim }]}>
            <View style={styles.brandRow}>
              <Zap size={12} color={colors.accent} strokeWidth={2.5} />
              <Text style={[styles.brand, { color: colors.accent }]}>TRIPFIND</Text>
            </View>
            {!usage.loading && (
              <TouchableOpacity
                style={[styles.creditsBadge, { backgroundColor: colors.accent + '18', borderColor: colors.accent + '33' }]}
                onPress={() => setPaywallVisible(true)}
                activeOpacity={0.7}
              >
                <Text style={[styles.creditsText, { color: colors.accent }]}>
                  {usage.is_whitelisted ? '∞' : checksLeft} checks left
                </Text>
              </TouchableOpacity>
            )}
          </Animated.View>

          {/* Headline */}
          <Animated.View style={[styles.headlineBlock, { opacity: headerAnim }]}>
            <Text style={[styles.headline, { color: colors.textPrimary }]}>Drop a trip.</Text>
            <Text style={[styles.sub, { color: colors.textSecondary }]}>
              We'll tell you if it works.
            </Text>
          </Animated.View>

          {/* Action cards */}
          <View style={styles.actions}>
            {ACTIONS.map((action, i) => {
              const Icon = action.icon;
              return (
                <Animated.View key={action.id} style={{ opacity: cardAnims[i] }}>
                  <TouchableOpacity
                    style={[styles.actionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                    onPress={action.onPress}
                    disabled={isUploading}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.actionIcon, { backgroundColor: colors.accent + '18' }]}>
                      <Icon size={20} color={colors.accent} strokeWidth={2} />
                    </View>
                    <View style={styles.actionBody}>
                      <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>{action.label}</Text>
                      <Text style={[styles.actionSub, { color: colors.textSecondary }]}>{action.sub}</Text>
                    </View>
                    <ChevronRight size={16} color={colors.textMuted} />
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>

          {/* Inspire text button */}
          <Animated.View style={[styles.inspireRow, { opacity: footerAnim }]}>
            <TouchableOpacity onPress={handleInspire} activeOpacity={0.6} hitSlop={{ top: 12, bottom: 12, left: 24, right: 24 }}>
              <Text style={[styles.inspireLink, { color: colors.textMuted }]}>
                Inspire
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </SafeAreaView>

      {/* Link modal */}
      <Modal visible={showLinkModal} transparent animationType="slide" onRequestClose={() => setShowLinkModal(false)}>
        <KeyboardAvoidingView style={styles.modalWrap} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setShowLinkModal(false)} />
          <View style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <View style={[styles.modalHandle, { backgroundColor: colors.border }]} />
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Paste a link</Text>
              <TouchableOpacity
                style={[styles.modalClose, { backgroundColor: colors.surfaceRaised }]}
                onPress={() => setShowLinkModal(false)}
              >
                <X size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.modalHint, { color: colors.textSecondary }]}>
              Paste a TikTok or Instagram Reels link. We'll detect the destination.
            </Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.surfaceRaised, color: colors.textPrimary, borderColor: colors.border }]}
              placeholder="https://tiktok.com/..."
              placeholderTextColor={colors.textMuted}
              value={linkInput}
              onChangeText={setLinkInput}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              autoFocus
            />
            <TouchableOpacity
              style={[styles.modalBtn, { backgroundColor: colors.accent }, !linkInput.trim() && styles.modalBtnDisabled]}
              onPress={handleLinkSubmit}
              activeOpacity={linkInput.trim() ? 0.8 : 1}
            >
              <Text style={[styles.modalBtnText, { color: colors.textPrimary }]}>Check this trip</Text>
              <ChevronRight size={18} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <CreditPaywallModal
        visible={paywallVisible}
        onClose={() => setPaywallVisible(false)}
        checksLeft={usage.is_whitelisted ? 999 : Math.max(0, (usage.detections_limit ?? 3) - usage.detections_used)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  inner: { flex: 1, paddingHorizontal: SPACING.xxl, justifyContent: 'center', paddingBottom: SPACING.xxl },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xxxl + 4,
    paddingTop: SPACING.sm,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  brand: { fontSize: 10, fontWeight: '800', letterSpacing: 3.5 },
  creditsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  creditsText: { fontSize: 12, fontWeight: '600' },
  headlineBlock: { marginBottom: SPACING.xxxl + 8 },
  headline: { fontSize: 42, fontWeight: '800', letterSpacing: -1.5, lineHeight: 48 },
  sub: { fontSize: 16, marginTop: SPACING.sm, lineHeight: 24, fontWeight: '400', letterSpacing: 0.1 },
  actions: { gap: SPACING.sm + 2, marginBottom: SPACING.xxl },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md + 2,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.large,
    borderWidth: 1,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBody: { flex: 1 },
  actionLabel: { fontSize: 15, fontWeight: '600', marginBottom: 2, letterSpacing: -0.2 },
  actionSub: { fontSize: 12 },
  inspireRow: { alignItems: 'center', marginTop: SPACING.sm },
  inspireLink: {
    fontSize: 15,
    fontWeight: '500',
    textDecorationLine: 'underline',
    textDecorationStyle: 'dotted',
  },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    zIndex: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadCard: {
    borderRadius: RADIUS.large,
    padding: SPACING.xxxl,
    alignItems: 'center',
    gap: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  uploadText: { fontSize: 15, fontWeight: '600' },
  modalWrap: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: {
    borderTopLeftRadius: RADIUS.large + 8,
    borderTopRightRadius: RADIUS.large + 8,
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.huge,
  },
  modalHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: SPACING.lg },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  modalTitle: { fontSize: 20, fontWeight: '700', letterSpacing: -0.4 },
  modalClose: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  modalHint: { fontSize: 14, lineHeight: 20, marginBottom: SPACING.lg },
  modalInput: {
    borderRadius: RADIUS.medium,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    fontSize: 15,
    borderWidth: 1,
    marginBottom: SPACING.lg,
  },
  modalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    borderRadius: RADIUS.medium,
    paddingVertical: SPACING.lg,
  },
  modalBtnDisabled: { opacity: 0.4 },
  modalBtnText: { fontSize: 16, fontWeight: '600' },
});
