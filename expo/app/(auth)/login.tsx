import { useState, useRef, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, ScrollView, Image, KeyboardAvoidingView, Platform, Animated, ActivityIndicator } from 'react-native';
import { useRouter, useNavigation } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Compass, Mail, Lock, Eye, EyeOff, Check, ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';

const BENEFITS = [
  { icon: Compass, text: 'Your Saved Destinations', description: 'Access all the places you\'ve saved and continue where you left off.' },
  { icon: Check, text: 'Connect with Travelers', description: 'Chat with your travel buddies, exchange tips, and plan trips together.' },
  { icon: Check, text: 'Manage Your Trips', description: 'View and edit your itineraries, track budgets, and share plans.' },
];

const validateEmail = (email: string): { valid: boolean; message?: string } => {
  if (!email.trim()) {
    return { valid: false, message: 'Email is required' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Please enter a valid email address' };
  }
  return { valid: true };
};

const validatePassword = (password: string): { valid: boolean; message?: string } => {
  if (!password) {
    return { valid: false, message: 'Password is required' };
  }
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters' };
  }
  return { valid: true };
};

export default function LoginScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { loginWithCredentials, hasCompletedOnboarding } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({ email: false, password: false });
  
  const shakeAnimation = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const isFormValid = email.trim().length > 0 && password.length >= 6;

  const shake = useCallback(() => {
    Animated.sequence([
      Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  }, [shakeAnimation]);

  const animateButtonPress = useCallback(() => {
    Animated.sequence([
      Animated.timing(buttonScale, { toValue: 0.97, duration: 100, useNativeDriver: true }),
      Animated.timing(buttonScale, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
  }, [buttonScale]);

  const validateField = useCallback((field: 'email' | 'password', value: string) => {
    if (field === 'email') {
      const result = validateEmail(value);
      setFieldErrors(prev => ({ ...prev, email: result.valid ? undefined : result.message }));
    } else {
      const result = validatePassword(value);
      setFieldErrors(prev => ({ ...prev, password: result.valid ? undefined : result.message }));
    }
  }, []);

  const handleBlur = useCallback((field: 'email' | 'password') => {
    setTouched(prev => ({ ...prev, [field]: true }));
    if (field === 'email') {
      validateField('email', email);
    } else {
      validateField('password', password);
    }
  }, [email, password, validateField]);

  const handleLogin = async () => {
    if (!isFormValid) return;
    
    setError('');
    setFieldErrors({});
    animateButtonPress();
    
    const emailValidation = validateEmail(email);
    const passwordValidation = validatePassword(password);
    
    if (!emailValidation.valid || !passwordValidation.valid) {
      setFieldErrors({
        email: emailValidation.valid ? undefined : emailValidation.message,
        password: passwordValidation.valid ? undefined : passwordValidation.message,
      });
      shake();
      return;
    }
    
    setIsLoading(true);
    console.log('[Login] Attempting login with:', { email, rememberMe });
    
    try {
      const response = await loginWithCredentials(email.trim(), password);
      
      if (response.success) {
        console.log('[Login] Login successful, navigating...');
        if (hasCompletedOnboarding) {
          router.replace('/(tabs)/discover');
        } else {
          router.replace('/(tabs)/discover');
        }
      } else {
        console.log('[Login] Login failed:', response.error);
        setError(response.error || 'Login failed. Please try again.');
        shake();
      }
    } catch (err) {
      console.error('[Login] Unexpected error:', err);
      setError('An unexpected error occurred. Please try again.');
      shake();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: string) => {
    setError('');
    setIsLoading(true);
    console.log(`[Login] Social login with ${provider}`);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const response = await loginWithCredentials(`${provider.toLowerCase()}@example.com`, 'socialauth123');
    
    if (response.success) {
      if (hasCompletedOnboarding) {
        router.replace('/(tabs)/discover');
      } else {
        router.replace('/(tabs)/discover');
      }
    } else {
      setError('Social login failed. Please try again.');
      setIsLoading(false);
    }
  };

  const clearError = useCallback(() => {
    if (error) setError('');
  }, [error]);

  const handleEmailChange = useCallback((text: string) => {
    setEmail(text);
    clearError();
    if (touched.email) {
      validateField('email', text);
    }
  }, [touched.email, clearError, validateField]);

  const handlePasswordChange = useCallback((text: string) => {
    setPassword(text);
    clearError();
    if (touched.password) {
      validateField('password', text);
    }
  }, [touched.password, clearError, validateField]);

  const getEmailInputStyle = () => {
    if (touched.email && fieldErrors.email) return styles.inputError;
    if (touched.email && !fieldErrors.email && email.length > 0) return styles.inputSuccess;
    return {};
  };

  const getPasswordInputStyle = () => {
    if (touched.password && fieldErrors.password) return styles.inputError;
    if (touched.password && !fieldErrors.password && password.length >= 6) return styles.inputSuccess;
    return {};
  };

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
              Welcome Back{'\n'}to Your Next{'\n'}Adventure
            </Text>
            <Text style={styles.welcomeSubtitle}>
              Log in to continue discovering destinations, exploring travel reels, and planning your dream trips.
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
                      <Text style={styles.benefitTitle}>{benefit.text}</Text>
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
                      source={{ uri: `https://i.pravatar.cc/100?img=${i + 20}` }}
                      style={styles.avatarImage}
                    />
                  </View>
                ))}
              </View>
              <Text style={styles.avatarText}>Join 1500+ travelers</Text>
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
            {navigation.canGoBack() && (
              <TouchableOpacity
                style={styles.mobileBackButton}
                onPress={() => router.back()}
                testID="login-back-button"
              >
                <ArrowLeft size={20} color="#333" />
              </TouchableOpacity>
            )}

            <View style={styles.headerSection}>
              <View style={styles.logoContainer}>
                <View style={styles.logoIcon}>
                  <Compass size={24} color="#6B4EFF" />
                </View>
              </View>
              <Text style={styles.formTitle}>Welcome Back</Text>
              <Text style={styles.formSubtitle}>Sign in to continue your travel journey</Text>
            </View>

            {error ? (
              <Animated.View 
                style={[styles.errorContainer, { transform: [{ translateX: shakeAnimation }] }]}
              >
                <AlertCircle size={18} color="#DC2626" />
                <Text style={styles.errorText}>{error}</Text>
              </Animated.View>
            ) : null}

            <View style={styles.socialButtons}>
              <TouchableOpacity 
                style={styles.socialButton} 
                onPress={() => handleSocialLogin('Google')}
                activeOpacity={0.7}
                disabled={isLoading}
                testID="google-login-button"
              >
                <Image source={{ uri: 'https://www.google.com/favicon.ico' }} style={styles.socialIcon} />
                <Text style={styles.socialButtonText}>Continue with Google</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.socialButton} 
                onPress={() => handleSocialLogin('Apple')}
                activeOpacity={0.7}
                disabled={isLoading}
                testID="apple-login-button"
              >
                <View style={[styles.socialIconPlaceholder, { backgroundColor: '#000' }]}>
                  <Text style={styles.socialIconText}>🍎</Text>
                </View>
                <Text style={styles.socialButtonText}>Continue with Apple</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or sign in with email</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <View style={[styles.inputWrapper, getEmailInputStyle()]}>
                <Mail size={18} color={touched.email && fieldErrors.email ? '#DC2626' : '#999'} style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="you@example.com"
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={handleEmailChange}
                  onBlur={() => handleBlur('email')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isLoading}
                  testID="email-input"
                />
                {touched.email && !fieldErrors.email && email.length > 0 && (
                  <CheckCircle size={18} color="#10B981" />
                )}
              </View>
              {touched.email && fieldErrors.email && (
                <Text style={styles.fieldErrorText}>{fieldErrors.email}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <View style={[styles.inputWrapper, getPasswordInputStyle()]}>
                <Lock size={18} color={touched.password && fieldErrors.password ? '#DC2626' : '#999'} style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your password"
                  placeholderTextColor="#999"
                  value={password}
                  onChangeText={handlePasswordChange}
                  onBlur={() => handleBlur('password')}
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
              {touched.password && fieldErrors.password && (
                <Text style={styles.fieldErrorText}>{fieldErrors.password}</Text>
              )}
            </View>

            <View style={styles.optionsRow}>
              <TouchableOpacity 
                style={styles.checkboxRow} 
                onPress={() => setRememberMe(!rememberMe)}
                activeOpacity={0.7}
                disabled={isLoading}
              >
                <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                  {rememberMe && <Check size={12} color="#fff" />}
                </View>
                <Text style={styles.checkboxLabel}>Remember me</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={() => router.push('/(auth)/reset-password')}
                disabled={isLoading}
              >
                <Text style={styles.forgotPassword}>Forgot password?</Text>
              </TouchableOpacity>
            </View>

            <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
              <TouchableOpacity 
                style={[
                  styles.loginButton, 
                  !isFormValid && styles.loginButtonDisabled,
                  isLoading && styles.loginButtonLoading
                ]} 
                onPress={handleLogin} 
                activeOpacity={0.8}
                disabled={!isFormValid || isLoading}
                testID="login-button"
              >
                {isLoading ? (
                  <View style={styles.loadingContent}>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.loginButtonText}>Signing in...</Text>
                  </View>
                ) : (
                  <Text style={[styles.loginButtonText, !isFormValid && styles.loginButtonTextDisabled]}>
                    Sign In
                  </Text>
                )}
              </TouchableOpacity>
            </Animated.View>

            <View style={styles.signupRow}>
              <Text style={styles.signupText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/register')} disabled={isLoading}>
                <Text style={styles.signupLink}>Sign Up</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
    marginBottom: 28,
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
  socialButtons: {
    gap: 12,
    marginBottom: 24,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    gap: 10,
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
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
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
  inputGroup: {
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#333',
    marginBottom: 8,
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
  inputSuccess: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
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
  fieldErrorText: {
    fontSize: 12,
    color: '#DC2626',
    marginTop: 6,
    marginLeft: 4,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#6B4EFF',
    borderColor: '#6B4EFF',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#666',
  },
  forgotPassword: {
    fontSize: 14,
    color: '#6B4EFF',
    fontWeight: '600' as const,
  },
  loginButton: {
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
  loginButtonDisabled: {
    backgroundColor: '#E5E5E5',
    shadowOpacity: 0,
    elevation: 0,
  },
  loginButtonLoading: {
    backgroundColor: '#8B5CF6',
  },
  loadingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  loginButtonTextDisabled: {
    color: '#999',
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    fontSize: 14,
    color: '#666',
  },
  signupLink: {
    fontSize: 14,
    color: '#6B4EFF',
    fontWeight: '600' as const,
  },
});
