import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { X, Check, Sparkles, Zap, Crown, ChevronRight, Shield, Users, Filter, Brain, Ban } from "lucide-react-native";
import { useState } from "react";
import { LinearGradient } from "expo-linear-gradient";


type PlanId = "free" | "premium" | "pro";

interface Plan {
  id: PlanId;
  name: string;
  price: string;
  period: string;
  description: string;
  icon: typeof Sparkles;
  iconBg: [string, string];
  popular?: boolean;
  features: string[];
}

const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Get started with basic features",
    icon: Sparkles,
    iconBg: ["#94A3B8", "#64748B"],
    features: [
      "5 AI trip recommendations/month",
      "Basic destination search",
      "Community access",
      "Standard support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: "$9.99",
    period: "/month",
    description: "Perfect for frequent travelers",
    icon: Zap,
    iconBg: ["#6B4EFF", "#8B5CF6"],
    popular: true,
    features: [
      "Unlimited AI recommendations",
      "Advanced personalization",
      "Ad-free experience",
      "Priority support",
      "Exclusive deals",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$19.99",
    period: "/month",
    description: "For power users & groups",
    icon: Crown,
    iconBg: ["#F59E0B", "#D97706"],
    features: [
      "Everything in Premium",
      "Group trip planning",
      "Advanced filters & insights",
      "Priority feature access",
      "Dedicated support",
      "API access",
    ],
  },
];

const BENEFITS = [
  { icon: Brain, text: "Smart AI recommendations", color: "#6B4EFF" },
  { icon: Ban, text: "No ads interrupting you", color: "#10B981" },
  { icon: Users, text: "Plan trips with friends", color: "#F59E0B" },
  { icon: Filter, text: "Advanced search filters", color: "#EF4444" },
];

export default function SubscriptionScreen() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<PlanId>("premium");

  const handleClose = () => {
    router.back();
  };

  const handleSelectPlan = (planId: PlanId) => {
    setSelectedPlan(planId);
  };

  const handleUpgrade = () => {
    if (selectedPlan === "free") {
      router.back();
    } else {
      router.push({
        pathname: "/upgrade-confirmation",
        params: { plan: selectedPlan },
      });
    }
  };

  const handleCompare = () => {
    router.push("/plan-comparison");
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
          <X size={24} color="#666" />
        </TouchableOpacity>

        <View style={styles.header}>
          <LinearGradient
            colors={["#6B4EFF", "#8B5CF6"]}
            style={styles.headerIconContainer}
          >
            <Crown size={32} color="#fff" />
          </LinearGradient>
          <Text style={styles.headerTitle}>Unlock TripFind</Text>
          <Text style={styles.headerSubtitle}>
            Choose the plan that fits your travel style
          </Text>
        </View>

        <View style={styles.benefitsRow}>
          {BENEFITS.map((benefit, index) => {
            const IconComponent = benefit.icon;
            return (
              <View key={index} style={styles.benefitItem}>
                <View style={[styles.benefitIcon, { backgroundColor: `${benefit.color}15` }]}>
                  <IconComponent size={16} color={benefit.color} />
                </View>
                <Text style={styles.benefitText} numberOfLines={2}>{benefit.text}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.plansContainer}>
          {PLANS.map((plan) => {
            const IconComponent = plan.icon;
            const isSelected = selectedPlan === plan.id;
            
            return (
              <TouchableOpacity
                key={plan.id}
                style={[
                  styles.planCard,
                  isSelected && styles.planCardSelected,
                  plan.popular && styles.planCardPopular,
                ]}
                onPress={() => handleSelectPlan(plan.id)}
                activeOpacity={0.8}
              >
                {plan.popular && (
                  <View style={styles.popularBadge}>
                    <Text style={styles.popularBadgeText}>RECOMMENDED</Text>
                  </View>
                )}
                
                <View style={styles.planHeader}>
                  <LinearGradient
                    colors={plan.iconBg}
                    style={styles.planIconContainer}
                  >
                    <IconComponent size={20} color="#fff" />
                  </LinearGradient>
                  
                  <View style={styles.planTitleContainer}>
                    <Text style={[styles.planName, isSelected && styles.planNameSelected]}>
                      {plan.name}
                    </Text>
                    <Text style={styles.planDescription}>{plan.description}</Text>
                  </View>
                  
                  <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                </View>

                <View style={styles.priceRow}>
                  <Text style={[styles.planPrice, isSelected && styles.planPriceSelected]}>
                    {plan.price}
                  </Text>
                  <Text style={styles.planPeriod}>{plan.period}</Text>
                </View>

                <View style={styles.featuresList}>
                  {plan.features.slice(0, 3).map((feature, index) => (
                    <View key={index} style={styles.featureItem}>
                      <View style={[styles.checkIcon, isSelected && styles.checkIconSelected]}>
                        <Check size={10} color={isSelected ? "#fff" : "#6B4EFF"} />
                      </View>
                      <Text style={styles.featureText}>{feature}</Text>
                    </View>
                  ))}
                  {plan.features.length > 3 && (
                    <Text style={styles.moreFeatures}>
                      +{plan.features.length - 3} more features
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity style={styles.compareButton} onPress={handleCompare}>
          <Text style={styles.compareButtonText}>Compare all features</Text>
          <ChevronRight size={16} color="#6B4EFF" />
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.upgradeButton,
            selectedPlan === "free" && styles.continueButton,
          ]}
          onPress={handleUpgrade}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={selectedPlan === "free" ? ["#F1F5F9", "#E2E8F0"] : ["#6B4EFF", "#8B5CF6"]}
            style={styles.upgradeButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={[
              styles.upgradeButtonText,
              selectedPlan === "free" && styles.continueButtonText,
            ]}>
              {selectedPlan === "free" ? "Continue Free" : `Upgrade to ${PLANS.find(p => p.id === selectedPlan)?.name}`}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
        
        <View style={styles.securityRow}>
          <Shield size={14} color="#888" />
          <Text style={styles.securityText}>Cancel anytime • Secure payment</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    alignItems: "center",
    paddingTop: 24,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  headerIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    shadowColor: "#6B4EFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
  },
  benefitsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 24,
    gap: 8,
  },
  benefitItem: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  benefitIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  benefitText: {
    fontSize: 11,
    color: "#666",
    textAlign: "center",
    fontWeight: "500" as const,
  },
  plansContainer: {
    paddingHorizontal: 16,
    gap: 12,
  },
  planCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  planCardSelected: {
    borderColor: "#6B4EFF",
    backgroundColor: "#FAFAFF",
  },
  planCardPopular: {
    borderColor: "#6B4EFF",
  },
  popularBadge: {
    position: "absolute",
    top: -10,
    left: 16,
    backgroundColor: "#6B4EFF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  popularBadgeText: {
    fontSize: 10,
    fontWeight: "700" as const,
    color: "#fff",
    letterSpacing: 0.5,
  },
  planHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  planIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  planTitleContainer: {
    flex: 1,
    marginLeft: 12,
  },
  planName: {
    fontSize: 17,
    fontWeight: "700" as const,
    color: "#1A1A1A",
  },
  planNameSelected: {
    color: "#6B4EFF",
  },
  planDescription: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterSelected: {
    borderColor: "#6B4EFF",
    backgroundColor: "#6B4EFF",
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#fff",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 12,
    paddingLeft: 56,
  },
  planPrice: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#1A1A1A",
  },
  planPriceSelected: {
    color: "#6B4EFF",
  },
  planPeriod: {
    fontSize: 14,
    color: "#888",
    marginLeft: 4,
  },
  featuresList: {
    paddingLeft: 56,
    gap: 8,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  checkIconSelected: {
    backgroundColor: "#6B4EFF",
  },
  featureText: {
    fontSize: 13,
    color: "#555",
    flex: 1,
  },
  moreFeatures: {
    fontSize: 12,
    color: "#6B4EFF",
    fontWeight: "500" as const,
    marginTop: 4,
  },
  compareButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 4,
  },
  compareButtonText: {
    fontSize: 14,
    color: "#6B4EFF",
    fontWeight: "600" as const,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: "#F8F9FA",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  upgradeButton: {
    borderRadius: 14,
    overflow: "hidden",
  },
  continueButton: {},
  upgradeButtonGradient: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  upgradeButtonText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#fff",
  },
  continueButtonText: {
    color: "#666",
  },
  securityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 12,
  },
  securityText: {
    fontSize: 12,
    color: "#888",
  },
});
