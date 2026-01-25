import { useState, useRef, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, ScrollView, KeyboardAvoidingView, Platform, Animated, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Compass, Mail, ArrowLeft, Key, Check, AlertCircle, Lock, Eye, EyeOff, CheckCircle } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';

type Step = 'email' | 'code' | 'password' | 'success';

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
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters' };
  }
  if (!/[a-zA-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }
  return { valid: true };
};

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { resetPasswordRequest, verifyResetCode, setNewPassword } = useAuth();
  
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPasswordValue, setNewPasswordValue] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const shakeAnimation = useRef(new Animated.Value(0)).current;

  const shake = useCallback(() => {
    Animated.sequence([
      Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  }, [shakeAnimation]);

  const handleSendResetLink = async () => {
    setError('');
    
    const emailValidation = validateEmail(email);
    if (!emailValidation.valid) {
      setError(emailValidation.message || 'Invalid email');
      shake();
      return;
    }

    setIsLoading(true);
    console.log('[ResetPassword] Sending reset link to:', email);

    try {
      const response = await resetPasswordRequest(email.trim());
      
      if (response.success) {
        console.log('[ResetPassword] Reset email sent successfully');
        setStep('code');
      } else {
        setError(response.error || 'Failed to send reset link');
        shake();
      }
    } catch (err) {
      console.error('[ResetPassword] Error:', err);
      setError('An unexpected error occurred');
      shake();
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    setError('');
    
    if (code.length !== 6) {
      setError('Please enter the 6-digit code');
      shake();
      return;
    }

    setIsLoading(true);
    console.log('[ResetPassword] Verifying code:', code);

    try {
      const response = await verifyResetCode(email.trim(), code);
      
      if (response.success) {
        console.log('[ResetPassword] Code verified successfully');
        setStep('password');
      } else {
        setError(response.error || 'Invalid verification code');
        shake();
      }
    } catch (err) {
      console.error('[ResetPassword] Error:', err);
      setError('An unexpected error occurred');
      shake();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetNewPassword = async () => {
    setError('');
    
    const passwordValidation = validatePassword(newPasswordValue);
    if (!passwordValidation.valid) {
      setError(passwordValidation.message || 'Invalid password');
      shake();
      return;
    }

    if (newPasswordValue !== confirmPassword) {
      setError('Passwords do not match');
      shake();
      return;
    }

    setIsLoading(true);
    console.log('[ResetPassword] Setting new password');

    try {
      const response = await setNewPassword(email.trim(), code, newPasswordValue);
      
      if (response.success) {
        console.log('[ResetPassword] Password reset successful');
        setStep('success');
      } else {
        setError(response.error || 'Failed to reset password');
        shake();
      }
    } catch (err) {
      console.error('[ResetPassword] Error:', err);
      setError('An unexpected error occurred');
      shake();
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoToLogin = () => {
    router.replace('/(auth)/login');
  };

  const handleGoToDiscover = () => {
    router.replace('/(tabs)/(discover)');
  };

  const getPasswordStrength = () => {
    if (newPasswordValue.length === 0) return { level: 0, text: '', color: '#E5E5E5' };
    if (newPasswordValue.length < 6) return { level: 1, text: 'Weak', color: '#EF4444' };
    if (newPasswordValue.length < 8) return { level: 2, text: 'Fair', color: '#F59E0B' };
    const hasLetter = /[a-zA-Z]/.test(newPasswordValue);
    const hasNumber = /[0-9]/.test(newPasswordValue);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPasswordValue);
    if (hasLetter && hasNumber && hasSpecial && newPasswordValue.length >= 10) {
      return { level: 4, text: 'Strong', color: '#10B981' };
    }
    if (hasLetter && hasNumber) {
      return { level: 3, text: 'Good', color: '#22C55E' };
    }
    return { level: 2, text: 'Fair', color: '#F59E0B' };
  };

  const passwordStrength = getPasswordStrength();

  const renderEmailStep = () => (
    <>
      <View style={styles.iconContainer}>
        <View style={styles.iconCircle}>
          <Key size={28} color="#fff" />
        </View>
      </View>

      <Text style={styles.title}>Reset Your Password</Text>
      <Text style={styles.subtitle}>
        Enter your email address and we'll send you a verification code to reset your password.
      </Text>

      <View style={styles.formCard}>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Email Address</Text>
          <View style={[styles.inputWrapper, touched.email && error ? styles.inputError : {}]}>
            <Mail size={18} color="#999" style={styles.inputIcon} />
            <TextInput
              style={styles.textInput}
              placeholder="Enter your email address"
              placeholderTextColor="#999"
              value={email}
              onChangeText={(text) => { setEmail(text); setError(''); }}
              onBlur={() => setTouched(prev => ({ ...prev, email: true }))}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isLoading}
              testID="reset-email-input"
            />
            {touched.email && !error && email.length > 0 && validateEmail(email).valid && (
              <CheckCircle size={18} color="#10B981" />
            )}
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.submitButton, isLoading && styles.submitButtonLoading]} 
          onPress={handleSendResetLink} 
          activeOpacity={0.8}
          disabled={isLoading || !email.trim()}
          testID="send-reset-button"
        >
          {isLoading ? (
            <View style={styles.loadingContent}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.submitButtonText}>Sending...</Text>
            </View>
          ) : (
            <>
              <Mail size={18} color="#fff" />
              <Text style={styles.submitButtonText}>Send Verification Code</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity 
          style={styles.backToLoginButton} 
          onPress={handleGoToLogin}
          activeOpacity={0.7}
          disabled={isLoading}
        >
          <ArrowLeft size={16} color="#6B4EFF" />
          <Text style={styles.backToLoginText}>Back to Login</Text>
        </TouchableOpacity>

        <View style={styles.signupRow}>
          <Text style={styles.signupText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')} disabled={isLoading}>
            <Text style={styles.signupLink}>Sign up here</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );

  const renderCodeStep = () => (
    <>
      <View style={styles.iconContainer}>
        <View style={[styles.iconCircle, { backgroundColor: '#3B82F6' }]}>
          <Mail size={28} color="#fff" />
        </View>
      </View>

      <Text style={styles.title}>Check Your Email</Text>
      <Text style={styles.subtitle}>
        We've sent a 6-digit verification code to {email}. Enter it below to continue.
      </Text>

      <View style={styles.formCard}>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Verification Code</Text>
          <View style={[styles.inputWrapper, styles.codeInputWrapper]}>
            <TextInput
              style={[styles.textInput, styles.codeInput]}
              placeholder="Enter 6-digit code"
              placeholderTextColor="#999"
              value={code}
              onChangeText={(text) => { setCode(text.replace(/[^0-9]/g, '').slice(0, 6)); setError(''); }}
              keyboardType="number-pad"
              maxLength={6}
              editable={!isLoading}
              testID="verification-code-input"
            />
          </View>
          <Text style={styles.codeHint}>Didn't receive the code? Check your spam folder or wait a moment.</Text>
        </View>

        <TouchableOpacity 
          style={[styles.submitButton, isLoading && styles.submitButtonLoading]} 
          onPress={handleVerifyCode} 
          activeOpacity={0.8}
          disabled={isLoading || code.length !== 6}
          testID="verify-code-button"
        >
          {isLoading ? (
            <View style={styles.loadingContent}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.submitButtonText}>Verifying...</Text>
            </View>
          ) : (
            <Text style={styles.submitButtonText}>Verify Code</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.resendButton} 
          onPress={handleSendResetLink}
          activeOpacity={0.7}
          disabled={isLoading}
        >
          <Text style={styles.resendText}>Resend Code</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.backToLoginButton} 
          onPress={() => setStep('email')}
          activeOpacity={0.7}
          disabled={isLoading}
        >
          <ArrowLeft size={16} color="#6B4EFF" />
          <Text style={styles.backToLoginText}>Change Email</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderPasswordStep = () => (
    <>
      <View style={styles.iconContainer}>
        <View style={[styles.iconCircle, { backgroundColor: '#10B981' }]}>
          <Lock size={28} color="#fff" />
        </View>
      </View>

      <Text style={styles.title}>Create New Password</Text>
      <Text style={styles.subtitle}>
        Your identity has been verified. Please create a new secure password.
      </Text>

      <View style={styles.formCard}>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>New Password</Text>
          <View style={[styles.inputWrapper, touched.password && error && error.includes('password') ? styles.inputError : {}]}>
            <Lock size={18} color="#999" style={styles.inputIcon} />
            <TextInput
              style={styles.textInput}
              placeholder="Create a strong password"
              placeholderTextColor="#999"
              value={newPasswordValue}
              onChangeText={(text) => { setNewPasswordValue(text); setError(''); }}
              onBlur={() => setTouched(prev => ({ ...prev, password: true }))}
              secureTextEntry={!showPassword}
              editable={!isLoading}
              testID="new-password-input"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
              {showPassword ? <EyeOff size={18} color="#999" /> : <Eye size={18} color="#999" />}
            </TouchableOpacity>
          </View>
          
          {newPasswordValue.length > 0 && (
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

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Confirm Password</Text>
          <View style={[styles.inputWrapper, touched.confirmPassword && confirmPassword && confirmPassword !== newPasswordValue ? styles.inputError : {}]}>
            <Lock size={18} color="#999" style={styles.inputIcon} />
            <TextInput
              style={styles.textInput}
              placeholder="Confirm your password"
              placeholderTextColor="#999"
              value={confirmPassword}
              onChangeText={(text) => { setConfirmPassword(text); setError(''); }}
              onBlur={() => setTouched(prev => ({ ...prev, confirmPassword: true }))}
              secureTextEntry={!showConfirmPassword}
              editable={!isLoading}
              testID="confirm-password-input"
            />
            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeButton}>
              {showConfirmPassword ? <EyeOff size={18} color="#999" /> : <Eye size={18} color="#999" />}
            </TouchableOpacity>
          </View>
          {touched.confirmPassword && confirmPassword && confirmPassword !== newPasswordValue && (
            <Text style={styles.fieldErrorText}>Passwords do not match</Text>
          )}
          {touched.confirmPassword && confirmPassword && confirmPassword === newPasswordValue && newPasswordValue.length >= 8 && (
            <View style={styles.matchRow}>
              <CheckCircle size={14} color="#10B981" />
              <Text style={styles.matchText}>Passwords match</Text>
            </View>
          )}
        </View>

        <TouchableOpacity 
          style={[styles.submitButton, isLoading && styles.submitButtonLoading]} 
          onPress={handleSetNewPassword} 
          activeOpacity={0.8}
          disabled={isLoading || !newPasswordValue || !confirmPassword || newPasswordValue !== confirmPassword}
          testID="set-password-button"
        >
          {isLoading ? (
            <View style={styles.loadingContent}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.submitButtonText}>Updating...</Text>
            </View>
          ) : (
            <Text style={styles.submitButtonText}>Reset Password</Text>
          )}
        </TouchableOpacity>
      </View>
    </>
  );

  const renderSuccessStep = () => (
    <>
      <View style={styles.iconContainer}>
        <View style={styles.successIcon}>
          <Check size={32} color="#fff" />
        </View>
      </View>

      <Text style={styles.title}>Password Reset Complete!</Text>
      <Text style={styles.subtitle}>
        Your password has been successfully reset. You can now sign in with your new password.
      </Text>

      <View style={styles.formCard}>
        <TouchableOpacity 
          style={styles.submitButton} 
          onPress={handleGoToDiscover}
          activeOpacity={0.8}
          testID="go-to-app-button"
        >
          <Text style={styles.submitButtonText}>Continue to App</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.backToLoginButton} 
          onPress={handleGoToLogin}
          activeOpacity={0.7}
        >
          <ArrowLeft size={16} color="#6B4EFF" />
          <Text style={styles.backToLoginText}>Back to Login</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#F8F6FF', '#FFFFFF', '#F0EBFF'] as const}
        style={StyleSheet.absoluteFill}
      />
      
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView 
            showsVerticalScrollIndicator={false} 
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.header}>
              <TouchableOpacity 
                style={styles.backButton} 
                onPress={() => step === 'email' ? router.back() : setStep('email')}
              >
                <ArrowLeft size={20} color="#333" />
              </TouchableOpacity>
              
              <View style={styles.logoRow}>
                <View style={styles.logoIcon}>
                  <Compass size={18} color="#fff" />
                </View>
                <Text style={styles.logoText}>TripFind</Text>
              </View>
            </View>

            {step !== 'email' && step !== 'success' && (
              <View style={styles.progressContainer}>
                <View style={styles.progressSteps}>
                  <View style={[styles.progressStep, styles.progressStepCompleted]}>
                    <Check size={12} color="#fff" />
                  </View>
                  <View style={[styles.progressLine, step !== 'email' && styles.progressLineActive]} />
                  <View style={[styles.progressStep, step === 'password' && styles.progressStepCompleted]}>
                    {step === 'password' ? <Check size={12} color="#fff" /> : <Text style={styles.progressStepText}>2</Text>}
                  </View>
                  <View style={[styles.progressLine, step === 'password' && styles.progressLineActive]} />
                  <View style={styles.progressStep}>
                    <Text style={styles.progressStepText}>3</Text>
                  </View>
                </View>
                <Text style={styles.progressLabel}>
                  {step === 'code' ? 'Verify Email' : 'Create Password'}
                </Text>
              </View>
            )}

            <View style={styles.content}>
              {error ? (
                <Animated.View 
                  style={[styles.errorContainer, { transform: [{ translateX: shakeAnimation }] }]}
                >
                  <AlertCircle size={18} color="#DC2626" />
                  <Text style={styles.errorText}>{error}</Text>
                </Animated.View>
              ) : null}

              {step === 'email' && renderEmailStep()}
              {step === 'code' && renderCodeStep()}
              {step === 'password' && renderPasswordStep()}
              {step === 'success' && renderSuccessStep()}

              <View style={styles.helpCard}>
                <View style={styles.helpIconContainer}>
                  <AlertCircle size={20} color="#6B4EFF" />
                </View>
                <View style={styles.helpContent}>
                  <Text style={styles.helpTitle}>Need help?</Text>
                  <Text style={styles.helpText}>
                    If you're having trouble, check your spam folder or contact our support team.
                  </Text>
                </View>
              </View>

              <View style={styles.securityNote}>
                <Check size={14} color="#10B981" />
                <Text style={styles.securityText}>Your data is secure and encrypted</Text>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F6FF',
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#6B4EFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1A1A1A',
  },
  progressContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  progressSteps: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressStep: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E0D9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressStepCompleted: {
    backgroundColor: '#6B4EFF',
  },
  progressStepText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6B4EFF',
  },
  progressLine: {
    width: 40,
    height: 2,
    backgroundColor: '#E0D9FF',
  },
  progressLineActive: {
    backgroundColor: '#6B4EFF',
  },
  progressLabel: {
    fontSize: 13,
    color: '#666',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 24,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#6B4EFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: '700' as const,
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
    paddingHorizontal: 20,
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
    width: '100%',
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: '#DC2626',
    fontWeight: '500' as const,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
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
  codeInputWrapper: {
    justifyContent: 'center',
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
  codeInput: {
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '600' as const,
    letterSpacing: 8,
  },
  codeHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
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
  fieldErrorText: {
    fontSize: 12,
    color: '#DC2626',
    marginTop: 6,
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  matchText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '500' as const,
  },
  submitButton: {
    backgroundColor: '#6B4EFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  submitButtonLoading: {
    backgroundColor: '#8B5CF6',
  },
  loadingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  resendButton: {
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 12,
  },
  resendText: {
    fontSize: 14,
    color: '#6B4EFF',
    fontWeight: '600' as const,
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
  backToLoginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    gap: 8,
    marginBottom: 16,
  },
  backToLoginText: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: '#6B4EFF',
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
  helpCard: {
    backgroundColor: '#F0EBFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    width: '100%',
    marginBottom: 20,
  },
  helpIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpContent: {
    flex: 1,
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B4EFF',
    marginBottom: 4,
  },
  helpText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  securityText: {
    fontSize: 13,
    color: '#10B981',
    fontWeight: '500' as const,
  },
});
