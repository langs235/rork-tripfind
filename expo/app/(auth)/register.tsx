import { useState, useRef, useCallback, useEffect } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, TextInput,
  ScrollView, KeyboardAvoidingView, Platform, Animated,
  ActivityIndicator, StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, Pattern, Rect, Line } from 'react-native-svg';
import { useAuth } from '@/contexts/AuthContext';

// ─── Validation ────────────────────────────────────────────────────────────────

const validateEmail = (email: string): { valid: boolean; message?: string } => {
  if (!email.trim()) return { valid: false, message: 'Email is required' };
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return { valid: false, message: 'Please enter a valid email address' };
  return { valid: true };
};

const validatePassword = (password: string): { valid: boolean; message?: string } => {
  if (!password) return { valid: false, message: 'Password is required' };
  if (password.length < 8) return { valid: false, message: 'Password must be at least 8 characters' };
  if (!/[a-zA-Z]/.test(password)) return { valid: false, message: 'Password must contain at least one letter' };
  if (!/[0-9]/.test(password)) return { valid: false, message: 'Password must contain at least one number' };
  return { valid: true };
};

// ─── Main Component ─────────────────────────────────────────────────────────────

export default function RegisterScreen() {
  const router = useRouter();
  const { registerWithCredentials } = useAuth();

  // Form state
  const [email, setEmail]                   = useState('');
  const [password, setPassword]             = useState('');
  const [showPassword, setShowPassword]     = useState(false);
  const [isLoading, setIsLoading]           = useState(false);
  const [error, setError]                   = useState('');
  const [focusedField, setFocusedField]     = useState<'email' | 'password' | null>(null);
  const [fieldErrors, setFieldErrors]       = useState<{ email?: string; password?: string }>({});
  const [touched, setTouched]               = useState<{ email: boolean; password: boolean }>({ email: false, password: false });
  // Set to the normalized submitted email when signup succeeds but requires email
  // confirmation (no active session yet). Drives the "Check your email" success view.
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  // Animations
  const shakeAnimation = useRef(new Animated.Value(0)).current;
  const orbScale       = useRef(new Animated.Value(1)).current;
  const orb1X          = useRef(new Animated.Value(0)).current;
  const orb1Y          = useRef(new Animated.Value(0)).current;
  const orb2Scale      = useRef(new Animated.Value(1)).current;
  const orb2X          = useRef(new Animated.Value(0)).current;
  const orb2Y          = useRef(new Animated.Value(0)).current;
  const orb3Scale      = useRef(new Animated.Value(1)).current;
  const orb3X          = useRef(new Animated.Value(0)).current;
  const orb3Y          = useRef(new Animated.Value(0)).current;

  // Entrance
  const backOp    = useRef(new Animated.Value(0)).current;
  const backY     = useRef(new Animated.Value(-10)).current;
  const heroOp    = useRef(new Animated.Value(0)).current;
  const heroY     = useRef(new Animated.Value(20)).current;
  const field1Op  = useRef(new Animated.Value(0)).current;
  const field1Y   = useRef(new Animated.Value(20)).current;
  const field2Op  = useRef(new Animated.Value(0)).current;
  const field2Y   = useRef(new Animated.Value(20)).current;
  const submitOp  = useRef(new Animated.Value(0)).current;
  const submitY   = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    // Orb loops with drift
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
    makeOrb(orb1X, orb1Y, orbScale,   25, 20, 1.25, 4000).start();
    makeOrb(orb2X, orb2Y, orb2Scale, -20, 25, 1.3,  5000).start();
    makeOrb(orb3X, orb3Y, orb3Scale,  15,-20, 1.2,  3500).start();

    // Entrance stagger
    const ease = (v: Animated.Value, d: number) =>
      Animated.timing(v, { toValue: 1, duration: 500, delay: d, useNativeDriver: true });
    const slide = (v: Animated.Value, d: number) =>
      Animated.timing(v, { toValue: 0, duration: 500, delay: d, useNativeDriver: true });

    Animated.parallel([
      ease(backOp, 0),   slide(backY, 0),
      ease(heroOp, 80),  slide(heroY, 80),
      ease(field1Op, 280), slide(field1Y, 280),
      ease(field2Op, 360), slide(field2Y, 360),
      ease(submitOp, 440), slide(submitY, 440),
    ]).start();
  }, []);

  // ─── Derived ─────────────────────────────────────────────────────────────────

  const isFormValid = email.trim().length > 0 &&
    password.length >= 8 &&
    /[a-zA-Z]/.test(password) &&
    /[0-9]/.test(password);

  const getPasswordStrength = () => {
    if (password.length === 0) return { level: 0, text: '', color: '#E5E5E5' };
    if (password.length < 6)   return { level: 1, text: 'Weak',   color: '#EF4444' };
    if (password.length < 8)   return { level: 2, text: 'Fair',   color: '#F59E0B' };
    const hasLetter  = /[a-zA-Z]/.test(password);
    const hasNumber  = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    if (hasLetter && hasNumber && hasSpecial && password.length >= 10) return { level: 4, text: 'Strong', color: '#10B981' };
    if (hasLetter && hasNumber) return { level: 3, text: 'Good', color: '#22C55E' };
    return { level: 2, text: 'Fair', color: '#F59E0B' };
  };
  const passwordStrength = getPasswordStrength();

  // ─── Handlers ────────────────────────────────────────────────────────────────

  const shake = useCallback(() => {
    Animated.sequence([
      Animated.timing(shakeAnimation, { toValue: 10,  duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 8,   duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: -8,  duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 4,   duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 0,   duration: 50, useNativeDriver: true }),
    ]).start();
  }, [shakeAnimation]);

  const clearError = useCallback(() => { if (error) setError(''); }, [error]);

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
    setFocusedField(null);
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, field === 'email' ? email : password);
  }, [email, password, validateField]);

  const handleEmailChange = useCallback((text: string) => {
    setEmail(text);
    clearError();
    if (touched.email) validateField('email', text);
  }, [touched.email, clearError, validateField]);

  const handlePasswordChange = useCallback((text: string) => {
    setPassword(text);
    clearError();
    if (touched.password) validateField('password', text);
  }, [touched.password, clearError, validateField]);

  const handleRegister = async () => {
    if (!isFormValid) return;
    setError('');
    setFieldErrors({});

    const emailV    = validateEmail(email);
    const passwordV = validatePassword(password);

    if (!emailV.valid || !passwordV.valid) {
      setFieldErrors({
        email:    emailV.valid    ? undefined : emailV.message,
        password: passwordV.valid ? undefined : passwordV.message,
      });
      shake();
      return;
    }

    setIsLoading(true);
    try {
      const response = await registerWithCredentials(email.trim(), password, undefined);
      if (response.success) {
        if (response.requiresEmailConfirmation) {
          // Account created but no session yet — show the confirmation view instead
          // of routing to onboarding (which requires an authenticated session).
          setConfirmationEmail(email.trim());
        } else {
          router.replace('/(onboarding)/travel-style');
        }
      } else {
        setError(response.error || 'Registration failed. Please try again.');
        shake();
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      shake();
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────────────────────────

  // Confirmation-required success view: account created, awaiting email confirmation.
  if (confirmationEmail) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#07070D" />
        <LinearGradient
          colors={['#07070D', '#0d0b1e', '#07070D']}
          start={{ x: 0.3, y: 0 }}
          end={{ x: 0.7, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.confirmWrap}>
            <View style={styles.confirmIcon}>
              <Ionicons name="mail-unread-outline" size={30} color="#6C63FF" />
            </View>
            <Text style={styles.brand}>✦ TRIPFIND</Text>
            <Text style={styles.title}>Check your email</Text>
            <Text style={styles.confirmBody} testID="confirmation-message">
              We sent a confirmation link to{' '}
              <Text style={styles.confirmEmail}>{confirmationEmail}</Text>. Confirm your
              email, then sign in to continue.
            </Text>
            <TouchableOpacity
              onPress={() => router.replace('/(auth)/login')}
              activeOpacity={0.85}
              style={styles.confirmBtnWrap}
              testID="back-to-sign-in-button"
            >
              <LinearGradient
                colors={['#6C63FF', '#4F46E5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.submitBtn}
              >
                <Ionicons name="arrow-back-outline" size={18} color="#fff" />
                <Text style={styles.submitBtnText}>Back to sign in</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#07070D" />

      {/* Background */}
      <LinearGradient
        colors={['#07070D', '#0d0b1e', '#07070D']}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Orb 1 */}
      <Animated.View
        style={[styles.orb, { transform: [{ translateX: orb1X }, { translateY: orb1Y }, { scale: orbScale }] }]}
        pointerEvents="none"
      >
        <LinearGradient
          colors={['rgba(108,99,255,0.45)', 'transparent']}
          style={styles.orbCircle}
        />
      </Animated.View>

      {/* Orb 2 */}
      <Animated.View
        style={[styles.orb2, { transform: [{ translateX: orb2X }, { translateY: orb2Y }, { scale: orb2Scale }] }]}
        pointerEvents="none"
      >
        <LinearGradient
          colors={['rgba(0,212,160,0.2)', 'transparent']}
          style={styles.orb2Circle}
        />
      </Animated.View>

      {/* Orb 3 */}
      <Animated.View
        style={[styles.orb3, { transform: [{ translateX: orb3X }, { translateY: orb3Y }, { scale: orb3Scale }] }]}
        pointerEvents="none"
      >
        <LinearGradient
          colors={['rgba(255,100,150,0.18)', 'transparent']}
          style={styles.orb3Circle}
        />
      </Animated.View>

      {/* Grid overlay */}
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <Pattern id="regGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <Line x1="40" y1="0" x2="40" y2="40" stroke="rgba(108,99,255,0.04)" strokeWidth="1" />
            <Line x1="0" y1="40" x2="40" y2="40" stroke="rgba(108,99,255,0.04)" strokeWidth="1" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#regGrid)" />
      </Svg>

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >

            {/* Back button */}
            <Animated.View style={{ opacity: backOp, transform: [{ translateY: backY }] }}>
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => router.back()}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={18} color="rgba(255,255,255,0.8)" />
              </TouchableOpacity>
            </Animated.View>

            {/* Hero */}
            <Animated.View style={[styles.hero, { opacity: heroOp, transform: [{ translateY: heroY }] }]}>
              <Text style={styles.brand}>✦ TRIPFIND</Text>
              <Text style={styles.title}>Start planning{'\n'}your next trip.</Text>
              <Text style={styles.subtitle}>Free to join. No credit card needed.</Text>
            </Animated.View>

            {/* Global error */}
            {error ? (
              <Animated.View
                style={[styles.errorBox, { transform: [{ translateX: shakeAnimation }] }]}
              >
                <Ionicons name="alert-circle-outline" size={16} color="#F87171" />
                <Text style={styles.errorBoxText}>{error}</Text>
              </Animated.View>
            ) : null}

            {/* Email field */}
            <Animated.View style={{ opacity: field1Op, transform: [{ translateY: field1Y }] }}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Email address</Text>
                <View style={[
                  styles.inputRow,
                  focusedField === 'email' && styles.inputRowFocused,
                  touched.email && fieldErrors.email && styles.inputRowError,
                ]}>
                  <Ionicons
                    name="mail-outline"
                    size={17}
                    color={
                      touched.email && fieldErrors.email
                        ? '#F87171'
                        : focusedField === 'email'
                        ? '#6C63FF'
                        : 'rgba(255,255,255,0.3)'
                    }
                    style={styles.fieldIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="you@example.com"
                    placeholderTextColor="rgba(255,255,255,0.2)"
                    value={email}
                    onChangeText={handleEmailChange}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => handleBlur('email')}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isLoading}
                    testID="email-input"
                  />
                  {touched.email && !fieldErrors.email && email.length > 0 && (
                    <Ionicons name="checkmark-circle" size={17} color="#22C55E" />
                  )}
                </View>
                {touched.email && fieldErrors.email ? (
                  <Text style={styles.fieldError}>{fieldErrors.email}</Text>
                ) : null}
              </View>
            </Animated.View>

            {/* Password field */}
            <Animated.View style={{ opacity: field2Op, transform: [{ translateY: field2Y }] }}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Password</Text>
                <View style={[
                  styles.inputRow,
                  focusedField === 'password' && styles.inputRowFocused,
                  touched.password && fieldErrors.password && styles.inputRowError,
                ]}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={17}
                    color={
                      touched.password && fieldErrors.password
                        ? '#F87171'
                        : focusedField === 'password'
                        ? '#6C63FF'
                        : 'rgba(255,255,255,0.3)'
                    }
                    style={styles.fieldIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Create a strong password"
                    placeholderTextColor="rgba(255,255,255,0.2)"
                    value={password}
                    onChangeText={handlePasswordChange}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => handleBlur('password')}
                    secureTextEntry={!showPassword}
                    editable={!isLoading}
                    testID="password-input"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeBtn}
                    testID="toggle-password-visibility"
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={17}
                      color="rgba(255,255,255,0.35)"
                    />
                  </TouchableOpacity>
                </View>

                {/* Password strength */}
                {password.length > 0 && (
                  <View style={styles.strengthRow}>
                    {[1, 2, 3, 4].map(level => (
                      <View
                        key={level}
                        style={[
                          styles.strengthBar,
                          { backgroundColor: level <= passwordStrength.level ? passwordStrength.color : 'rgba(255,255,255,0.08)' },
                        ]}
                      />
                    ))}
                    <Text style={[styles.strengthLabel, { color: passwordStrength.color }]}>
                      {passwordStrength.text}
                    </Text>
                  </View>
                )}

                {touched.password && fieldErrors.password ? (
                  <Text style={styles.fieldError}>{fieldErrors.password}</Text>
                ) : (
                  <Text style={styles.fieldHint}>Min 8 chars, include letters and numbers</Text>
                )}
              </View>
            </Animated.View>

            {/* Submit */}
            <Animated.View style={[styles.submitWrap, { opacity: submitOp, transform: [{ translateY: submitY }] }]}>
              <TouchableOpacity
                onPress={handleRegister}
                activeOpacity={0.85}
                disabled={!isFormValid || isLoading}
                testID="register-button"
              >
                <LinearGradient
                  colors={isFormValid ? ['#6C63FF', '#4F46E5'] : ['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.06)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.submitBtn}
                >
                  {isLoading ? (
                    <>
                      <ActivityIndicator size="small" color="#fff" />
                      <Text style={styles.submitBtnText}>Creating account…</Text>
                    </>
                  ) : (
                    <>
                      <Ionicons name="arrow-forward-outline" size={18} color={isFormValid ? '#fff' : 'rgba(255,255,255,0.25)'} />
                      <Text style={[styles.submitBtnText, !isFormValid && styles.submitBtnTextDisabled]}>
                        Create free account
                      </Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Footer */}
            <Animated.View style={[styles.footer, { opacity: submitOp }]}>
              <Text style={styles.termsText}>
                By creating an account you agree to our{' '}
                <Text style={styles.termsLink}>Terms of Service</Text>
                {' '}and{' '}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>

              <View style={styles.signInRow}>
                <Text style={styles.signInText}>Already have an account? </Text>
                <TouchableOpacity
                  onPress={() => router.push('/(auth)/login')}
                  disabled={isLoading}
                  activeOpacity={0.7}
                >
                  <Text style={styles.signInLink}>Sign in</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  flex:      { flex: 1 },
  container: { flex: 1, backgroundColor: '#07070D' },
  safeArea:  { flex: 1 },

  // Orbs
  orb: { position: 'absolute', top: -100, right: -80, pointerEvents: 'none' },
  orbCircle: { width: 320, height: 320, borderRadius: 160 },
  orb2: { position: 'absolute', bottom: 80, left: -80, pointerEvents: 'none' },
  orb2Circle: { width: 260, height: 260, borderRadius: 130 },
  orb3: { position: 'absolute', top: 380, right: 10, pointerEvents: 'none' },
  orb3Circle: { width: 200, height: 200, borderRadius: 100 },

  scroll: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 48,
  },

  // Back
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    marginBottom: 28,
  },

  // Hero
  hero: { marginBottom: 28 },
  brand: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6C63FF',
    letterSpacing: 2.5,
    marginBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
    lineHeight: 40,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.4)',
    lineHeight: 22,
  },

  // Error box
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(248,113,113,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.2)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
  },
  errorBoxText: { flex: 1, fontSize: 13, color: '#F87171', fontWeight: '500' },

  // Fields
  fieldGroup: { marginBottom: 18 },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.55)',
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  inputRowFocused: {
    borderColor: 'rgba(108,99,255,0.5)',
    backgroundColor: 'rgba(108,99,255,0.05)',
  },
  inputRowError: {
    borderColor: 'rgba(248,113,113,0.4)',
    backgroundColor: 'rgba(248,113,113,0.04)',
  },
  fieldIcon: { marginRight: 10 },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: '#fff',
  },
  eyeBtn: { padding: 6 },
  fieldError: {
    fontSize: 12,
    color: '#F87171',
    marginTop: 6,
    marginLeft: 4,
  },
  fieldHint: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.2)',
    marginTop: 7,
    marginLeft: 4,
  },

  // Password strength
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
  },
  strengthBar: {
    flex: 1,
    height: 3,
    borderRadius: 2,
  },
  strengthLabel: {
    fontSize: 11,
    fontWeight: '600',
    minWidth: 44,
    textAlign: 'right',
  },

  // Submit
  submitWrap: { marginTop: 8, marginBottom: 20 },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingVertical: 16,
    borderRadius: 16,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
  submitBtnTextDisabled: { color: 'rgba(255,255,255,0.25)' },

  // Footer
  footer: { alignItems: 'center', gap: 14 },
  termsText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.2)',
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: { color: 'rgba(108,99,255,0.7)', fontWeight: '600' },
  signInRow: { flexDirection: 'row', alignItems: 'center' },
  signInText: { fontSize: 14, color: 'rgba(255,255,255,0.35)' },
  signInLink: { fontSize: 14, fontWeight: '700', color: '#6C63FF' },

  // Confirmation-required success view
  confirmWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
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
  confirmBtnWrap: { alignSelf: 'stretch' },
});
