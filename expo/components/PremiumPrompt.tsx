import React, { useRef, useEffect } from "react";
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
import { useColors, SPACING, RADIUS } from '@/constants/design';

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface PremiumPromptProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  benefits?: string[];
  context?: "ai" | "budget" | "filters" | "general";
}

export default function PremiumPrompt({
  visible,
  onClose,
  title,
  subtitle,
  benefits,
  context = "general",
}: PremiumPromptProps) {
  const router = useRouter();
  const colors = useColors();
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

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
      accentColor: colors.accent,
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
      accentColor: colors.success,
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
      accentColor: colors.warning,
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
      accentColor: colors.accent,
    },
  };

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
            { backgroundColor: colors.surface, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <TouchableOpacity
            style={[styles.closeButton, { backgroundColor: colors.surfaceRaised }]}
            onPress={onClose}
          >
            <X size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <LinearGradient
            colors={[config.accentColor, config.accentColor + 'CC'] as [string, string]}
            style={styles.iconContainer}
          >
            <IconComponent size={28} color={colors.textPrimary} />
          </LinearGradient>

          <Text style={[styles.title, { color: colors.textPrimary }]}>{title || config.title}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle || config.subtitle}</Text>

          <View style={styles.benefitsList}>
            {(benefits || config.benefits).map((benefit, index) => (
              <View key={index} style={styles.benefitItem}>
                <View style={[styles.checkCircle, { backgroundColor: config.accentColor + '20' }]}>
                  <Check size={12} color={config.accentColor} />
                </View>
                <Text style={[styles.benefitText, { color: colors.textPrimary }]}>{benefit}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity style={styles.upgradeButton} onPress={() => { onClose(); router.push("/subscription"); }} activeOpacity={0.8}>
            <LinearGradient
              colors={[colors.accent, colors.accent + 'CC'] as [string, string]}
              style={styles.upgradeGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Crown size={18} color={colors.textPrimary} />
              <Text style={[styles.upgradeText, { color: colors.textPrimary }]}>Upgrade to Premium</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.laterButton} onPress={onClose}>
            <Text style={[styles.laterText, { color: colors.textMuted }]}>Maybe Later</Text>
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
    backgroundColor: '#000',
  },
  sheet: {
    borderTopLeftRadius: RADIUS.large + 8,
    borderTopRightRadius: RADIUS.large + 8,
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.huge - 8,
    alignItems: "center",
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: SPACING.xl,
  },
  closeButton: {
    position: "absolute",
    top: SPACING.lg,
    right: SPACING.lg,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: SPACING.sm,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
  },
  benefitsList: {
    width: "100%",
    gap: SPACING.md,
    marginBottom: SPACING.xxl + 4,
  },
  benefitItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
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
    flex: 1,
  },
  upgradeButton: {
    width: "100%",
    borderRadius: RADIUS.medium + 2,
    overflow: "hidden",
    marginBottom: SPACING.md,
  },
  upgradeGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.lg,
    gap: SPACING.sm,
  },
  upgradeText: {
    fontSize: 16,
    fontWeight: "700",
  },
  laterButton: {
    paddingVertical: SPACING.md,
  },
  laterText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
