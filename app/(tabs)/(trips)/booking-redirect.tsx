import { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated, Platform, Linking } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ExternalLink, Shield, ArrowLeft, Check, X, HelpCircle, MessageCircle } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

export default function BookingRedirectScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ tripId?: string; providerId?: string; itemId?: string }>();
  
  const [stage, setStage] = useState<'confirm' | 'redirecting' | 'returned'>('confirm');
  const [hasBooked, setHasBooked] = useState<boolean | null>(null);
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (stage === 'redirecting') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: false,
      }).start();

      const timer = setTimeout(() => {
        setStage('returned');
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [stage]);

  const handleContinueToProvider = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setStage('redirecting');
  };

  const handleBookingConfirmation = (booked: boolean) => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(
        booked ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning
      );
    }
    setHasBooked(booked);
    
    setTimeout(() => {
      router.replace({
        pathname: '/(tabs)/(trips)',
        params: booked ? { bookingConfirmed: 'true', tripId: params.tripId } : {}
      });
    }, 1500);
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  if (stage === 'confirm') {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <LinearGradient
          colors={['#1A1A2E', '#16213E']}
          style={StyleSheet.absoluteFill}
        />

        <View style={[styles.content, { paddingTop: insets.top + 20 }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={20} color="#fff" />
          </TouchableOpacity>

          <View style={styles.mainContent}>
            <View style={styles.iconContainer}>
              <LinearGradient
                colors={['#6B4EFF', '#8B5CF6']}
                style={styles.iconGradient}
              >
                <ExternalLink size={32} color="#fff" />
              </LinearGradient>
            </View>

            <Text style={styles.title}>You're being redirected</Text>
            <Text style={styles.providerName}>to {params.providerId || 'Booking.com'}</Text>

            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Shield size={18} color="#10B981" />
                <Text style={styles.infoText}>
                  You'll complete your booking on {params.providerId || 'the partner'}'s secure website
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>💰</Text>
                <Text style={styles.infoText}>
                  TripFind may earn a commission at no extra cost to you
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>📱</Text>
                <Text style={styles.infoText}>
                  Return here after booking to keep your itinerary organized
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleContinueToProvider}
            >
              <Text style={styles.continueButtonText}>Continue to {params.providerId || 'Provider'}</Text>
              <ExternalLink size={18} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
              <Text style={styles.cancelButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
            <TouchableOpacity style={styles.helpButton}>
              <HelpCircle size={16} color="rgba(255,255,255,0.6)" />
              <Text style={styles.helpText}>Need help?</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  if (stage === 'redirecting') {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <LinearGradient
          colors={['#1A1A2E', '#16213E']}
          style={StyleSheet.absoluteFill}
        />

        <View style={[styles.content, { paddingTop: insets.top + 60 }]}>
          <View style={styles.redirectingContent}>
            <Animated.View style={[styles.iconContainer, { transform: [{ scale: pulseAnim }] }]}>
              <LinearGradient
                colors={['#6B4EFF', '#8B5CF6']}
                style={styles.iconGradient}
              >
                <ExternalLink size={32} color="#fff" />
              </LinearGradient>
            </Animated.View>

            <Text style={styles.redirectingTitle}>Opening {params.providerId || 'Partner'}...</Text>
            <Text style={styles.redirectingSubtitle}>
              Complete your booking on their secure website
            </Text>

            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
              </View>
            </View>

            <Text style={styles.redirectingHint}>
              You'll be asked to confirm your booking when you return
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (stage === 'returned') {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <LinearGradient
          colors={['#1A1A2E', '#16213E']}
          style={StyleSheet.absoluteFill}
        />

        <View style={[styles.content, { paddingTop: insets.top + 60 }]}>
          {hasBooked === null ? (
            <View style={styles.returnedContent}>
              <View style={styles.iconContainer}>
                <LinearGradient
                  colors={['#6B4EFF', '#8B5CF6']}
                  style={styles.iconGradient}
                >
                  <MessageCircle size={32} color="#fff" />
                </LinearGradient>
              </View>

              <Text style={styles.returnedTitle}>Welcome back!</Text>
              <Text style={styles.returnedQuestion}>Did you complete your booking?</Text>

              <View style={styles.confirmButtons}>
                <TouchableOpacity
                  style={styles.yesButton}
                  onPress={() => handleBookingConfirmation(true)}
                >
                  <Check size={20} color="#fff" />
                  <Text style={styles.yesButtonText}>Yes, I booked it!</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.noButton}
                  onPress={() => handleBookingConfirmation(false)}
                >
                  <X size={20} color="#6B7280" />
                  <Text style={styles.noButtonText}>Not yet</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.confirmHint}>
                This helps us keep your trip organized
              </Text>
            </View>
          ) : (
            <View style={styles.confirmationContent}>
              <View style={[
                styles.confirmationIcon,
                { backgroundColor: hasBooked ? '#10B981' : '#F59E0B' }
              ]}>
                {hasBooked ? (
                  <Check size={40} color="#fff" />
                ) : (
                  <MessageCircle size={40} color="#fff" />
                )}
              </View>

              <Text style={styles.confirmationTitle}>
                {hasBooked ? 'Booking Saved!' : 'No problem!'}
              </Text>
              <Text style={styles.confirmationSubtitle}>
                {hasBooked 
                  ? "We've added this to your trip itinerary"
                  : "Your trip is saved - book whenever you're ready"
                }
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 60,
  },
  iconContainer: {
    marginBottom: 24,
  },
  iconGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  providerName: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 32,
  },
  infoCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    gap: 16,
    marginBottom: 32,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoIcon: {
    fontSize: 18,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 20,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6B4EFF',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 14,
    gap: 10,
    width: '100%',
    marginBottom: 12,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
  },
  cancelButton: {
    paddingVertical: 12,
  },
  cancelButtonText: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.6)',
  },
  footer: {
    alignItems: 'center',
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  helpText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
  },
  redirectingContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  redirectingTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#fff',
    marginBottom: 8,
  },
  redirectingSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 40,
    textAlign: 'center',
  },
  progressContainer: {
    width: '80%',
    marginBottom: 24,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6B4EFF',
    borderRadius: 2,
  },
  redirectingHint: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
  },
  returnedContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  returnedTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#fff',
    marginBottom: 8,
  },
  returnedQuestion: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 32,
  },
  confirmButtons: {
    width: '100%',
    gap: 12,
    marginBottom: 24,
  },
  yesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
  },
  yesButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
  },
  noButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
  },
  noButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: 'rgba(255,255,255,0.8)',
  },
  confirmHint: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
  },
  confirmationContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmationIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  confirmationTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#fff',
    marginBottom: 8,
  },
  confirmationSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    lineHeight: 22,
  },
});
