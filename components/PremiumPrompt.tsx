import React from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  Animated,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { X, Crown, Zap, Sparkles, Check } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRef, useEffect } from "react";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface PremiumPromptProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  benefits?: string[];
  context?: "ai" | "budget" | "filters" | "general";
}

const CONTEXT_CONFIG = {
  ai: {
    title: "Unlock Unlimited AI",
    subtitle: "Get unlimited AI-powered trip planning and personalized recommendations",
    benefits: [
      "Unlimited AI itinerary generations",
      "Advanced personalization",
      "Smarter travel suggestions",
    ],
    icon: Sparkles,
    accentColor: "#8B5CF6",
  },
  budget: {
    title: "Advanced Budget Tools",
    subtitle: "Access deeper insights and optimization for your travel budget",
    benefits: [
      "Multi-trip budget comparison",
      "Spending forecasts & alerts",
      "Export detailed reports",
    ],
    icon: Zap,
    accentColor: "#10B981",
  },
  filters: {
    title: "Premium Filters",
    subtitle: "Discover destinations that perfectly match your preferences",
    benefits: [
      "Advanced search filters",
      "Exclusive destination access",
      "Priority matching algorithm",
    ],
    icon: Crown,
    accentColor: "#F59E0B",
  },
  general: {
    title: "Upgrade to Premium",
    subtitle: "Unlock the full TripFind experience",
    benefits: [
      "Unlimited AI recommendations",
      "Ad-free experience",
      "Priority support",
    ],
    icon: Crown,
    accentColor: "#6B4EFF",
  },
};

export default function PremiumPrompt({
  visible,
  onClose,
  title,
  subtitle,
  benefits,
  context = "general",
}: PremiumPromptProps) {
  const router = useRouter();
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  const config = CONTEXT_CONFIG[context];
  const IconComponent = config.icon;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 9,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleUpgrade = () => {
    onClose();
    router.push("/subscription");
  };

  const handleMaybeLater = () => {
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none">
      <View style={styles.modalContainer}>
        <Animated.View
          style={[
            styles.backdrop,
            { opacity: backdropAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] }) },
          ]}
        >
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={styles.handle} />

          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <X size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <LinearGradient
            colors={[config.accentColor, `${config.accentColor}CC`] as [string, string]}
            style={styles.iconContainer}
          >
            <IconComponent size={28} color="#fff" />
          </LinearGradient>

          <Text style={styles.title}>{title || config.title}</Text>
          <Text style={styles.subtitle}>{subtitle || config.subtitle}</Text>

          <View style={styles.benefitsList}>
            {(benefits || config.benefits).map((benefit, index) => (
              <View key={index} style={styles.benefitItem}>
                <View style={[styles.checkCircle, { backgroundColor: `${config.accentColor}20` }]}>
                  <Check size={12} color={config.accentColor} />
                </View>
                <Text style={styles.benefitText}>{benefit}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity style={styles.upgradeButton} onPress={handleUpgrade} activeOpacity={0.8}>
            <LinearGradient
              colors={["#6B4EFF", "#8B5CF6"] as [string, string]}
              style={styles.upgradeGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Crown size={18} color="#fff" />
              <Text style={styles.upgradeText}>Upgrade to Premium</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.laterButton} onPress={handleMaybeLater}>
            <Text style={styles.laterText}>Maybe Later</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 40,
    alignItems: "center",
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 2,
    marginBottom: 20,
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    shadowColor: "#6B4EFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  benefitsList: {
    width: "100%",
    gap: 12,
    marginBottom: 28,
  },
  benefitItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  benefitText: {
    fontSize: 14,
    color: "#374151",
    flex: 1,
  },
  upgradeButton: {
    width: "100%",
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 12,
  },
  upgradeGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  upgradeText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#fff",
  },
  laterButton: {
    paddingVertical: 12,
  },
  laterText: {
    fontSize: 14,
    color: "#9CA3AF",
    fontWeight: "500" as const,
  },
});
