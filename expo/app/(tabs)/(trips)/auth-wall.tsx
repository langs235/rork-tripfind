import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ActivityIndicator, KeyboardAvoidingView, Platform,
  ScrollView, Animated, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, Pattern, Rect, Line } from 'react-native-svg';
import { useAuth } from '@/contexts/AuthContext';
import { usePendingMedia } from '@/contexts/PendingMediaContext';
import { processPendingMedia } from '@/lib/processPendingMedia';

// ─── Mock trip cards shown floating in the background ────────────────────────

const MOCK_CARDS = [
  { destination: 'Barcelona, Spain', flag: '🇪🇸', category: 'Doable',  accent: '#00D4A0', icon: 'checkmark-circle-outline' },
  { destination: 'Kyoto, Japan',     flag: '🇯🇵', category: 'Dream',   accent: '#6C63FF', icon: 'bookmark-outline' },
  { destination: 'Lisbon, Portugal', flag: '🇵🇹', category: 'Almost',  accent: '#a78bfa', icon: 'flash-outline' },
];

function FloatingCard({
  card,
  floatAnim,
  style,
}: {
  card: typeof MOCK_CARDS[0];
  floatAnim: Animated.Value;
  style?: object;
}) {
  return (
    <Animated.View
      style={[styles.mockCard, style, { transform: [{ translateY: floatAnim }] }]}
      pointerEvents="none"
    >
      <LinearGradient
        colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)']}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.mockCardRow}>
        <Text style={styles.mockCardFlag}>{card.flag}</Text>
        <Text style={styles.mockCardDest} numberOfLines={1}>{card.destination}</Text>
      </View>
      <View style={styles.mockCardBadge}>
        <Ionicons name={card.icon as any} size={11} color={card.accent} />
        <Text style={[styles.mockCardBadgeText, { color: card.accent }]}>{card.category}</Text>
      </View>
      {/* Blurred overlay */}
      <View style={styles.mockCardBlur} />
    </Animated.View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function AuthWallScreen() {
  const router = useRouter();
  const { loginWithCredentials, registerWithCredentials, hasEverLoggedIn, hasCompletedOnboarding } = useAuth();
  const { pendingMedia, clearPendingMedia } = usePendingMedia();

  const [mode, setMode]               = useState<'signin' | 'signup'>(hasEverLoggedIn ? 'signin' : 'signup');
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [fullName, setFullName]       = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading]     = useState(false);
  const [error, setError]             = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  // Set to the normalized submitted email when a signup succeeds but requires email
  // confirmation (no active session). Drives the "Check your email" state; keeps the
  // user in the auth-wall flow so pendingMedia is preserved for post-confirmation login.
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  // ── Orb animations ──────────────────────────────────────────────────────────
  const orb1S = useRef(new Animated.Value(1)).current;
  const orb1X = useRef(new Animated.Value(0)).current;
  const orb1Y = useRef(new Animated.Value(0)).current;
  const orb2S = useRef(new Animated.Value(1)).current;
  const orb2X = useRef(new Animated.Value(0)).current;
  const orb2Y = useRef(new Animated.Value(0)).current;
  const orb3S = useRef(new Animated.Value(1)).current;
  const orb3X = useRef(new Animated.Value(0)).current;
  const orb3Y = useRef(new Animated.Value(0)).current;

  // ── Card float animations ───────────────────────────────────────────────────
  const float0 = useRef(new Animated.Value(0)).current;
  const float1 = useRef(new Animated.Value(0)).current;
  const float2 = useRef(new Animated.Value(0)).current;

  // ── Lock pulse ──────────────────────────────────────────────────────────────
  const lockScale   = useRef(new Animated.Value(1)).current;
  const lockGlow    = useRef(new Animated.Value(0.4)).current;

  // ── Entrance animations ─────────────────────────────────────────────────────
  const heroOp   = useRef(new Animated.Value(0)).current;
  const heroY    = useRef(new Animated.Value(24)).current;
  const statsOp  = useRef(new Animated.Value(0)).current;
  const statsY   = useRef(new Animated.Value(16)).current;
  const formOp   = useRef(new Animated.Value(0)).current;
  const formY    = useRef(new Animated.Value(40)).current;

  // ── Submit glow pulse ───────────────────────────────────────────────────────
  const btnGlow  = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    // Orb drift helper
    const makeOrb = (
      x: Animated.Value, y: Animated.Value, s: Animated.Value,
      toX: number, toY: number, toS: number, dur: number,
    ) =>
      Animated.loop(Animated.parallel([
        Animated.sequence([
          Animated.timing(x, { toValue: toX, duration: dur / 2, useNativeDriver: true }),
          Animated.timing(x, { toValue: 0,   duration: dur / 2, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(y, { toValue: toY, duration: dur / 2, useNativeDriver: true }),
          Animated.timing(y, { toValue: 0,   duration: dur / 2, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(s, { toValue: toS, duration: dur / 2, useNativeDriver: true }),
          Animated.timing(s, { toValue: 1,   duration: dur / 2, useNativeDriver: true }),
        ]),
      ]));

    makeOrb(orb1X, orb1Y, orb1S,  25, 20, 1.25, 4000).start();
    makeOrb(orb2X, orb2Y, orb2S, -20, 25, 1.3,  5000).start();
    makeOrb(orb3X, orb3Y, orb3S,  15,-20, 1.2,  3500).start();

    // Card floats — staggered
    const makeFloat = (val: Animated.Value, to: number, dur: number, delay: number) =>
      Animated.loop(Animated.sequence([
        Animated.timing(val, { toValue: to,  duration: dur, delay, useNativeDriver: true }),
        Animated.timing(val, { toValue: -to, duration: dur, useNativeDriver: true }),
      ]));
    makeFloat(float0, 8,  2800, 0).start();
    makeFloat(float1, 10, 3200, 400).start();
    makeFloat(float2, 7,  2500, 200).start();

    // Lock pulse
    Animated.loop(Animated.sequence([
      Animated.timing(lockScale, { toValue: 1.12, duration: 900, useNativeDriver: true }),
      Animated.timing(lockScale, { toValue: 1,    duration: 900, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(lockGlow, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(lockGlow, { toValue: 0.4, duration: 900, useNativeDriver: true }),
    ])).start();

    // Button glow
    Animated.loop(Animated.sequence([
      Animated.timing(btnGlow, { toValue: 0.7, duration: 1200, useNativeDriver: true }),
      Animated.timing(btnGlow, { toValue: 0.35, duration: 1200, useNativeDriver: true }),
    ])).start();

    // Entrance stagger
    const t = (v: Animated.Value, to: number, dur: number, delay = 0) =>
      Animated.timing(v, { toValue: to, duration: dur, delay, useNativeDriver: true });
    const sp = (v: Animated.Value, delay = 0) =>
      Animated.spring(v, { toValue: 0, tension: 80, friction: 8, delay, useNativeDriver: true });

    Animated.parallel([
      t(heroOp, 1, 400, 100),  sp(heroY, 100),
      t(statsOp, 1, 400, 220), sp(statsY, 220),
      t(formOp, 1, 450, 120),  sp(formY, 120),
    ]).start();
  }, []);

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handleClose = () => {
    clearPendingMedia();
    router.back();
  };

  const handleSubmit = async () => {
    setError('');
    const trimEmail    = email.trim().toLowerCase();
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
        if (res.requiresEmailConfirmation) {
          // Account created but no session yet. Stay in the auth-wall flow and show
          // the confirmation state. Do NOT route to onboarding, do NOT sign in, and
          // do NOT clear pendingMedia — it must survive until the user confirms and
          // signs in so the existing post-login media processing can run.
          setConfirmationEmail(trimEmail);
          return;
        }
        router.replace('/(onboarding)/travel-style');
      } else {
        const res = await loginWithCredentials(trimEmail, trimPassword);
        if (!res.success) {
          setError(res.error ?? 'Sign in failed. Please check your credentials.');
          return;
        }
        if (pendingMedia && res.user) {
          clearPendingMedia();
          const { data: { session } } = await import('@/lib/supabase').then(m =>
            m.supabase.auth.getSession()
          );
          if (session?.user) {
            await processPendingMedia(pendingMedia, session.user, router);
          } else {
            router.replace('/(tabs)/find');
          }
        } else if (hasCompletedOnboarding) {
          router.replace('/(tabs)/find');
        } else {
          router.replace('/(onboarding)/travel-style');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isSignUp    = mode === 'signup';
  const isFormValid = email.trim().length > 0 && password.length >= 6;

  const inputStyle = (field: string) => [
    styles.inputWrap,
    focusedField === field && styles.inputWrapFocused,
  ];

  // Return this same auth wall to sign-in mode (rather than the generic login route)
  // so the special pending-media processing after sign-in still applies. Preserves
  // the submitted email, clears the password, and keeps pendingMedia intact.
  const handleBackToSignIn = () => {
    setConfirmationEmail(null);
    setMode('signin');
    setPassword('');
    setError('');
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  // Confirmation-required success state: account created, awaiting email confirmation.
  if (confirmationEmail) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" backgroundColor="#07070D" />
        <LinearGradient
          colors={['#07070D', '#0d0b1e', '#07070D']}
          start={{ x: 0.3, y: 0 }}
          end={{ x: 0.7, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView style={styles.confirmSafe}>
          <View style={styles.confirmCard}>
            <View style={styles.confirmIcon}>
              <Ionicons name="mail-unread-outline" size={30} color="#6C63FF" />
            </View>
            <Text style={styles.title}>Check your email</Text>
            <Text style={styles.confirmBody} testID="auth-wall-confirmation-message">
              We sent a confirmation link to{' '}
              <Text style={styles.confirmEmail}>{confirmationEmail}</Text>. Confirm your
              email, then sign in to continue.
            </Text>
            <TouchableOpacity
              style={[styles.submitBtn, styles.confirmBtn]}
              onPress={handleBackToSignIn}
              activeOpacity={0.85}
              testID="auth-wall-back-to-sign-in"
            >
              <LinearGradient
                colors={['#6C63FF', '#4F46E5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.submitGrad}
              >
                <Ionicons name="arrow-back-outline" size={17} color="#fff" />
                <Text style={styles.submitText}>Back to sign in</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#07070D" />

      {/* Dark background */}
      <LinearGradient
        colors={['#07070D', '#0d0b1e', '#07070D']}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Orb 1 — purple */}
      <Animated.View
        style={[styles.orb1, { transform: [{ translateX: orb1X }, { translateY: orb1Y }, { scale: orb1S }] }]}
        pointerEvents="none"
      >
        <LinearGradient colors={['rgba(108,99,255,0.45)', 'transparent']} style={styles.orb1Circle} />
      </Animated.View>

      {/* Orb 2 — teal */}
      <Animated.View
        style={[styles.orb2, { transform: [{ translateX: orb2X }, { translateY: orb2Y }, { scale: orb2S }] }]}
        pointerEvents="none"
      >
        <LinearGradient colors={['rgba(0,212,160,0.22)', 'transparent']} style={styles.orb2Circle} />
      </Animated.View>

      {/* Orb 3 — pink */}
      <Animated.View
        style={[styles.orb3, { transform: [{ translateX: orb3X }, { translateY: orb3Y }, { scale: orb3S }] }]}
        pointerEvents="none"
      >
        <LinearGradient colors={['rgba(255,100,150,0.18)', 'transparent']} style={styles.orb3Circle} />
      </Animated.View>

      {/* Grid overlay */}
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <Pattern id="wallGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <Line x1="40" y1="0" x2="40" y2="40" stroke="rgba(108,99,255,0.04)" strokeWidth="1" />
            <Line x1="0" y1="40" x2="40" y2="40" stroke="rgba(108,99,255,0.04)" strokeWidth="1" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#wallGrid)" />
      </Svg>

      {/* Floating mock trip cards */}
      <View style={styles.cardsArea} pointerEvents="none">
        {MOCK_CARDS.map((card, i) => (
          <FloatingCard
            key={i}
            card={card}
            floatAnim={[float0, float1, float2][i]}
            style={{
              transform: [
                { rotate: `${(i - 1) * 6}deg` },
                { translateX: (i - 1) * 28 },
                { translateY: i * 18 },
              ],
              opacity: 0.55,
            }}
          />
        ))}

        {/* Lock icon centred over cards */}
        <Animated.View style={[styles.lockWrap, { transform: [{ scale: lockScale }], opacity: lockGlow }]}>
          <LinearGradient
            colors={['#6C63FF', '#4F46E5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.lockGrad}
          >
            <Ionicons name="lock-closed" size={20} color="#fff" />
          </LinearGradient>
        </Animated.View>
      </View>

      {/* Close button */}
      <SafeAreaView style={styles.safeClose} edges={['top']}>
        <TouchableOpacity style={styles.closeBtn} onPress={handleClose} activeOpacity={0.7}>
          <Ionicons name="close" size={18} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>
      </SafeAreaView>

      {/* Form sheet — slides up from bottom */}
      <KeyboardAvoidingView
        style={styles.kvFlex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[styles.sheet, { opacity: formOp, transform: [{ translateY: formY }] }]}
          >

            {/* Hero */}
            <Animated.View style={[styles.hero, { opacity: heroOp, transform: [{ translateY: heroY }] }]}>
              <Text style={styles.brand}>✦ TRIPFIND</Text>
              <Text style={styles.title}>
                {isSignUp ? 'One step away\nfrom your trip.' : 'Welcome back.'}
              </Text>
              <Text style={styles.subtitle}>
                {isSignUp
                  ? 'Create a free account and unlock your full trip plan instantly.'
                  : 'Sign in to continue where you left off.'}
              </Text>
            </Animated.View>

            {/* Stat chips — sign up only */}
            {isSignUp && (
              <Animated.View style={[styles.chipsRow, { opacity: statsOp, transform: [{ translateY: statsY }] }]}>
                <View style={styles.chip}>
                  <Ionicons name="sparkles-outline" size={12} color="#6C63FF" />
                  <Text style={styles.chipText}>Free forever</Text>
                </View>
                <View style={styles.chip}>
                  <Ionicons name="people-outline" size={12} color="#00D4A0" />
                  <Text style={[styles.chipText, { color: '#00D4A0' }]}>10K+ trips checked</Text>
                </View>
                <View style={styles.chip}>
                  <Ionicons name="flash-outline" size={12} color="#a78bfa" />
                  <Text style={[styles.chipText, { color: '#a78bfa' }]}>Instant results</Text>
                </View>
              </Animated.View>
            )}

            {/* Error */}
            {!!error && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={15} color="#F87171" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Full name — sign up only */}
            {isSignUp && (
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>FULL NAME <Text style={styles.optional}>(OPTIONAL)</Text></Text>
                <View style={inputStyle('name')}>
                  <Ionicons name="person-outline" size={16} color={focusedField === 'name' ? '#6C63FF' : 'rgba(255,255,255,0.25)'} />
                  <TextInput
                    style={styles.input}
                    placeholder="Your name"
                    placeholderTextColor="rgba(255,255,255,0.2)"
                    value={fullName}
                    onChangeText={setFullName}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                    autoCapitalize="words"
                    autoCorrect={false}
                    returnKeyType="next"
                    editable={!isLoading}
                  />
                </View>
              </View>
            )}

            {/* Email */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>EMAIL</Text>
              <View style={inputStyle('email')}>
                <Ionicons name="mail-outline" size={16} color={focusedField === 'email' ? '#6C63FF' : 'rgba(255,255,255,0.25)'} />
                <TextInput
                  style={styles.input}
                  placeholder="you@example.com"
                  placeholderTextColor="rgba(255,255,255,0.2)"
                  value={email}
                  onChangeText={t => { setEmail(t); if (error) setError(''); }}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  editable={!isLoading}
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>PASSWORD</Text>
              <View style={inputStyle('password')}>
                <Ionicons name="lock-closed-outline" size={16} color={focusedField === 'password' ? '#6C63FF' : 'rgba(255,255,255,0.25)'} />
                <TextInput
                  style={styles.input}
                  placeholder={isSignUp ? 'Min. 6 characters' : '••••••••'}
                  placeholderTextColor="rgba(255,255,255,0.2)"
                  value={password}
                  onChangeText={t => { setPassword(t); if (error) setError(''); }}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                  editable={!isLoading}
                />
                <TouchableOpacity onPress={() => setShowPassword(v => !v)} style={styles.eyeBtn}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={16}
                    color="rgba(255,255,255,0.3)"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Submit */}
            <Animated.View style={[styles.submitWrap, { shadowOpacity: btnGlow }]}>
              <TouchableOpacity
                style={[styles.submitBtn, (!isFormValid || isLoading) && styles.submitBtnDim]}
                onPress={handleSubmit}
                disabled={!isFormValid || isLoading}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={isFormValid ? ['#6C63FF', '#4F46E5'] : ['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.06)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.submitGrad}
                >
                  {isLoading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Ionicons
                        name={isSignUp ? 'sparkles-outline' : 'log-in-outline'}
                        size={17}
                        color={isFormValid ? '#fff' : 'rgba(255,255,255,0.25)'}
                      />
                      <Text style={[styles.submitText, !isFormValid && styles.submitTextDim]}>
                        {isSignUp ? 'Create free account' : 'Sign in'}
                      </Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Toggle */}
            <TouchableOpacity
              style={styles.toggleRow}
              onPress={() => { setMode(isSignUp ? 'signin' : 'signup'); setError(''); }}
              activeOpacity={0.7}
              disabled={isLoading}
            >
              <Text style={styles.toggleText}>
                {isSignUp ? 'Already have an account?  ' : "Don't have an account?  "}
                <Text style={styles.toggleLink}>
                  {isSignUp ? 'Sign in' : 'Sign up free'}
                </Text>
              </Text>
            </TouchableOpacity>

          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: '#07070D' },
  kvFlex:  { flex: 1 },

  // Orbs
  orb1:       { position: 'absolute', top: -80, right: -60 },
  orb1Circle: { width: 300, height: 300, borderRadius: 150 },
  orb2:       { position: 'absolute', top: 180, left: -80 },
  orb2Circle: { width: 240, height: 240, borderRadius: 120 },
  orb3:       { position: 'absolute', top: 260, right: -40 },
  orb3Circle: { width: 200, height: 200, borderRadius: 100 },

  // Floating cards area
  cardsArea: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mockCard: {
    position: 'absolute',
    width: 220,
    borderRadius: 16,
    padding: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  mockCardRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  mockCardFlag: { fontSize: 16 },
  mockCardDest: { flex: 1, fontSize: 13, fontWeight: '600', color: '#fff' },
  mockCardBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  mockCardBadgeText: { fontSize: 10, fontWeight: '700' },
  mockCardBlur: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(7,7,13,0.25)',
  },

  // Lock
  lockWrap: {
    position: 'absolute',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 12,
  },
  lockGrad: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Close
  safeClose: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20 },
  closeBtn: {
    alignSelf: 'flex-end',
    margin: 16,
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Scroll / sheet
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    paddingBottom: 32,
  },
  sheet: {
    marginHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    borderRadius: 28,
    padding: 24,
    overflow: 'hidden',
  },

  // Hero
  hero:     { marginBottom: 16 },
  brand:    { fontSize: 10, fontWeight: '800', letterSpacing: 3, color: '#6C63FF', marginBottom: 10 },
  title:    { fontSize: 26, fontWeight: '900', color: '#fff', letterSpacing: -0.6, lineHeight: 32, marginBottom: 8 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.4)', lineHeight: 20 },

  // Stat chips
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(108,99,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.2)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipText: { fontSize: 11, fontWeight: '600', color: '#6C63FF' },

  // Error
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(248,113,113,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.2)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: { flex: 1, fontSize: 13, color: '#F87171', fontWeight: '500' },

  // Fields
  fieldGroup: { marginBottom: 14 },
  fieldLabel: {
    fontSize: 10, fontWeight: '700',
    letterSpacing: 0.8, color: 'rgba(255,255,255,0.35)',
    marginBottom: 7,
  },
  optional: { color: 'rgba(255,255,255,0.2)', fontWeight: '400' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inputWrapFocused: {
    borderColor: 'rgba(108,99,255,0.5)',
    backgroundColor: 'rgba(108,99,255,0.05)',
  },
  input: { flex: 1, color: '#fff', fontSize: 15 },
  eyeBtn: { padding: 4 },

  // Submit
  submitWrap: {
    marginTop: 6,
    marginBottom: 16,
    borderRadius: 16,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 20,
    elevation: 10,
  },
  submitBtn:     { borderRadius: 16, overflow: 'hidden' },
  submitBtnDim:  { opacity: 0.5 },
  submitGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
  },
  submitText:    { fontSize: 15, fontWeight: '700', color: '#fff' },
  submitTextDim: { color: 'rgba(255,255,255,0.25)' },

  // Toggle
  toggleRow:  { alignItems: 'center' },
  toggleText: { fontSize: 13, color: 'rgba(255,255,255,0.3)', textAlign: 'center' },
  toggleLink: { fontSize: 13, fontWeight: '700', color: '#6C63FF' },

  // Confirmation-required success state
  confirmSafe: { flex: 1, justifyContent: 'center', paddingHorizontal: 32 },
  confirmCard: { alignItems: 'center' },
  confirmIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(108,99,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  confirmBody: {
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.55)',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 28,
  },
  confirmEmail: { color: '#fff', fontWeight: '600' },
  confirmBtn: { alignSelf: 'stretch' },
});
