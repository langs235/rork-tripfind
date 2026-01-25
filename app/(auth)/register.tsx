import { useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, ScrollView, Image, KeyboardAvoidingView, Platform, Animated, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Compass, User, Mail, Lock, Eye, EyeOff, Check, ArrowLeft, Sparkles, Users, MapPin, AlertCircle } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';

const BENEFITS = [
  { icon: Sparkles, title: 'Smart Matching', description: 'AI-powered recommendations based on your preferences.' },
  { icon: Users, title: 'Global Community', description: 'Connect with travelers from around the world.' },
  { icon: MapPin, title: 'Complete Planning', description: 'Book everything from hotels to activities in one place.' },
];

export default function RegisterScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const shakeAnimation = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const isFormValid = email.trim().length > 0 && password.length > 0 && agreeTerms;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const animateButtonPress = () => {
    Animated.sequence([
      Animated.timing(buttonScale, { toValue: 0.97, duration: 100, useNativeDriver: true }),
      Animated.timing(buttonScale, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
  };

  const handleRegister = async () => {
    if (!isFormValid) return;

    setError('');
    animateButtonPress();
    setIsLoading(true);
    
    console.log('Register attempt with:', { fullName, email });

    await new Promise(resolve => setTimeout(resolve, 1500));

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      shake();
      setIsLoading(false);
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      shake();
      setIsLoading(false);
      return;
    }

    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    if (!hasLetter || !hasNumber) {
      setError('Password must contain both letters and numbers');
      shake();
      setIsLoading(false);
      return;
    }

    await login();
    router.replace('/(onboarding)/travel-style');
  };

  const handleSocialRegister = async (provider: string) => {
    setError('');
    setIsLoading(true);
    console.log(`Social register with ${provider}`);

    await new Promise(resolve => setTimeout(resolve, 1000));

    await login();
    router.replace('/(onboarding)/travel-style');
  };

  const clearError = () => {
    if (error) setError('');
  };

  const getPasswordStrength = () => {
    if (password.length === 0) return { level: 0, text: '', color: '#E5E5E5' };
    if (password.length < 6) return { level: 1, text: 'Weak', color: '#EF4444' };
    if (password.length < 8) return { level: 2, text: 'Fair', color: '#F59E0B' };
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    if (hasLetter && hasNumber && hasSpecial && password.length >= 10) {
      return { level: 4, text: 'Strong', color: '#10B981' };
    }
    if (hasLetter && hasNumber) {
      return { level: 3, text: 'Good', color: '#22C55E' };
    }
    return { level: 2, text: 'Fair', color: '#F59E0B' };
  };

  const passwordStrength = getPasswordStrength();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#7C3AED', '#6B4EFF', '#8B5CF6'] as const}
        style={styles.leftPanel}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <SafeAreaView style={styles.leftContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={20} color="#fff" />
          </TouchableOpacity>
          
          <View style={styles.logoRow}>
            <View style={styles.logoIconWhite}>
              <Compass size={18} color="#6B4EFF" />
            </View>
            <Text style={styles.logoTextWhite}>TripFind</Text>
          </View>

          <View style={styles.leftTextContent}>
            <Text style={styles.welcomeTitle}>
              Start Your{'\n'}Travel Journey
            </Text>
            <Text style={styles.welcomeSubtitle}>
              Join thousands of travelers discovering their perfect destinations through smart matching and personalized recommendations.
            </Text>

            <View style={styles.benefitsList}>
              {BENEFITS.map((benefit, index) => {
                const IconComponent = benefit.icon;
                return (
                  <View key={index} style={styles.benefitItem}>
                    <View style={styles.benefitIcon}>
                      <IconComponent size={16} color="#fff" />
                    </View>
                    <View style={styles.benefitTextContent}>
                      <Text style={styles.benefitTitle}>{benefit.title}</Text>
                      <Text style={styles.benefitDescription}>{benefit.description}</Text>
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={styles.avatarSection}>
              <View style={styles.avatarStack}>
                {[1, 2, 3, 4].map((i) => (
                  <View key={i} style={[styles.avatar, { marginLeft: i > 1 ? -10 : 0 }]}>
                    <Image
                      source={{ uri: `https://i.pravatar.cc/100?img=${i + 30}` }}
                      style={styles.avatarImage}
                    />
                  </View>
                ))}
              </View>
              <View style={styles.statsRow}>
                <Text style={styles.ratingText}>★★★★★</Text>
                <Text style={styles.avatarText}>Trusted by 50K+ travelers</Text>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <KeyboardAvoidingView 
        style={styles.rightPanel}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <SafeAreaView style={styles.rightContent}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.formScrollContent}>
            <TouchableOpacity 
              style={styles.mobileBackButton} 
              onPress={() => router.back()}
              testID="register-back-button"
            >
              <ArrowLeft size={20} color="#333" />
            </TouchableOpacity>

            <View style={styles.headerSection}>
              <View style={styles.logoContainer}>
                <View style={styles.logoIcon}>
                  <Compass size={24} color="#6B4EFF" />
                </View>
              </View>
              <Text style={styles.formTitle}>Create Account</Text>
              <Text style={styles.formSubtitle}>Start your journey to discovering amazing destinations</Text>
            </View>

            {error ? (
              <Animated.View 
                style={[styles.errorContainer, { transform: [{ translateX: shakeAnimation }] }]}
              >
                <AlertCircle size={18} color="#DC2626" />
                <Text style={styles.errorText}>{error}</Text>
              </Animated.View>
            ) : null}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name <Text style={styles.optionalLabel}>(optional)</Text></Text>
              <View style={styles.inputWrapper}>
                <User size={18} color="#999" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your full name"
                  placeholderTextColor="#999"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  editable={!isLoading}
                  testID="fullname-input"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <View style={[styles.inputWrapper, error && email.length > 0 && styles.inputError]}>
                <Mail size={18} color="#999" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="you@example.com"
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={(text) => { setEmail(text); clearError(); }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isLoading}
                  testID="email-input"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <View style={[styles.inputWrapper, error && password.length > 0 && styles.inputError]}>
                <Lock size={18} color="#999" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Create a strong password"
                  placeholderTextColor="#999"
                  value={password}
                  onChangeText={(text) => { setPassword(text); clearError(); }}
                  secureTextEntry={!showPassword}
                  editable={!isLoading}
                  testID="password-input"
                />
                <TouchableOpacity 
                  onPress={() => setShowPassword(!showPassword)} 
                  style={styles.eyeButton}
                  testID="toggle-password-visibility"
                >
                  {showPassword ? <EyeOff size={18} color="#999" /> : <Eye size={18} color="#999" />}
                </TouchableOpacity>
              </View>
              
              {password.length > 0 && (
                <View style={styles.passwordStrengthContainer}>
                  <View style={styles.strengthBars}>
                    {[1, 2, 3, 4].map((level) => (
                      <View 
                        key={level} 
                        style={[
                          styles.strengthBar, 
                          { backgroundColor: level <= passwordStrength.level ? passwordStrength.color : '#E5E5E5' }
                        ]} 
                      />
                    ))}
                  </View>
                  <Text style={[styles.strengthText, { color: passwordStrength.color }]}>
                    {passwordStrength.text}
                  </Text>
                </View>
              )}
              
              <Text style={styles.passwordHint}>Must be at least 8 characters with letters and numbers</Text>
            </View>

            <TouchableOpacity 
              style={styles.checkboxRow} 
              onPress={() => setAgreeTerms(!agreeTerms)}
              activeOpacity={0.7}
              disabled={isLoading}
            >
              <View style={[styles.checkbox, agreeTerms && styles.checkboxChecked]}>
                {agreeTerms && <Check size={12} color="#fff" />}
              </View>
              <Text style={styles.termsText}>
                I agree to the <Text style={styles.termsLink}>Terms of Service</Text> and <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </TouchableOpacity>

            <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
              <TouchableOpacity 
                style={[
                  styles.registerButton,
                  !isFormValid && styles.registerButtonDisabled,
                  isLoading && styles.registerButtonLoading
                ]} 
                onPress={handleRegister} 
                activeOpacity={0.8}
                disabled={!isFormValid || isLoading}
                testID="register-button"
              >
                {isLoading ? (
                  <View style={styles.loadingContent}>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.registerButtonText}>Creating account...</Text>
                  </View>
                ) : (
                  <Text style={[styles.registerButtonText, !isFormValid && styles.registerButtonTextDisabled]}>
                    Create Account
                  </Text>
                )}
              </TouchableOpacity>
            </Animated.View>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or sign up with</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.socialButtonsRow}>
              <TouchableOpacity 
                style={styles.socialButton} 
                onPress={() => handleSocialRegister('Google')}
                activeOpacity={0.7}
                disabled={isLoading}
                testID="google-register-button"
              >
                <Image source={{ uri: 'https://www.google.com/favicon.ico' }} style={styles.socialIcon} />
                <Text style={styles.socialButtonText}>Google</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.socialButton} 
                onPress={() => handleSocialRegister('Apple')}
                activeOpacity={0.7}
                disabled={isLoading}
                testID="apple-register-button"
              >
                <View style={[styles.socialIconPlaceholder, { backgroundColor: '#000' }]}>
                  <Text style={styles.socialIconText}>🍎</Text>
                </View>
                <Text style={styles.socialButtonText}>Apple</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/login')} disabled={isLoading}>
                <Text style={styles.loginLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#fff',
  },
  leftPanel: {
    width: '40%',
    minWidth: 280,
    display: 'none',
  },
  leftContent: {
    flex: 1,
    padding: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  mobileBackButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 40,
  },
  logoIconWhite: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoTextWhite: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#fff',
  },
  leftTextContent: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#fff',
    lineHeight: 40,
    marginBottom: 16,
  },
  welcomeSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 22,
    marginBottom: 32,
  },
  benefitsList: {
    gap: 20,
    marginBottom: 32,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  benefitIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitTextContent: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#fff',
    marginBottom: 2,
  },
  benefitDescription: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 18,
  },
  avatarSection: {
    gap: 10,
  },
  avatarStack: {
    flexDirection: 'row',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#6B4EFF',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingText: {
    fontSize: 14,
    color: '#FFD700',
  },
  avatarText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500' as const,
  },
  rightPanel: {
    flex: 1,
    backgroundColor: '#fff',
  },
  rightContent: {
    flex: 1,
  },
  formScrollContent: {
    padding: 24,
    paddingTop: 16,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoContainer: {
    marginBottom: 16,
  },
  logoIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#F3F0FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formTitle: {
    fontSize: 26,
    fontWeight: '700' as const,
    color: '#1A1A1A',
    marginBottom: 6,
    textAlign: 'center',
  },
  formSubtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: '#DC2626',
    fontWeight: '500' as const,
  },
  inputGroup: {
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#333',
    marginBottom: 8,
  },
  optionalLabel: {
    fontSize: 12,
    fontWeight: '400' as const,
    color: '#999',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: '#FAFAFA',
  },
  inputError: {
    borderColor: '#F87171',
    backgroundColor: '#FEF2F2',
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1A1A1A',
  },
  eyeButton: {
    padding: 6,
  },
  passwordStrengthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 10,
  },
  strengthBars: {
    flexDirection: 'row',
    gap: 4,
    flex: 1,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  strengthText: {
    fontSize: 12,
    fontWeight: '600' as const,
    minWidth: 50,
  },
  passwordHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 24,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: '#6B4EFF',
    borderColor: '#6B4EFF',
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  termsLink: {
    color: '#6B4EFF',
    fontWeight: '600' as const,
  },
  registerButton: {
    backgroundColor: '#6B4EFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  registerButtonDisabled: {
    backgroundColor: '#E5E5E5',
    shadowOpacity: 0,
    elevation: 0,
  },
  registerButtonLoading: {
    backgroundColor: '#8B5CF6',
  },
  loadingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  registerButtonTextDisabled: {
    color: '#999',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E5E5',
  },
  dividerText: {
    fontSize: 13,
    color: '#999',
    paddingHorizontal: 16,
  },
  socialButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    gap: 8,
    backgroundColor: '#FAFAFA',
  },
  socialIcon: {
    width: 20,
    height: 20,
  },
  socialIconPlaceholder: {
    width: 20,
    height: 20,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialIconText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700' as const,
  },
  socialButtonText: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: '#333',
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
    color: '#666',
  },
  loginLink: {
    fontSize: 14,
    color: '#6B4EFF',
    fontWeight: '600' as const,
  },
});
