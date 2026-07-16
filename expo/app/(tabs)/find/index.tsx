// Find tab — TripFind dark/light redesign
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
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
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, Pattern, Rect, Line } from 'react-native-svg';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/contexts/AuthContext';
import { usePendingMedia } from '@/contexts/PendingMediaContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { getRecentConfirmedExamples } from '@/lib/imagelearning';
import { useUsage } from '@/hooks/useUsage';
import CreditPaywallModal from '@/components/CreditPaywallModal';
import AuthInterceptSheet from '@/components/AuthInterceptSheet';
import { Theme } from '@/lib/theme';

const { width: SW } = Dimensions.get('window');

const SUPABASE_URL = 'https://tbxbmdlndvemiswbhygk.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRieGJtZGxuZHZlbWlzd2JoeWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ4NzMsImV4cCI6MjA4ODM5MDg3M30.lwTd9A5xaMeKi7ASNL3XkcXHudF-BqE2Vfu-BLaejGo';

const PLACEHOLDER_DESTINATIONS = [
  { name: 'Croatia', flag: '🇭🇷' },
  { name: 'Japan', flag: '🇯🇵' },
  { name: 'Italy', flag: '🇮🇹' },
  { name: 'Montenegro', flag: '🇲🇪' },
];

const FLAG_MAP: Record<string, string> = {
  Croatia: '🇭🇷', Japan: '🇯🇵', Italy: '🇮🇹', Montenegro: '🇲🇪',
  France: '🇫🇷', Spain: '🇪🇸', Greece: '🇬🇷', Portugal: '🇵🇹',
  Germany: '🇩🇪', Netherlands: '🇳🇱', Austria: '🇦🇹', Thailand: '🇹🇭',
  Indonesia: '🇮🇩', Bali: '🇮🇩', Vietnam: '🇻🇳', Morocco: '🇲🇦',
  Turkey: '🇹🇷', Egypt: '🇪🇬', USA: '🇺🇸', Mexico: '🇲🇽',
  Colombia: '🇨🇴', Brazil: '🇧🇷', Argentina: '🇦🇷', Iceland: '🇮🇸',
  Norway: '🇳🇴', Sweden: '🇸🇪', Switzerland: '🇨🇭', 'United Kingdom': '🇬🇧',
  UK: '🇬🇧', Ireland: '🇮🇪', Romania: '🇷🇴', Hungary: '🇭🇺',
  Poland: '🇵🇱', Slovakia: '🇸🇰', Slovenia: '🇸🇮', Serbia: '🇷🇸',
  Albania: '🇦🇱', Bulgaria: '🇧🇬', Malta: '🇲🇹', Cyprus: '🇨🇾',
  Israel: '🇮🇱', Jordan: '🇯🇴', UAE: '🇦🇪', Maldives: '🇲🇻',
  'Sri Lanka': '🇱🇰', India: '🇮🇳', Nepal: '🇳🇵', China: '🇨🇳',
  'South Korea': '🇰🇷', Taiwan: '🇹🇼', Philippines: '🇵🇭', Malaysia: '🇲🇾',
  Singapore: '🇸🇬', Cambodia: '🇰🇭', Kenya: '🇰🇪', Tanzania: '🇹🇿',
  'South Africa': '🇿🇦', Peru: '🇵🇪', Chile: '🇨🇱', 'Costa Rica': '🇨🇷',
  Australia: '🇦🇺', 'New Zealand': '🇳🇿', Canada: '🇨🇦', Georgia: '🇬🇪',
  Armenia: '🇦🇲', Azerbaijan: '🇦🇿', 'Czech Republic': '🇨🇿',
};

function countryFlag(country: string): string {
  return FLAG_MAP[country] ?? '🌍';
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.background },
    safe: { flex: 1 },
    inner: { flex: 1, paddingBottom: 84 },

    // Orbs
    orb1: { position: 'absolute', top: -100, left: -80 },
    orb2: { position: 'absolute', top: 80, right: -60 },
    orb3: { position: 'absolute', top: 260, left: 20 },
    orb4: { position: 'absolute', bottom: 120, right: 20 },
    orb1Circle: { width: 320, height: 320, borderRadius: 160 },
    orb2Circle: { width: 240, height: 240, borderRadius: 120 },
    orb3Circle: { width: 180, height: 180, borderRadius: 90 },
    orb4Circle: { width: 150, height: 150, borderRadius: 75 },

    // Upload overlay
    uploadOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.6)',
      zIndex: 50,
      alignItems: 'center',
      justifyContent: 'center',
    },
    uploadCard: {
      backgroundColor: theme.uploadCardBg,
      borderRadius: 20,
      padding: 32,
      alignItems: 'center',
      gap: 16,
    },
    uploadText: { fontSize: 15, fontWeight: '600', color: theme.textPrimary },

    // Header
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 8,
      paddingHorizontal: 24,
      marginBottom: 26,
    },
    brandWrap: { gap: 5 },
    brand: { fontSize: 11, fontWeight: '800', letterSpacing: 4, color: theme.accent },
    brandUnderline: { height: 1, backgroundColor: theme.accent, width: 80 },

    // Credits pill
    creditsPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      backgroundColor: 'rgba(108,99,255,0.12)',
      borderWidth: 1,
      borderColor: theme.borderAccent,
      borderRadius: 999,
      paddingHorizontal: 14,
      paddingVertical: 6,
    },
    ringOuter: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
    ringBorder: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: 8,
      borderWidth: 1.5,
      borderColor: 'rgba(108,99,255,0.4)',
    },
    ringPulse: {
      position: 'absolute',
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 1,
      borderColor: 'rgba(108,99,255,0.2)',
    },
    ringDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: theme.accent },
    creditsText: {},
    creditsNum: { fontSize: 13, fontWeight: '700', color: theme.textPrimary },
    creditsLabel: { fontSize: 13, fontWeight: '500', color: theme.textSecondary },

    // Hero
    heroBlock: { paddingHorizontal: 24, paddingBottom: 22 },
    heroLine: { fontSize: 36, fontWeight: '800', letterSpacing: -1.5, color: theme.textPrimary, lineHeight: 44 },
    heroLineAccent: {
      color: theme.accent,
      textShadowColor: 'rgba(108,99,255,0.6)',
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: 18,
    },
    heroSub: { fontSize: 15, color: theme.textMuted, lineHeight: 22, marginTop: 10 },

    // Cards
    cardsWrap: { paddingHorizontal: 20, gap: 10, marginBottom: 4 },
    card1: {
      borderRadius: 20,
      padding: 18,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      overflow: 'hidden',
      shadowColor: theme.accent,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.45,
      shadowRadius: 12,
      elevation: 12,
    },
    shineWrap: { position: 'absolute', top: 0, bottom: 0, width: '60%' },
    card2: {
      borderRadius: 20,
      padding: 18,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    cardIconWrap1: {
      width: 46,
      height: 46,
      borderRadius: 14,
      backgroundColor: 'rgba(255,255,255,0.12)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardIconWrap2: {
      width: 46,
      height: 46,
      borderRadius: 14,
      backgroundColor: theme.iconWrapBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardBody: { flex: 1 },
    cardTitle1: { fontSize: 15, fontWeight: '700', color: '#fff' },
    cardSub1: { fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
    cardTitle2: { fontSize: 15, fontWeight: '700', color: theme.textPrimary },
    cardSub2: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
    cardArrow: {
      width: 30,
      height: 30,
      borderRadius: 10,
      backgroundColor: 'rgba(255,255,255,0.12)',
      alignItems: 'center',
      justifyContent: 'center',
    },

    // Divider + Inspire
    dividerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 24,
      paddingTop: 16,
      marginBottom: 16,
    },
    dividerLine: { flex: 1, height: 1, backgroundColor: theme.dividerLine },
    inspireBtn: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    inspireText: {
      fontSize: 12,
      fontWeight: '600',
      letterSpacing: 1,
      color: theme.dividerText,
      textTransform: 'uppercase',
    },

    // Recent destinations
    recentSection: { paddingHorizontal: 24 },
    recentLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 2,
      color: theme.textMuted,
      textTransform: 'uppercase',
      marginBottom: 8,
    },
    chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      backgroundColor: theme.chipBg,
      borderWidth: 1,
      borderColor: theme.chipBorder,
      borderRadius: 999,
      paddingHorizontal: 13,
      paddingVertical: 6,
    },
    chipFlag: { fontSize: 14 },
    chipName: { fontSize: 12, color: theme.chipText, fontWeight: '500' },

    // Link modal
    modalWrap: { flex: 1, justifyContent: 'flex-end' },
    modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)' },
    modalSheet: {
      backgroundColor: theme.sheetBg,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingTop: 12,
      paddingHorizontal: 20,
      paddingBottom: 48,
    },
    modalHandle: {
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.sheetHandle,
      alignSelf: 'center',
      marginBottom: 16,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    modalTitle: { fontSize: 20, fontWeight: '700', color: theme.textPrimary, letterSpacing: -0.4 },
    modalClose: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.inputBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalHint: { fontSize: 14, lineHeight: 20, color: theme.textSecondary, marginBottom: 16 },
    modalInput: {
      backgroundColor: theme.inputBg,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 15,
      color: theme.textPrimary,
      borderWidth: 1,
      borderColor: theme.inputBorder,
      marginBottom: 16,
    },
    modalBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: theme.accent,
      borderRadius: 12,
      paddingVertical: 16,
    },
    modalBtnDisabled: { opacity: 0.4 },
    modalBtnText: { fontSize: 16, fontWeight: '600', color: '#fff' },
  });
}

export default function FindScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { setPendingMedia } = usePendingMedia();
  const { theme, isDark } = useTheme();
  const { canDetect, usage } = useUsage(user?.id);

  const styles = useMemo(() => createStyles(theme), [theme]);

  // ── State ─────────────────────────────────────────────────────────────────
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showIntercept, setShowIntercept] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [paywallVisible, setPaywallVisible] = useState(false);
  const [recentDests, setRecentDests] = useState(PLACEHOLDER_DESTINATIONS);

  // Pending action to resume after auth
  const pendingActionRef = useRef<'upload' | 'paste' | null>(null);

  // ── Orb animation refs ────────────────────────────────────────────────────
  const orb1X = useRef(new Animated.Value(0)).current;
  const orb1Y = useRef(new Animated.Value(0)).current;
  const orb1S = useRef(new Animated.Value(1)).current;
  const orb2X = useRef(new Animated.Value(0)).current;
  const orb2Y = useRef(new Animated.Value(0)).current;
  const orb2S = useRef(new Animated.Value(1)).current;
  const orb3X = useRef(new Animated.Value(0)).current;
  const orb3Y = useRef(new Animated.Value(0)).current;
  const orb3S = useRef(new Animated.Value(1)).current;
  const orb4X = useRef(new Animated.Value(0)).current;
  const orb4Y = useRef(new Animated.Value(0)).current;
  const orb4S = useRef(new Animated.Value(1)).current;

  // ── Persistent UI refs ────────────────────────────────────────────────────
  const underlineScaleX = useRef(new Animated.Value(0.3)).current;
  const ringOpacity = useRef(new Animated.Value(0.4)).current;
  const pulseScale = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.5)).current;
  const shineX = useRef(new Animated.Value(-SW * 0.6)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const card1PressScale = useRef(new Animated.Value(1)).current;
  const card2PressScale = useRef(new Animated.Value(1)).current;

  // ── Shake animation refs (for auth intercept) ─────────────────────────────
  const card1ShakeX = useRef(new Animated.Value(0)).current;
  const card2ShakeX = useRef(new Animated.Value(0)).current;

  // ── Entrance animation refs ───────────────────────────────────────────────
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerY = useRef(new Animated.Value(30)).current;
  const creditsOpacity = useRef(new Animated.Value(0)).current;
  const creditsX = useRef(new Animated.Value(40)).current;
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroY = useRef(new Animated.Value(30)).current;
  const card1EntryOpacity = useRef(new Animated.Value(0)).current;
  const card1EntryY = useRef(new Animated.Value(30)).current;
  const card2EntryOpacity = useRef(new Animated.Value(0)).current;
  const card2EntryY = useRef(new Animated.Value(30)).current;
  const dividerOpacity = useRef(new Animated.Value(0)).current;
  const dividerY = useRef(new Animated.Value(30)).current;
  const recentOpacity = useRef(new Animated.Value(0)).current;
  const recentY = useRef(new Animated.Value(30)).current;

  // ── Persistent animations — start once on mount ───────────────────────────
  useEffect(() => {
    const makeOrb = (
      x: Animated.Value, y: Animated.Value, s: Animated.Value,
      toX: number, toY: number, toS: number, dur: number,
    ) =>
      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(x, { toValue: toX, duration: dur / 2, useNativeDriver: true }),
            Animated.timing(x, { toValue: 0, duration: dur / 2, useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.timing(y, { toValue: toY, duration: dur / 2, useNativeDriver: true }),
            Animated.timing(y, { toValue: 0, duration: dur / 2, useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.timing(s, { toValue: toS, duration: dur / 2, useNativeDriver: true }),
            Animated.timing(s, { toValue: 1, duration: dur / 2, useNativeDriver: true }),
          ]),
        ]),
      );

    makeOrb(orb1X, orb1Y, orb1S, 30, 25, 1.2, 3000).start();
    makeOrb(orb2X, orb2Y, orb2S, -25, 30, 1.25, 3500).start();
    makeOrb(orb3X, orb3Y, orb3S, 40, -30, 1.4, 4000).start();
    makeOrb(orb4X, orb4Y, orb4S, -20, 20, 1.3, 2800).start();

    Animated.loop(Animated.sequence([
      Animated.timing(underlineScaleX, { toValue: 1, duration: 750, useNativeDriver: true }),
      Animated.timing(underlineScaleX, { toValue: 0.3, duration: 750, useNativeDriver: true }),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(ringOpacity, { toValue: 0.9, duration: 600, useNativeDriver: true }),
      Animated.timing(ringOpacity, { toValue: 0.4, duration: 600, useNativeDriver: true }),
    ])).start();

    Animated.loop(Animated.parallel([
      Animated.sequence([
        Animated.timing(pulseScale, { toValue: 1.4, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseScale, { toValue: 1, duration: 0, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.timing(pulseOpacity, { toValue: 0, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseOpacity, { toValue: 0.5, duration: 0, useNativeDriver: true }),
      ]),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(shineX, { toValue: SW * 1.6, duration: 1600, useNativeDriver: true }),
      Animated.timing(shineX, { toValue: -SW * 0.6, duration: 0, useNativeDriver: true }),
    ])).start();

    Animated.loop(
      Animated.timing(spinAnim, { toValue: 1, duration: 2500, useNativeDriver: true }),
    ).start();
  }, []);

  // ── Entrance animations — replay every time tab is focused ────────────────
  useFocusEffect(useCallback(() => {
    headerOpacity.setValue(0); headerY.setValue(30);
    creditsOpacity.setValue(0); creditsX.setValue(40);
    heroOpacity.setValue(0); heroY.setValue(30);
    card1EntryOpacity.setValue(0); card1EntryY.setValue(30);
    card2EntryOpacity.setValue(0); card2EntryY.setValue(30);
    dividerOpacity.setValue(0); dividerY.setValue(30);
    recentOpacity.setValue(0); recentY.setValue(30);

    const t = (val: Animated.Value, to: number, dur: number, delay = 0) =>
      Animated.timing(val, { toValue: to, duration: dur, delay, useNativeDriver: true });
    const sp = (val: Animated.Value, to: number, delay = 0) =>
      Animated.spring(val, { toValue: to, tension: 80, friction: 8, delay, useNativeDriver: true });

    Animated.parallel([
      t(headerOpacity, 1, 300, 0),       sp(headerY, 0, 0),
      t(creditsOpacity, 1, 300, 30),     sp(creditsX, 0, 30),
      t(heroOpacity, 1, 350, 50),        sp(heroY, 0, 50),
      t(card1EntryOpacity, 1, 350, 120), sp(card1EntryY, 0, 120),
      t(card2EntryOpacity, 1, 350, 180), sp(card2EntryY, 0, 180),
      t(dividerOpacity, 1, 300, 240),    sp(dividerY, 0, 240),
      t(recentOpacity, 1, 300, 280),     sp(recentY, 0, 280),
    ]).start();

    // Resume pending action after user signed in
    if (pendingActionRef.current && user) {
      const action = pendingActionRef.current;
      pendingActionRef.current = null;
      setTimeout(() => {
        if (action === 'upload') void handleUploadPhoto();
        else if (action === 'paste') setShowLinkModal(true);
      }, 400);
    }
  }, [user]));

  // ── Shake helper ─────────────────────────────────────────────────────────
  const triggerShake = useCallback((shakeVal: Animated.Value, onDone?: () => void) => {
    Animated.sequence([
      Animated.timing(shakeVal, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeVal, { toValue:  8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeVal, { toValue: -6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeVal, { toValue:  6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeVal, { toValue: -3, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeVal, { toValue:  0, duration: 60, useNativeDriver: true }),
    ]).start(() => onDone?.());
  }, []);

  // ── Fetch recent destinations ─────────────────────────────────────────────
  useEffect(() => {
    if (!user?.id) { setRecentDests(PLACEHOLDER_DESTINATIONS); return; }
    supabase
      .from('reality_checks')
      .select('destination_name, destination_country')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(4)
      .then(({ data }) => {
        if (!data || data.length === 0) { setRecentDests(PLACEHOLDER_DESTINATIONS); return; }
        setRecentDests(data.map(r => ({ name: r.destination_name, flag: countryFlag(r.destination_country) })));
      })
      // Offline / network failure — fall back to placeholders instead of letting
      // the rejection surface as an unhandled "Network request failed".
      .catch(() => setRecentDests(PLACEHOLDER_DESTINATIONS));
  }, [user?.id]);

  // ── Existing logic (unchanged) ────────────────────────────────────────────
  const uploadPhotoAndDetect = useCallback(async (uri: string) => {
    if (!canDetect) { setPaywallVisible(true); return; }
    setIsUploading(true);
    try {
      const manipulated = await ImageManipulator.manipulateAsync(
        uri, [], { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG },
      );

      let bytes: Uint8Array;
      if (Platform.OS === 'web') {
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

      // process-location verifies the caller's JWT — must send the user token
      const { data: sessionData } = await supabase.auth.getSession();
      fetch(`${SUPABASE_URL}/functions/v1/process-location`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionData?.session?.access_token ?? SUPABASE_ANON_KEY}`,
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

      // process-location verifies the caller's JWT — must send the user token
      const { data: sessionData } = await supabase.auth.getSession();
      fetch(`${SUPABASE_URL}/functions/v1/process-location`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionData?.session?.access_token ?? SUPABASE_ANON_KEY}`,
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
    // If unauthenticated, shake card 1 then show intercept sheet
    if (!user) {
      pendingActionRef.current = 'upload';
      triggerShake(card1ShakeX, () => setShowIntercept(true));
      return;
    }
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
      if (!result.canceled && result.assets.length > 0) {
        await uploadPhotoAndDetect(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Error', 'Could not open gallery.');
    }
  }, [user, uploadPhotoAndDetect, triggerShake, card1ShakeX]);

  const handlePasteLink = useCallback(() => {
    // If unauthenticated, shake card 2 then show intercept sheet
    if (!user) {
      pendingActionRef.current = 'paste';
      triggerShake(card2ShakeX, () => setShowIntercept(true));
      return;
    }
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLinkInput('');
    setShowLinkModal(true);
  }, [user, triggerShake, card2ShakeX]);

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

  // ── Derived values ────────────────────────────────────────────────────────
  const checksLeft = Math.max(0, (usage.detections_limit ?? 3) - usage.detections_used);
  const spinDeg = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const pressIn = (val: Animated.Value) =>
    Animated.spring(val, { toValue: 0.96, tension: 80, friction: 8, useNativeDriver: true }).start();
  const pressOut = (val: Animated.Value) =>
    Animated.spring(val, { toValue: 1, tension: 80, friction: 8, useNativeDriver: true }).start();

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <View style={styles.root}>

      {/* ── Animated orbs ─────────────────────────────────────────────────── */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Animated.View style={[styles.orb1, { transform: [{ translateX: orb1X }, { translateY: orb1Y }, { scale: orb1S }] }]}>
          <LinearGradient
            colors={[theme.orb1, 'transparent']}
            start={{ x: 0.5, y: 0.2 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.orb1Circle}
          />
        </Animated.View>
        <Animated.View style={[styles.orb2, { transform: [{ translateX: orb2X }, { translateY: orb2Y }, { scale: orb2S }] }]}>
          <LinearGradient
            colors={[theme.orb2, 'transparent']}
            start={{ x: 0.5, y: 0.2 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.orb2Circle}
          />
        </Animated.View>
        <Animated.View style={[styles.orb3, { transform: [{ translateX: orb3X }, { translateY: orb3Y }, { scale: orb3S }] }]}>
          <LinearGradient
            colors={[theme.orb3, 'transparent']}
            start={{ x: 0.5, y: 0.2 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.orb3Circle}
          />
        </Animated.View>
        <Animated.View style={[styles.orb4, { transform: [{ translateX: orb4X }, { translateY: orb4Y }, { scale: orb4S }] }]}>
          <LinearGradient
            colors={[theme.orb1, 'transparent']}
            start={{ x: 0.5, y: 0.2 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.orb4Circle}
          />
        </Animated.View>
      </View>

      {/* ── Grid overlay ──────────────────────────────────────────────────── */}
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <Pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <Line x1="40" y1="0" x2="40" y2="40" stroke={theme.grid} strokeWidth="1" />
            <Line x1="0" y1="40" x2="40" y2="40" stroke={theme.grid} strokeWidth="1" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#grid)" />
      </Svg>

      {/* ── Upload overlay ────────────────────────────────────────────────── */}
      {isUploading && (
        <View style={styles.uploadOverlay}>
          <View style={styles.uploadCard}>
            <ActivityIndicator size="large" color={theme.accent} />
            <Text style={styles.uploadText}>Checking your trip...</Text>
          </View>
        </View>
      )}

      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.inner}>

          {/* ── Header ──────────────────────────────────────────────────── */}
          <View style={styles.headerRow}>
            <Animated.View style={[styles.brandWrap, { opacity: headerOpacity, transform: [{ translateY: headerY }] }]}>
              <Text style={styles.brand}>✦ TRIPFIND</Text>
              <Animated.View style={[styles.brandUnderline, { transform: [{ scaleX: underlineScaleX }] }]} />
            </Animated.View>

            <Animated.View style={{ opacity: creditsOpacity, transform: [{ translateX: creditsX }] }}>
              {!user ? (
                // Unauthenticated: show "3 free checks"
                <TouchableOpacity style={styles.creditsPill} onPress={() => setShowIntercept(true)} activeOpacity={0.7}>
                  <View style={styles.ringOuter}>
                    <Animated.View style={[styles.ringBorder, { opacity: ringOpacity }]} />
                    <Animated.View style={[styles.ringPulse, { transform: [{ scale: pulseScale }], opacity: pulseOpacity }]} />
                    <View style={styles.ringDot} />
                  </View>
                  <Text style={styles.creditsText}>
                    <Text style={styles.creditsNum}>3</Text>
                    <Text style={styles.creditsLabel}> free checks</Text>
                  </Text>
                </TouchableOpacity>
              ) : !usage.loading ? (
                // Authenticated: show actual credits
                <TouchableOpacity style={styles.creditsPill} onPress={() => setPaywallVisible(true)} activeOpacity={0.7}>
                  <View style={styles.ringOuter}>
                    <Animated.View style={[styles.ringBorder, { opacity: ringOpacity }]} />
                    <Animated.View style={[styles.ringPulse, { transform: [{ scale: pulseScale }], opacity: pulseOpacity }]} />
                    <View style={styles.ringDot} />
                  </View>
                  <Text style={styles.creditsText}>
                    <Text style={styles.creditsNum}>{usage.is_whitelisted ? '∞' : checksLeft}</Text>
                    <Text style={styles.creditsLabel}> checks left</Text>
                  </Text>
                </TouchableOpacity>
              ) : null}
            </Animated.View>
          </View>

          {/* ── Hero ────────────────────────────────────────────────────── */}
          <Animated.View style={[styles.heroBlock, { opacity: heroOpacity, transform: [{ translateY: heroY }] }]}>
            <Text style={styles.heroLine}>Drop a trip.</Text>
            <Text style={[styles.heroLine, styles.heroLineAccent]}>We'll tell you</Text>
            <Text style={styles.heroLine}>if it works.</Text>
            <Text style={styles.heroSub}>Upload, paste a link, or get inspired.</Text>
          </Animated.View>

          {/* ── Action cards ─────────────────────────────────────────────── */}
          <View style={styles.cardsWrap}>

            {/* Card 1 — gradient primary */}
            <Animated.View style={{ opacity: card1EntryOpacity, transform: [{ translateY: card1EntryY }, { translateX: card1ShakeX }] }}>
              <TouchableOpacity
                activeOpacity={1}
                onPressIn={() => pressIn(card1PressScale)}
                onPressOut={() => pressOut(card1PressScale)}
                onPress={handleUploadPhoto}
                disabled={isUploading}
              >
                <Animated.View style={{ transform: [{ scale: card1PressScale }] }}>
                  <LinearGradient
                    colors={[theme.accent, theme.accentDark]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.card1}
                  >
                    <Animated.View
                      style={[styles.shineWrap, { transform: [{ translateX: shineX }] }]}
                      pointerEvents="none"
                    >
                      <LinearGradient
                        colors={['transparent', 'rgba(255,255,255,0.15)', 'transparent']}
                        start={{ x: 0, y: 0.5 }}
                        end={{ x: 1, y: 0.5 }}
                        style={StyleSheet.absoluteFill}
                      />
                    </Animated.View>
                    <View style={styles.cardIconWrap1}>
                      <Ionicons name="camera-outline" size={22} color="#fff" />
                    </View>
                    <View style={styles.cardBody}>
                      <Text style={styles.cardTitle1}>Upload a photo or video</Text>
                      <Text style={styles.cardSub1}>From camera roll or files</Text>
                    </View>
                    <View style={styles.cardArrow}>
                      <Ionicons name="arrow-forward" size={16} color="rgba(255,255,255,0.9)" />
                    </View>
                  </LinearGradient>
                </Animated.View>
              </TouchableOpacity>
            </Animated.View>

            {/* Card 2 — glass secondary */}
            <Animated.View style={{ opacity: card2EntryOpacity, transform: [{ translateY: card2EntryY }, { translateX: card2ShakeX }] }}>
              <TouchableOpacity
                activeOpacity={1}
                onPressIn={() => pressIn(card2PressScale)}
                onPressOut={() => pressOut(card2PressScale)}
                onPress={handlePasteLink}
                disabled={isUploading}
              >
                <Animated.View style={{ transform: [{ scale: card2PressScale }] }}>
                  <View style={styles.card2}>
                    <View style={styles.cardIconWrap2}>
                      <Ionicons name="link-outline" size={22} color={theme.iconColor} />
                    </View>
                    <View style={styles.cardBody}>
                      <Text style={styles.cardTitle2}>Paste a TikTok or Reel</Text>
                      <Text style={styles.cardSub2}>Drop any travel link here</Text>
                    </View>
                    <View style={[styles.cardArrow, { backgroundColor: theme.iconWrapBg }]}>
                      <Ionicons name="arrow-forward" size={16} color={theme.iconColor} />
                    </View>
                  </View>
                </Animated.View>
              </TouchableOpacity>
            </Animated.View>
          </View>

          {/* ── Divider + Inspire ────────────────────────────────────────── */}
          <Animated.View style={[styles.dividerRow, { opacity: dividerOpacity, transform: [{ translateY: dividerY }] }]}>
            <View style={styles.dividerLine} />
            <TouchableOpacity onPress={handleInspire} style={styles.inspireBtn} activeOpacity={0.7}>
              <Text style={styles.inspireText}>BROWSE INSPIRE</Text>
              <Animated.View style={{ transform: [{ rotate: spinDeg }] }}>
                <Ionicons name="sparkles-outline" size={14} color={theme.dividerText} />
              </Animated.View>
            </TouchableOpacity>
            <View style={styles.dividerLine} />
          </Animated.View>

          {/* ── Recent destinations ──────────────────────────────────────── */}
          <Animated.View style={[styles.recentSection, { opacity: recentOpacity, transform: [{ translateY: recentY }] }]}>
            <Text style={styles.recentLabel}>RECENT</Text>
            <View style={styles.chipsRow}>
              {recentDests.map((d, i) => (
                <TouchableOpacity key={i} style={styles.chip} activeOpacity={0.7}>
                  <Text style={styles.chipFlag}>{d.flag}</Text>
                  <Text style={styles.chipName}>{d.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>

        </View>
      </SafeAreaView>

      {/* ── Link paste modal ─────────────────────────────────────────────── */}
      <Modal
        visible={showLinkModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLinkModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalWrap}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setShowLinkModal(false)}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Paste a link</Text>
              <TouchableOpacity style={styles.modalClose} onPress={() => setShowLinkModal(false)}>
                <Ionicons name="close" size={18} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalHint}>
              Paste a TikTok or Instagram Reels link. We'll detect the destination.
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="https://tiktok.com/..."
              placeholderTextColor={theme.textMuted}
              value={linkInput}
              onChangeText={setLinkInput}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              autoFocus
            />
            <TouchableOpacity
              style={[styles.modalBtn, !linkInput.trim() && styles.modalBtnDisabled]}
              onPress={handleLinkSubmit}
              activeOpacity={linkInput.trim() ? 0.8 : 1}
            >
              <Text style={styles.modalBtnText}>Check this trip</Text>
              <Ionicons name="arrow-forward" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <AuthInterceptSheet
        visible={showIntercept}
        onClose={() => setShowIntercept(false)}
        onSignUp={() => {
          setShowIntercept(false);
          router.push('/(auth)/register');
        }}
        onSignIn={() => {
          setShowIntercept(false);
          router.push('/(auth)/login');
        }}
      />

      <CreditPaywallModal
        visible={paywallVisible}
        onClose={() => setPaywallVisible(false)}
        checksLeft={usage.is_whitelisted ? 999 : Math.max(0, (usage.detections_limit ?? 3) - usage.detections_used)}
      />
    </View>
  );
}
