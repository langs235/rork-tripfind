import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, ScrollView, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Compass, User, Mail, Lock, Eye, EyeOff, Check, ArrowLeft, Sparkles, Users, MapPin } from 'lucide-react-native';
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

  const handleRegister = async () => {
    console.log('Register attempt with:', { fullName, email });
    await login();
    router.replace('/(onboarding)/travel-style');
  };

  const handleSocialRegister = async (provider: string) => {
    console.log(`Social register with ${provider}`);
    await login();
    router.replace('/(onboarding)/travel-style');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#7C3AED', '#6B4EFF', '#8B5CF6']}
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
            <TouchableOpacity style={styles.mobileBackButton} onPress={() => router.back()}>
              <ArrowLeft size={20} color="#333" />
            </TouchableOpacity>

            <Text style={styles.formTitle}>Create Account</Text>
            <Text style={styles.formSubtitle}>Fill in your details to get started</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <View style={styles.inputWrapper}>
                <User size={18} color="#999" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your full name"
                  placeholderTextColor="#999"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <View style={styles.inputWrapper}>
                <Mail size={18} color="#999" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your email"
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <View style={styles.inputWrapper}>
                <Lock size={18} color="#999" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Create a strong password"
                  placeholderTextColor="#999"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                  {showPassword ? <EyeOff size={18} color="#999" /> : <Eye size={18} color="#999" />}
                </TouchableOpacity>
              </View>
              <Text style={styles.passwordHint}>Must be at least 8 characters with letters and numbers.</Text>
            </View>

            <TouchableOpacity 
              style={styles.checkboxRow} 
              onPress={() => setAgreeTerms(!agreeTerms)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, agreeTerms && styles.checkboxChecked]}>
                {agreeTerms && <Check size={12} color="#fff" />}
              </View>
              <Text style={styles.termsText}>
                I agree to the <Text style={styles.termsLink}>Terms of Service</Text> and <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.registerButton} onPress={handleRegister} activeOpacity={0.8}>
              <Text style={styles.registerButtonText}>Create Account</Text>
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>Or continue with</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.socialButtonsRow}>
              <TouchableOpacity 
                style={styles.socialButton} 
                onPress={() => handleSocialRegister('Google')}
                activeOpacity={0.7}
              >
                <Image source={{ uri: 'https://www.google.com/favicon.ico' }} style={styles.socialIcon} />
                <Text style={styles.socialButtonText}>Google</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.socialButton} 
                onPress={() => handleSocialRegister('Apple')}
                activeOpacity={0.7}
              >
                <View style={[styles.socialIconPlaceholder, { backgroundColor: '#000' }]}>
                  <Text style={styles.socialIconText}>🍎</Text>
                </View>
                <Text style={styles.socialButtonText}>Apple</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                <Text style={styles.loginLink}>Log In</Text>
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
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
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
    fontWeight: '700',
    color: '#fff',
  },
  leftTextContent: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '700',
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
    fontWeight: '600',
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
    fontWeight: '500',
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
    paddingTop: 20,
  },
  formTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 15,
    color: '#666',
    marginBottom: 28,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: '#FAFAFA',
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
    padding: 4,
  },
  passwordHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 6,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 24,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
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
    fontWeight: '500',
  },
  registerButton: {
    backgroundColor: '#6B4EFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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
    fontWeight: '700',
  },
  socialButtonText: {
    fontSize: 15,
    fontWeight: '500',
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
    fontWeight: '600',
  },
});
