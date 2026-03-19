import { StyleSheet, Text, View, TouchableOpacity, Animated, Dimensions, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Check, Zap, Crown, Sparkles, ArrowRight, X, AlertCircle, Star } from "lucide-react-native";
import { useEffect, useRef, useState, useCallback } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useSubscription, PlanType } from "@/contexts/SubscriptionContext";

const { width } = Dimensions.get("window");

interface PlanDetails {
  name: string;
  price: string;
  period: string;
  icon: typeof Sparkles;
  colors: [string, string];
  features: string[];
}

const PLAN_DETAILS: Record<string, PlanDetails> = {
  starter: {
    name: "Starter",
    price: "$1.99",
    period: "/month",
    icon: Zap,
    colors: ["#10B981", "#059669"],
    features: [
      "8 trip generations per month",
      "Ad-free experience",
      "Basic destination search",
      "Community access",
    ],
  },
  plus: {
    name: "Plus",
    price: "$4.99",
    period: "/month",
    icon: Star,
    colors: ["#6B4EFF", "#8B5CF6"],
    features: [
      "23 trip generations per month",
      "Advanced filters & hidden gems",
      "Exclusive travel deals",
      "Ad-free experience",
    ],
  },
  premium: {
    name: "Premium",
    price: "$7.99",
    period: "/month",
    icon: Crown,
    colors: ["#F59E0B", "#D97706"],
    features: [
      "53 trip generations per month",
      "Full preference list unlocked",
      "Advanced travel insights",
      "Priority customer support",
    ],
  },
  ultimate: {
    name: "Ultimate",
    price: "$9.99",
    period: "/month",
    icon: Crown,
    colors: ["#EF4444", "#DC2626"],
    features: [
      "103 trip generations per month",
      "Full preference list unlocked",
      "In-app payment / checkout flow",
      "Group trip planning",
      "Dedicated support & API access",
    ],
  },
};

export default function UpgradeConfirmationScreen() {
  const router = useRouter();
  const { plan } = useLocalSearchParams<{ plan: string }>();
  const { upgradePlan } = useSubscription();
  const [isProcessing, setIsProcessing] = useState(true);
  const [upgradeSuccess, setUpgradeSuccess] = useState(false);
  const hasProcessed = useRef(false);
  
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const checkScale = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const planDetails = PLAN_DETAILS[plan || "plus"];
  const IconComponent = planDetails?.icon || Zap;

  const startSuccessAnimation = useCallback(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.spring(checkScale, {
          toValue: 1,
          friction: 6,
          tension: 50,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [scaleAnim, checkScale, fadeAnim, slideAnim]);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processUpgrade = async () => {
      console.log('[UpgradeConfirmation] Processing upgrade to:', plan);
      setIsProcessing(true);
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const success = await upgradePlan((plan || 'plus') as PlanType);
      setUpgradeSuccess(success);
      setIsProcessing(false);
      
      if (success) {
        console.log('[UpgradeConfirmation] Upgrade successful, starting animations');
        startSuccessAnimation();
      }
    };
    
    void processUpgrade();
  }, [plan, upgradePlan, startSuccessAnimation]);

  const handleClose = () => {
    router.dismissAll();
    router.replace("/(tabs)/profile/settings");
  };

  const handleExplore = () => {
    router.dismissAll();
    router.replace("/(tabs)/create");
  };

  const handleRetry = () => {
    hasProcessed.current = false;
    setIsProcessing(true);
    setUpgradeSuccess(false);
  };

  if (!planDetails) {
    return null;
  }

  if (isProcessing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.processingContainer}>
          <LinearGradient
            colors={planDetails.colors}
            style={styles.processingIconContainer}
          >
            <IconComponent size={40} color="#fff" />
          </LinearGradient>
          <ActivityIndicator size="large" color={planDetails.colors[0]} style={styles.processingSpinner} />
          <Text style={styles.processingTitle}>Processing Upgrade</Text>
          <Text style={styles.processingSubtitle}>
            Please wait while we activate your {planDetails.name} plan...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!upgradeSuccess) {
    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
          <X size={24} color="#666" />
        </TouchableOpacity>
        <View style={styles.errorContainer}>
          <View style={styles.errorIconContainer}>
            <AlertCircle size={40} color="#EF4444" />
          </View>
          <Text style={styles.errorTitle}>Upgrade Failed</Text>
          <Text style={styles.errorSubtitle}>
            We couldn't process your upgrade. Please try again.
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelLink} onPress={handleClose}>
            <Text style={styles.cancelLinkText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
        <X size={24} color="#666" />
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={styles.successSection}>
          <Animated.View 
            style={[
              styles.iconOuterRing,
              { transform: [{ scale: scaleAnim }] },
            ]}
          >
            <LinearGradient
              colors={[`${planDetails.colors[0]}20`, `${planDetails.colors[1]}10`]}
              style={styles.iconOuterRingGradient}
            />
          </Animated.View>
          
          <Animated.View 
            style={[
              styles.iconContainer,
              { transform: [{ scale: scaleAnim }] },
            ]}
          >
            <LinearGradient
              colors={planDetails.colors}
              style={styles.iconGradient}
            >
              <IconComponent size={40} color="#fff" />
            </LinearGradient>
          </Animated.View>

          <Animated.View 
            style={[
              styles.checkBadge,
              { transform: [{ scale: checkScale }] },
            ]}
          >
            <Check size={16} color="#fff" strokeWidth={3} />
          </Animated.View>
        </View>

        <Animated.View 
          style={[
            styles.textSection,
            { 
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={styles.congratsText}>Welcome to {planDetails.name}!</Text>
          <Text style={styles.subtitle}>
            Your upgrade is complete. Enjoy all the premium features!
          </Text>

          <View style={styles.planSummary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Plan</Text>
              <Text style={styles.summaryValue}>{planDetails.name}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Billing</Text>
              <View style={styles.priceContainer}>
                <Text style={[styles.summaryValue, { color: planDetails.colors[0] }]}>
                  {planDetails.price}
                </Text>
                <Text style={styles.summaryPeriod}>{planDetails.period}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Status</Text>
              <View style={styles.activeBadge}>
                <View style={styles.activeDot} />
                <Text style={styles.activeText}>Active</Text>
              </View>
            </View>
          </View>

          <View style={styles.featuresSection}>
            <Text style={styles.featuresTitle}>What's included</Text>
            {planDetails.features.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <View style={[styles.featureCheck, { backgroundColor: `${planDetails.colors[0]}15` }]}>
                  <Check size={12} color={planDetails.colors[0]} />
                </View>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </View>

      <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
        <TouchableOpacity
          style={styles.exploreButton}
          onPress={handleExplore}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={planDetails.colors}
            style={styles.exploreButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.exploreButtonText}>Start Creating</Text>
            <ArrowRight size={20} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingsLink} onPress={handleClose}>
          <Text style={styles.settingsLinkText}>Manage subscription in Settings</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  closeButton: {
    position: "absolute",
    top: 60,
    right: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  processingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  processingIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  processingSpinner: {
    marginBottom: 24,
  },
  processingTitle: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginBottom: 8,
    textAlign: "center" as const,
  },
  processingSubtitle: {
    fontSize: 15,
    color: "#666",
    textAlign: "center" as const,
    lineHeight: 22,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  errorIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginBottom: 8,
    textAlign: "center" as const,
  },
  errorSubtitle: {
    fontSize: 15,
    color: "#666",
    textAlign: "center" as const,
    lineHeight: 22,
    marginBottom: 32,
  },
  retryButton: {
    backgroundColor: "#6B4EFF",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 48,
    marginBottom: 16,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#fff",
  },
  cancelLink: {
    paddingVertical: 8,
  },
  cancelLinkText: {
    fontSize: 14,
    color: "#888",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  successSection: {
    alignItems: "center",
    justifyContent: "center",
    height: 140,
    marginBottom: 24,
  },
  iconOuterRing: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    overflow: "hidden",
  },
  iconOuterRingGradient: {
    flex: 1,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 28,
    overflow: "hidden",
    shadowColor: "#6B4EFF",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  iconGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBadge: {
    position: "absolute",
    bottom: 20,
    right: width / 2 - 70,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#10B981",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#F8F9FA",
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  textSection: {
    flex: 1,
  },
  congratsText: {
    fontSize: 26,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    textAlign: "center" as const,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: "#666",
    textAlign: "center" as const,
    marginBottom: 28,
    lineHeight: 22,
  },
  planSummary: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#888",
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#1A1A1A",
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  summaryPeriod: {
    fontSize: 13,
    color: "#888",
    marginLeft: 2,
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 12,
  },
  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981",
  },
  activeText: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#10B981",
  },
  featuresSection: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  featuresTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#1A1A1A",
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  featureCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    fontSize: 14,
    color: "#374151",
    flex: 1,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  exploreButton: {
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 16,
  },
  exploreButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  exploreButtonText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#fff",
  },
  settingsLink: {
    alignItems: "center",
    paddingVertical: 8,
  },
  settingsLinkText: {
    fontSize: 13,
    color: "#888",
  },
});
