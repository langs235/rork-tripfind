import { useEffect, useState, useRef } from 'react';
import { StyleSheet, Text, View, Animated, Easing, Platform } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, Sparkles, MapPin, DollarSign, Calendar, Route } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GENERATION_STEPS = [
  { id: 'style', label: 'Matching your travel style', icon: Sparkles, delay: 0 },
  { id: 'budget', label: 'Fitting your budget', icon: DollarSign, delay: 800 },
  { id: 'route', label: 'Optimizing route & day plan', icon: Route, delay: 1600 },
  { id: 'activities', label: 'Finding best activities', icon: MapPin, delay: 2400 },
  { id: 'timing', label: 'Scheduling your itinerary', icon: Calendar, delay: 3200 },
];

export default function GenerateTripScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    destinationId?: string;
    destinationName?: string;
    country?: string;
    fromReel?: string;
    reelId?: string;
  }>();

  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnims = useRef(GENERATION_STEPS.map(() => new Animated.Value(0))).current;
  const checkAnims = useRef(GENERATION_STEPS.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    console.log('[GenerateTrip] Starting generation for:', params.destinationName);

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    GENERATION_STEPS.forEach((step, index) => {
      setTimeout(() => {
        Animated.timing(fadeAnims[index], {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }).start();

        setCurrentStep(index);

        setTimeout(() => {
          if (Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
          
          Animated.spring(checkAnims[index], {
            toValue: 1,
            friction: 4,
            tension: 100,
            useNativeDriver: true,
          }).start();

          setCompletedSteps(prev => [...prev, step.id]);

          Animated.timing(progressAnim, {
            toValue: (index + 1) / GENERATION_STEPS.length,
            duration: 300,
            useNativeDriver: false,
          }).start();
        }, 500);
      }, step.delay);
    });

    const totalTime = GENERATION_STEPS[GENERATION_STEPS.length - 1].delay + 1200;
    const navigateTimer = setTimeout(() => {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      
      router.replace({
        pathname: '/(tabs)/(trips)',
        params: {
          newTrip: 'true',
          destinationName: params.destinationName,
          destinationId: params.destinationId,
        }
      });
    }, totalTime);

    return () => clearTimeout(navigateTimer);
  }, []);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <LinearGradient
        colors={['#1A1A2E', '#16213E', '#0F3460']}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.content, { paddingTop: insets.top + 60 }]}>
        <Animated.View style={[styles.iconContainer, { transform: [{ scale: pulseAnim }] }]}>
          <LinearGradient
            colors={['#6B4EFF', '#9D4EDD']}
            style={styles.iconGradient}
          >
            <Sparkles size={40} color="#fff" />
          </LinearGradient>
        </Animated.View>

        <Text style={styles.title}>Creating Your Trip</Text>
        <Text style={styles.destination}>{params.destinationName || 'Your Destination'}</Text>
        
        {params.fromReel === 'true' && (
          <View style={styles.fromReelBadge}>
            <Text style={styles.fromReelText}>Generated from Reel</Text>
          </View>
        )}

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>
        </View>

        <View style={styles.stepsContainer}>
          {GENERATION_STEPS.map((step, index) => {
            const IconComponent = step.icon;
            const isCompleted = completedSteps.includes(step.id);
            const isCurrent = currentStep === index && !isCompleted;

            return (
              <Animated.View 
                key={step.id}
                style={[
                  styles.stepRow,
                  { opacity: fadeAnims[index] }
                ]}
              >
                <Animated.View 
                  style={[
                    styles.stepIcon,
                    isCompleted && styles.stepIconCompleted,
                    isCurrent && styles.stepIconCurrent,
                    {
                      transform: [{
                        scale: checkAnims[index].interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 1.1],
                        })
                      }]
                    }
                  ]}
                >
                  {isCompleted ? (
                    <Check size={16} color="#fff" strokeWidth={3} />
                  ) : (
                    <IconComponent size={16} color={isCurrent ? '#6B4EFF' : 'rgba(255,255,255,0.5)'} />
                  )}
                </Animated.View>
                <Text style={[
                  styles.stepLabel,
                  isCompleted && styles.stepLabelCompleted,
                  isCurrent && styles.stepLabelCurrent,
                ]}>
                  {step.label}
                </Text>
                {isCompleted && (
                  <Animated.View 
                    style={[
                      styles.checkMark,
                      {
                        opacity: checkAnims[index],
                        transform: [{
                          scale: checkAnims[index]
                        }]
                      }
                    ]}
                  >
                    <Text style={styles.checkEmoji}>✓</Text>
                  </Animated.View>
                )}
              </Animated.View>
            );
          })}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Our AI is personalizing your perfect itinerary...
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  iconContainer: {
    marginBottom: 32,
  },
  iconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  destination: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 16,
    textAlign: 'center',
  },
  fromReelBadge: {
    backgroundColor: 'rgba(107, 78, 255, 0.3)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 24,
  },
  fromReelText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#A78BFA',
  },
  progressContainer: {
    width: '100%',
    marginBottom: 40,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6B4EFF',
    borderRadius: 3,
  },
  stepsContainer: {
    width: '100%',
    gap: 20,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  stepIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIconCompleted: {
    backgroundColor: '#10B981',
  },
  stepIconCurrent: {
    backgroundColor: 'rgba(107, 78, 255, 0.3)',
    borderWidth: 2,
    borderColor: '#6B4EFF',
  },
  stepLabel: {
    flex: 1,
    fontSize: 15,
    color: 'rgba(255,255,255,0.5)',
  },
  stepLabelCompleted: {
    color: '#fff',
  },
  stepLabelCurrent: {
    color: '#fff',
    fontWeight: '600' as const,
  },
  checkMark: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkEmoji: {
    fontSize: 16,
    color: '#10B981',
  },
  footer: {
    position: 'absolute',
    bottom: 60,
    left: 32,
    right: 32,
  },
  footerText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    lineHeight: 20,
  },
});
