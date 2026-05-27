import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, Animated, ActivityIndicator, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, Pattern, Rect, Line } from 'react-native-svg';
import { useAuth } from '@/contexts/AuthContext';

// ── Validation ────────────────────────────────────────────────────────────────
const validateEmail = (email: string): { valid: boolean; message?: string } => {
  if (!email.trim()) return { valid: false, message: 'Email is required' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { valid: false, message: 'Please enter a valid email address' };
  return { valid: true };
};

const validatePassword = (password: string): { valid: boolean; message?: string } => {
  if (!password) return { valid: false, message: 'Password is required' };
  if (password.length < 6) return { valid: false, message: 'Password must be at least 6 characters' };
  return { valid: true };
};

export default function LoginScreen() {
  const router = useRouter();
  const { loginWithCredentials, hasCompletedOnboarding } = useAuth();

  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading]     = useState(false);
  const [error, setError]             = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [touched, setTouched]         = useState({ email: false, password: false });
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const shakeAnim   = useRef(new Animated.Value(0)).current;
  const isFormValid = email.trim().length > 0 && password.length >= 6;

  // ── Entrance animations ───────────────────────────────────────────────────
  const backOp    = useRef(new Animated.Value(0)).current;
  const backY     = useRef(new Animated.Value(-10)).current;
  const heroOp    = useRef(new Animated.Value(0)).current;
  const heroY     = useRef(new Animated.Value(20)).current;
  const socialOp  = useRef(new Animated.Value(0)).current;
  const socialY   = useRef(new Animated.Value(15)).current;
  const field1Op  = useRef(new Animated.Value(0)).current;
  const field1Y   = useRef(new Animated.Value(15)).current;
  const field2Op  = useRef(new Animated.Value(0)).current;
  const field2Y   = useRef(new Animated.Value(15)).current;
  const submitOp  = useRef(new Animated.Value(0)).current;
  const submitY   = useRef(new Animated.Value(10)).current;

  const orbScale  = useRef(new Animated.Value(1)).current;
  const orb1X    = useRef(new Animated.Value(0)).current;
  const orb1Y    = useRef(new Animated.Value(0)).current;
  const orb2Scale = useRef(new Animated.Value(1)).current;
  const orb2X    = useRef(new Animated.Value(0)).current;
  const orb2Y    = useRef(new Animated.Value(0)).current;
  const orb3Scale = useRef(new Animated.Value(1)).current;
  const orb3X    = useRef(new Animated.Value(0)).current;
  const orb3Y    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const t = (val: Animated.Value, to: number, dur: number, delay = 0) =>
      Animated.timing(val, { toValue: to, duration: dur, delay, useNativeDriver: true });
    const sp = (val: Animated.Value, to: number, delay = 0) =>
      Animated.spring(val, { toValue: to, tension: 80, friction: 8, delay, useNativeDriver: true });

    Animated.parallel([
      t(backOp,   1, 250, 0),   sp(backY,   0, 0),
      t(heroOp,   1, 350, 50),  sp(heroY,   0, 50),
      t(socialOp, 1, 300, 100), sp(socialY, 0, 100),
      t(field1Op, 1, 300, 150), sp(field1Y, 0, 150),
      t(field2Op, 1, 300, 200), sp(field2Y, 0, 200),
      t(submitOp, 1, 300, 300), sp(submitY, 0, 300),
    ]).start();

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
    makeOrb(orb1X, orb1Y, orbScale,   25, 20, 1.2,  4000).start();
    makeOrb(orb2X, orb2Y, orb2Scale, -20, 25, 1.3,  5000).start();
    makeOrb(orb3X, orb3Y, orb3Scale,  15,-20, 1.25, 3500).start();
  }, []);

  // ── Helpers ───────────────────────────────────────────────────────────────
  const shake = useCallback(() => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue:  10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue:  10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue:   0, duration: 50, useNativeDriver: true }),
    ]).start();
  }, [shakeAnim]);

  const validateField = useCallback((field: 'email' | 'password', value: string) => {
    if (field === 'email') {
      const r = validateEmail(value);
      setFieldErrors(prev => ({ ...prev, email: r.valid ? undefined : r.message }));
    } else {
      const r = validatePassword(value);
      setFieldErrors(prev => ({ ...prev, password: r.valid ? undefined : r.message }));
    }
  }, []);

  const handleBlur = useCallback((field: 'email' | 'password') => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, field === 'email' ? email : password);
  }, [email, password, validateField]);

  // ── Login handler ─────────────────────────────────────────────────────────
  const handleLogin = async () => {
    if (!isFormValid) return;
    setError('');
    setFieldErrors({});
    const ev = validateEmail(email);
    const pv = validatePassword(password);
    if (!ev.valid || !pv.valid) {
      setFieldErrors({ email: ev.valid ? undefined : ev.message, password: pv.valid ? undefined : pv.message });
      shake();
      return;
    }
    setIsLoading(true);
    try {
      const response = await loginWithCredentials(email.trim(), password);
      if (response.success) {
        router.replace('/(tabs)/find');
      } else {
        setError(response.error || 'Login failed. Please try again.');
        shake();
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
      shake();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: string) => {
    setError('');
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    const response = await loginWithCredentials(`${provider.toLowerCase()}@example.com`, 'socialauth123');
    if (response.success) {
      router.replace('/(tabs)/find');
    } else {
      setError('Social login failed. Please try again.');
      setIsLoading(false);
    }
  };

  const inputStyle = (field: string) => [
    styles.inputWrap,
    focusedField === field && styles.inputWrapFocused,
  ];

  const iconColor = (field: string) =>
    focusedField === field ? '#6C63FF' : 'rgba(255,255,255,0.25)';

  return (
    <View style={styles.root}>
      {/* Orbs */}
      <Animated.View style={[styles.orb1, { transform: [{ translateX: orb1X }, { translateY: orb1Y }, { scale: orbScale }] }]} pointerEvents="none">
        <LinearGradient colors={['rgba(108,99,255,0.45)', 'transparent']} style={styles.orbCircle1} />
      </Animated.View>
      <Animated.View style={[styles.orb2, { transform: [{ translateX: orb2X }, { translateY: orb2Y }, { scale: orb2Scale }] }]} pointerEvents="none">
        <LinearGradient colors={['rgba(0,212,160,0.2)', 'transparent']} style={styles.orbCircle2} />
      </Animated.View>
      <Animated.View style={[styles.orb3, { transform: [{ translateX: orb3X }, { translateY: orb3Y }, { scale: orb3Scale }] }]} pointerEvents="none">
        <LinearGradient colors={['rgba(255,100,150,0.18)', 'transparent']} style={styles.orbCircle3} />
      </Animated.View>

      {/* Grid overlay */}
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <Pattern id="loginGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <Line x1="40" y1="0" x2="40" y2="40" stroke="rgba(108,99,255,0.04)" strokeWidth="1" />
            <Line x1="0" y1="40" x2="40" y2="40" stroke="rgba(108,99,255,0.04)" strokeWidth="1" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#loginGrid)" />
      </Svg>

      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* Back button */}
        <Animated.View style={[styles.backRow, { opacity: backOp, transform: [{ translateY: backY }] }]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <Ionicons name="arrow-back-outline" size={18} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        </Animated.View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Hero */}
            <Animated.View style={[styles.hero, { opacity: heroOp, transform: [{ translateY: heroY }] }]}>
              <Text style={styles.brand}>✦ TRIPFIND</Text>
              <Text style={styles.title}>Welcome{'\n'}back.</Text>
              <Text style={styles.subtitle}>Your trips are waiting for you.</Text>
            </Animated.View>

            {/* Error banner */}
            {!!error && (
              <Animated.View style={[styles.errorBanner, { transform: [{ translateX: shakeAnim }] }]}>
                <Ionicons name="alert-circle-outline" size={16} color="#fff" />
                <Text style={styles.errorText}>{error}</Text>
              </Animated.View>
            )}

            {/* Social buttons */}
            <Animated.View style={[styles.socialRow, { opacity: socialOp, transform: [{ translateY: socialY }] }]}>
              <TouchableOpacity
                style={styles.socialBtn}
                onPress={() => handleSocialLogin('Google')}
                activeOpacity={0.7}
                disabled={isLoading}
              >
                <View style={styles.gBadge}>
                  <Text style={styles.gBadgeText}>G</Text>
                </View>
                <Text style={styles.socialBtnText}>Google</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.socialBtn}
                onPress={() => handleSocialLogin('Apple')}
                activeOpacity={0.7}
                disabled={isLoading}
              >
                <Ionicons name="logo-apple" size={18} color="rgba(255,255,255,0.7)" />
                <Text style={styles.socialBtnText}>Apple</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or email</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Email field */}
            <Animated.View style={[styles.fieldGroup, { opacity: field1Op, transform: [{ translateY: field1Y }] }]}>
              <Text style={styles.fieldLabel}>EMAIL</Text>
              <View style={inputStyle('email')}>
                <Ionicons name="mail-outline" size={18} color={iconColor('email')} />
                <TextInput
                  style={styles.textInput}
                  placeholder="your@email.com"
                  placeholderTextColor="rgba(255,255,255,0.25)"
                  value={email}
                  onChangeText={t => { setEmail(t); if (error) setError(''); if (touched.email) validateField('email', t); }}
                  onBlur={() => handleBlur('email')}
                  onFocus={() => setFocusedField('email')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isLoading}
                />
              </View>
              {touched.email && fieldErrors.email && (
                <Text style={styles.fieldError}>{fieldErrors.email}</Text>
              )}
            </Animated.View>

            {/* Password field */}
            <Animated.View style={[styles.fieldGroup, { opacity: field2Op, transform: [{ translateY: field2Y }] }]}>
              <Text style={styles.fieldLabel}>PASSWORD</Text>
              <View style={inputStyle('password')}>
                <Ionicons name="lock-closed-outline" size={18} color={iconColor('password')} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your password"
                  placeholderTextColor="rgba(255,255,255,0.25)"
                  value={password}
                  onChangeText={t => { setPassword(t); if (error) setError(''); if (touched.password) validateField('password', t); }}
                  onBlur={() => handleBlur('password')}
                  onFocus={() => setFocusedField('password')}
                  secureTextEntry={!showPassword}
                  editable={!isLoading}
                />
                <TouchableOpacity onPress={() => setShowPassword(v => !v)} style={styles.eyeBtn}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color="rgba(255,255,255,0.35)"
                  />
                </TouchableOpacity>
              </View>
              {touched.password && fieldErrors.password && (
                <Text style={styles.fieldError}>{fieldErrors.password}</Text>
              )}
              <TouchableOpacity
                style={styles.forgotRow}
                onPress={() => router.push('/(auth)/reset-password')}
                disabled={isLoading}
              >
                <Text style={styles.forgotText}>Forgot password?</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Submit */}
            <Animated.View style={[styles.submitWrap, { opacity: submitOp, transform: [{ translateY: submitY }] }]}>
              <TouchableOpacity
                style={[styles.submitBtn, (!isFormValid || isLoading) && styles.submitBtnDim]}
                onPress={handleLogin}
                activeOpacity={0.85}
                disabled={!isFormValid || isLoading}
              >
                <LinearGradient
                  colors={['#6C63FF', '#4F46E5']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.submitGrad}
                >
                  {isLoading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Ionicons name="log-in-outline" size={17} color="#fff" />
                      <Text style={styles.submitText}>Sign in</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Sign up link */}
            <TouchableOpacity
              style={styles.switchRow}
              onPress={() => router.push('/(auth)/register')}
              disabled={isLoading}
            >
              <Text style={styles.switchText}>Don't have an account? </Text>
              <Text style={styles.switchLink}>Sign up free</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#07070D' },
  safe: { flex: 1 },

  // Orbs
  orb1:      { position: 'absolute', top: -80, right: -60 },
  orbCircle1: { width: 300, height: 300, borderRadius: 150 },
  orb2:      { position: 'absolute', bottom: 200, left: -60 },
  orbCircle2: { width: 220, height: 220, borderRadius: 110 },
  orb3:      { position: 'absolute', top: 320, right: 10 },
  orbCircle3: { width: 200, height: 200, borderRadius: 100 },

  // Back
  backRow: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 4 },
  backBtn: {
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },

  scroll: { paddingBottom: 40 },

  // Hero
  hero: { paddingHorizontal: 24, paddingTop: 28, paddingBottom: 28 },
  brand: { fontSize: 11, fontWeight: '800', letterSpacing: 4, color: '#6C63FF', marginBottom: 16 },
  title: { fontSize: 30, fontWeight: '900', color: '#fff', letterSpacing: -1, lineHeight: 33, marginBottom: 8 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.4)' },

  // Error
  errorBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#EF4444', borderRadius: 12,
    padding: 14, marginHorizontal: 24, marginBottom: 16,
  },
  errorText: { flex: 1, fontSize: 14, fontWeight: '500', color: '#fff' },

  // Social
  socialRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 24, marginBottom: 20 },
  socialBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 13, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)',
  },
  gBadge: {
    width: 18, height: 18, borderRadius: 4,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
  },
  gBadgeText: { fontSize: 11, fontWeight: '800', color: '#4285F4' },
  socialBtnText: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.7)' },

  // Divider
  dividerRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 24, marginBottom: 20,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.06)' },
  dividerText: { fontSize: 12, color: 'rgba(255,255,255,0.25)' },

  // Fields
  fieldGroup: { paddingHorizontal: 24, marginBottom: 14 },
  fieldLabel: {
    fontSize: 12, fontWeight: '600',
    color: 'rgba(255,255,255,0.45)', letterSpacing: 0.5, marginBottom: 6,
  },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13,
  },
  inputWrapFocused: {
    borderColor: 'rgba(108,99,255,0.5)',
    backgroundColor: 'rgba(108,99,255,0.05)',
  },
  textInput: { flex: 1, color: '#fff', fontSize: 15 },
  eyeBtn: { padding: 4 },
  fieldError: { fontSize: 12, color: '#EF4444', marginTop: 5 },
  forgotRow: { alignSelf: 'flex-end', marginTop: 8 },
  forgotText: { fontSize: 13, fontWeight: '600', color: '#6C63FF' },

  // Submit
  submitWrap: {
    paddingHorizontal: 24, marginTop: 4, marginBottom: 16,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 8,
  },
  submitBtn: { borderRadius: 16, overflow: 'hidden' },
  submitBtnDim: { opacity: 0.45 },
  submitGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 15,
  },
  submitText: { fontSize: 15, fontWeight: '700', color: '#fff' },

  // Switch
  switchRow: {
    flexDirection: 'row', justifyContent: 'center',
    alignItems: 'center', paddingHorizontal: 24,
  },
  switchText: { fontSize: 13, color: 'rgba(255,255,255,0.4)' },
  switchLink: { fontSize: 13, fontWeight: '600', color: '#6C63FF' },
});
