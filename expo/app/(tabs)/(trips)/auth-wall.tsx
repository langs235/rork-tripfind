import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Lock, MapPin, Plane, Hotel, X, Eye, EyeOff } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { usePendingMedia } from '@/contexts/PendingMediaContext';
import { processPendingMedia } from '@/lib/processPendingMedia';

// ─── Mock trip card data shown in the blurred background ────────────────────
const MOCK_CARDS = [
  { destination: 'Barcelona, Spain', flight: 'Vueling VY1234', hotel: 'Hotel Arts', price: '€842' },
  { destination: 'Kyoto, Japan', flight: 'JAL JL407', hotel: 'Hyatt Regency', price: '€1,240' },
  { destination: 'Lisbon, Portugal', flight: 'TAP TP1032', hotel: 'Bairro Alto Hotel', price: '€615' },
];

function MockTripCard({ card, style }: { card: typeof MOCK_CARDS[0]; style?: object }) {
  return (
    <View style={[styles.mockCard, style]}>
      <View style={styles.mockCardHeader}>
        <MapPin size={12} color="#6B4EFF" />
        <Text style={styles.mockCardDestination} numberOfLines={1}>{card.destination}</Text>
        <Text style={styles.mockCardPrice}>{card.price}</Text>
      </View>
      <View style={styles.mockCardRow}>
        <Plane size={10} color="#888" />
        <Text style={styles.mockCardDetail} numberOfLines={1}>{card.flight}</Text>
      </View>
      <View style={styles.mockCardRow}>
        <Hotel size={10} color="#888" />
        <Text style={styles.mockCardDetail} numberOfLines={1}>{card.hotel}</Text>
      </View>
    </View>
  );
}

export default function AuthWallScreen() {
  const router = useRouter();
  const { loginWithCredentials, registerWithCredentials, hasEverLoggedIn, hasCompletedOnboarding, user } = useAuth();
  const { pendingMedia, clearPendingMedia } = usePendingMedia();

  const [mode, setMode] = useState<'signin' | 'signup'>(hasEverLoggedIn ? 'signin' : 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Subtle entrance animation for the form card
  const cardTranslate = useRef(new Animated.Value(40)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(cardTranslate, { toValue: 0, friction: 10, tension: 60, useNativeDriver: true }),
    ]).start();
  }, [cardOpacity, cardTranslate]);

  const handleClose = () => {
    clearPendingMedia();
    router.back();
  };

  const handleSubmit = async () => {
    setError('');
    const trimEmail = email.trim().toLowerCase();
    const trimPassword = password.trim();

    if (!trimEmail || !trimPassword) {
      setError('Please enter your email and password.');
      return;
    }
    if (trimPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    try {
      if (mode === 'signup') {
        const res = await registerWithCredentials(trimEmail, trimPassword, fullName.trim() || undefined);
        if (!res.success) {
          setError(res.error ?? 'Sign up failed. Please try again.');
          return;
        }
        // New user → go through onboarding; pending media persists in context
        router.replace('/(onboarding)/travel-style');
      } else {
        const res = await loginWithCredentials(trimEmail, trimPassword);
        if (!res.success) {
          setError(res.error ?? 'Sign in failed. Please check your credentials.');
          return;
        }
        // Returning user — process pending media immediately
        if (pendingMedia && res.user) {
          clearPendingMedia();
          // Use the Supabase session user (res.user is our mapped type, need raw User)
          const { data: { session } } = await import('@/lib/supabase').then(m =>
            m.supabase.auth.getSession()
          );
          if (session?.user) {
            await processPendingMedia(pendingMedia, session.user, router);
          } else {
            router.replace('/(tabs)/create');
          }
        } else if (hasCompletedOnboarding) {
          router.replace('/(tabs)/discover');
        } else {
          router.replace('/(onboarding)/travel-style');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isSignUp = mode === 'signup';

  return (
    <View style={styles.container}>
      {/* ── Background: blurred trip cards ── */}
      <LinearGradient
        colors={['#EBE3FF', '#E2D8FC', '#F0EAFF']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <View style={styles.cardsBackground} pointerEvents="none">
        {MOCK_CARDS.map((card, i) => (
          <MockTripCard
            key={i}
            card={card}
            style={{
              transform: [
                { rotate: `${(i - 1) * 5}deg` },
                { translateY: i * 28 },
              ],
              opacity: 0.28,
            }}
          />
        ))}
        <View style={styles.lockOverlay}>
          <View style={styles.lockBadge}>
            <Lock size={22} color="#6B4EFF" />
          </View>
        </View>
      </View>

      {/* ── Heavy gradient overlay to push cards into background ── */}
      <LinearGradient
        colors={['rgba(235,227,255,0.2)', 'rgba(226,216,252,0.75)', 'rgba(240,234,255,0.97)']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        pointerEvents="none"
      />

      {/* ── Close button ── */}
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <TouchableOpacity style={styles.closeButton} onPress={handleClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <X size={20} color="#555" />
        </TouchableOpacity>
      </SafeAreaView>

      {/* ── Form ── */}
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.formCard,
              { opacity: cardOpacity, transform: [{ translateY: cardTranslate }] },
            ]}
          >
            {/* Header copy */}
            <Text style={styles.title}>
              {isSignUp ? 'Your trip is almost ready' : 'Welcome back'}
            </Text>
            <Text style={styles.subtitle}>
              {isSignUp
                ? 'Create an account to unlock your personalized trips'
                : 'Sign in to continue building your trip'}
            </Text>

            {/* Full name — sign up only */}
            {isSignUp && (
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Full name (optional)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Jane Smith"
                  placeholderTextColor="#B5ADC4"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  autoCorrect={false}
                  returnKeyType="next"
                />
              </View>
            )}

            {/* Email */}
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor="#B5ADC4"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>

            {/* Password */}
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Password</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  style={[styles.input, styles.passwordInput]}
                  placeholder={isSignUp ? 'Min. 6 characters' : '••••••••'}
                  placeholderTextColor="#B5ADC4"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPassword(v => !v)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  {showPassword
                    ? <EyeOff size={18} color="#8C829E" />
                    : <Eye size={18} color="#8C829E" />}
                </TouchableOpacity>
              </View>
            </View>

            {/* Error message */}
            {error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : null}

            {/* Submit button */}
            <TouchableOpacity
              style={[styles.submitButton, isLoading && { opacity: 0.65 }]}
              onPress={handleSubmit}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              {isLoading
                ? <ActivityIndicator size="small" color="#fff" />
                : <Text style={styles.submitButtonText}>
                    {isSignUp ? 'Create account' : 'Sign in'}
                  </Text>}
            </TouchableOpacity>

            {/* Toggle */}
            <TouchableOpacity
              style={styles.toggleRow}
              onPress={() => { setMode(isSignUp ? 'signin' : 'signup'); setError(''); }}
              activeOpacity={0.7}
            >
              <Text style={styles.toggleText}>
                {isSignUp
                  ? 'Already have an account? '
                  : "Don't have an account? "}
                <Text style={styles.toggleLink}>
                  {isSignUp ? 'Sign in' : 'Sign up'}
                </Text>
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
  closeButton: {
    alignSelf: 'flex-end',
    margin: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Background cards
  cardsBackground: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  mockCard: {
    width: 260,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    position: 'absolute',
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  mockCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  mockCardDestination: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#1A1A1A',
  },
  mockCardPrice: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: '#6B4EFF',
  },
  mockCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  mockCardDetail: {
    fontSize: 11,
    color: '#888',
    flex: 1,
  },
  lockOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  // Form
  keyboardView: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 28,
    padding: 28,
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#1A1A1A',
    letterSpacing: -0.4,
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#8C829E',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  field: { marginBottom: 14 },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6B6087',
    marginBottom: 6,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.4,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#E5E0FF',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    color: '#1A1A1A',
    backgroundColor: '#FAFAFE',
  },
  passwordRow: { position: 'relative' },
  passwordInput: { paddingRight: 48 },
  eyeButton: {
    position: 'absolute',
    right: 14,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 13,
    color: '#E8475F',
    marginBottom: 12,
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#6B4EFF',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#fff',
  },
  toggleRow: { marginTop: 18, alignItems: 'center' },
  toggleText: { fontSize: 14, color: '#8C829E' },
  toggleLink: { color: '#6B4EFF', fontWeight: '600' as const },
});
