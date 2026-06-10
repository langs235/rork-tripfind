import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useState, useRef, useCallback } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { PendingMediaProvider } from "@/contexts/PendingMediaContext";
import { UserPreferencesProvider } from "@/contexts/UserPreferencesContext";
import { AppSettingsProvider } from "@/contexts/AppSettingsContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { SubscriptionProvider } from "@/contexts/SubscriptionContext";
import { TripCollaborationProvider } from "@/contexts/TripCollaborationContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import OfflineBanner from "@/components/OfflineBanner";
import ShareToast from "@/components/ShareToast";
import { View, StyleSheet, Animated } from "react-native";
import * as Linking from "expo-linking";
import { Compass } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { isShareableUrl, processSharedUrl } from "@/lib/shareHandler";
import { configurePurchases, logInPurchases } from "@/lib/revenuecat";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});


function AnimatedSplash({ onFinish }: { onFinish: () => void }) {
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.8)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const containerOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(ringScale, {
          toValue: 1.5,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(ringOpacity, {
            toValue: 0.6,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(ringOpacity, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
      ]),
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(logoScale, {
          toValue: 1.2,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(containerOpacity, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      onFinish();
    });
  }, []);

  return (
    <Animated.View style={[splashStyles.container, { opacity: containerOpacity }]}>
      <LinearGradient
        colors={['#6B4EFF', '#8B5CF6', '#A78BFA']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <View style={splashStyles.centerContent}>
        <Animated.View
          style={[
            splashStyles.ring,
            {
              transform: [{ scale: ringScale }],
              opacity: ringOpacity,
            },
          ]}
        />
        <Animated.View
          style={[
            splashStyles.logoContainer,
            {
              transform: [{ scale: logoScale }],
              opacity: logoOpacity,
            },
          ]}
        >
          <View style={splashStyles.logoInner}>
            <Compass size={48} color="#6B4EFF" strokeWidth={2.5} />
          </View>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const splashStyles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  ring: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 28,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  logoInner: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

type ToastState = { message: string; key: number } | null;

function ShareHandler() {
  const { isLoggedIn, user } = useAuth();
  const [toast, setToast] = useState<ToastState>(null);
  const processingRef = useRef<Set<string>>(new Set());

  const handleUrl = useCallback(
    async (rawUrl: string) => {
      if (!isLoggedIn || !user) return;
      if (!isShareableUrl(rawUrl)) return;
      if (processingRef.current.has(rawUrl)) return;

      processingRef.current.add(rawUrl);
      setToast({ message: 'Saving to TripFind...', key: Date.now() });

      try {
        await processSharedUrl(rawUrl, user.id);
        setToast({ message: 'Saved! Detecting location...', key: Date.now() });
      } catch {
        setToast({ message: 'Could not save link. Please try again.', key: Date.now() });
      } finally {
        // Keep in set briefly so rapid re-fires are ignored
        setTimeout(() => processingRef.current.delete(rawUrl), 5000);
      }
    },
    [isLoggedIn, user],
  );

  useEffect(() => {
    // Handle URL that launched the app cold
    Linking.getInitialURL().then(url => {
      if (url) handleUrl(url);
    });

    // Handle URLs while app is foregrounded
    const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url));
    return () => sub.remove();
  }, [handleUrl]);

  return (
    <ShareToast
      message={toast?.message ?? ''}
      visible={toast !== null}
      onHide={() => setToast(null)}
    />
  );
}

function RootLayoutNav() {
  const { isLoggedIn, isLoading, hasCompletedOnboarding, user } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  // RevenueCat: configure once at startup, identify user when session is available
  useEffect(() => {
    const ok = configurePurchases();
    if (ok && user?.id) {
      void logInPurchases(user.id);
    }
  }, [user?.id]);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(auth)";
    const inOnboardingGroup = segments[0] === "(onboarding)";
    const inTabsGroup = segments[0] === "(tabs)";

    if (!isLoggedIn && !inAuthGroup && !inTabsGroup) {
      // Unauthenticated users land on Find (deferred auth)
      router.replace("/(tabs)/find");
    } else if (isLoggedIn && !hasCompletedOnboarding && !inOnboardingGroup) {
      router.replace("/(onboarding)/travel-style");
    } else if (isLoggedIn && hasCompletedOnboarding && (inAuthGroup || inOnboardingGroup)) {
      // After login/onboarding, go to Find feed
      router.replace("/(tabs)/find");
    }
  }, [isLoggedIn, isLoading, hasCompletedOnboarding, segments]);

  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="consent-privacy" options={{ headerShown: false }} />
      <Stack.Screen name="subscription" options={{ presentation: "modal", title: "Subscription" }} />
      <Stack.Screen name="plan-comparison" options={{ presentation: "modal", title: "Plans", headerShown: false }} />
      <Stack.Screen name="upgrade-confirmation" options={{ presentation: "modal", headerShown: false }} />
      <Stack.Screen name="creator-tools" options={{ presentation: "modal", title: "Creator Tools" }} />
      <Stack.Screen name="agency-onboarding" options={{ presentation: "modal", title: "Agency Onboarding" }} />
      <Stack.Screen name="shared-trip" options={{ headerShown: false, presentation: "modal" }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const [errorKey, setErrorKey] = useState(0);

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  const handleSplashFinish = () => {
    setShowSplash(false);
  };

  const handleErrorReset = useCallback(() => {
    setErrorKey(prev => prev + 1);
    console.log('[RootLayout] Error boundary reset');
  }, []);

  const handleError = useCallback((error: Error) => {
    console.error('[RootLayout] Uncaught error:', error.message);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ErrorBoundary
          key={errorKey}
          onError={handleError}
          onReset={handleErrorReset}
        >
          <AuthProvider>
            <PendingMediaProvider>
            <SubscriptionProvider>
              <UserPreferencesProvider>
                <AppSettingsProvider>
                  <ThemeProvider>
                  <TripCollaborationProvider>
                    <RootLayoutNav />
                    {showSplash && <AnimatedSplash onFinish={handleSplashFinish} />}
                    <OfflineBanner />
                    <ShareHandler />
                  </TripCollaborationProvider>
                  </ThemeProvider>
                </AppSettingsProvider>
              </UserPreferencesProvider>
            </SubscriptionProvider>
            </PendingMediaProvider>
          </AuthProvider>
        </ErrorBoundary>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
