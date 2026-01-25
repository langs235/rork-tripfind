import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, Check, X as XIcon, Sparkles, Zap, Crown } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";


interface FeatureRow {
  feature: string;
  free: boolean | string;
  premium: boolean | string;
  pro: boolean | string;
  category?: string;
}

const FEATURES: FeatureRow[] = [
  { category: "AI & Recommendations", feature: "", free: false, premium: false, pro: false },
  { feature: "AI trip recommendations", free: "5/month", premium: "Unlimited", pro: "Unlimited" },
  { feature: "Personalized suggestions", free: "Basic", premium: "Advanced", pro: "Advanced" },
  { feature: "Smart itinerary builder", free: false, premium: true, pro: true },
  { feature: "AI travel assistant", free: false, premium: true, pro: true },
  
  { category: "Discovery & Search", feature: "", free: false, premium: false, pro: false },
  { feature: "Destination search", free: true, premium: true, pro: true },
  { feature: "Advanced filters", free: false, premium: true, pro: true },
  { feature: "Hidden gems access", free: false, premium: true, pro: true },
  { feature: "Real-time availability", free: false, premium: true, pro: true },
  
  { category: "Social & Community", feature: "", free: false, premium: false, pro: false },
  { feature: "Community access", free: true, premium: true, pro: true },
  { feature: "Share trips", free: true, premium: true, pro: true },
  { feature: "Group trip planning", free: false, premium: false, pro: true },
  { feature: "Collaborative itineraries", free: false, premium: false, pro: true },
  
  { category: "Experience", feature: "", free: false, premium: false, pro: false },
  { feature: "Ad-free experience", free: false, premium: true, pro: true },
  { feature: "Exclusive deals", free: false, premium: true, pro: true },
  { feature: "Priority features", free: false, premium: false, pro: true },
  { feature: "API access", free: false, premium: false, pro: true },
  
  { category: "Support", feature: "", free: false, premium: false, pro: false },
  { feature: "Email support", free: true, premium: true, pro: true },
  { feature: "Priority support", free: false, premium: true, pro: true },
  { feature: "Dedicated support", free: false, premium: false, pro: true },
];

const PLANS_HEADER = [
  { id: "free", name: "Free", price: "$0", icon: Sparkles, colors: ["#94A3B8", "#64748B"] as [string, string] },
  { id: "premium", name: "Premium", price: "$9.99", icon: Zap, colors: ["#6B4EFF", "#8B5CF6"] as [string, string], popular: true },
  { id: "pro", name: "Pro", price: "$19.99", icon: Crown, colors: ["#F59E0B", "#D97706"] as [string, string] },
];

export default function PlanComparisonScreen() {
  const router = useRouter();

  const handleBack = () => {
    router.back();
  };

  const handleSelectPlan = (planId: string) => {
    if (planId === "free") {
      router.back();
    } else {
      router.push({
        pathname: "/upgrade-confirmation",
        params: { plan: planId },
      });
    }
  };

  const renderCell = (value: boolean | string, isPro: boolean = false) => {
    if (typeof value === "string") {
      return (
        <Text style={[styles.cellText, isPro && styles.cellTextPro]}>{value}</Text>
      );
    }
    
    if (value) {
      return (
        <View style={[styles.checkCircle, isPro && styles.checkCirclePro]}>
          <Check size={12} color={isPro ? "#F59E0B" : "#6B4EFF"} />
        </View>
      );
    }
    
    return (
      <View style={styles.xCircle}>
        <XIcon size={12} color="#CBD5E1" />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ArrowLeft size={20} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Compare Plans</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.plansHeader}>
          {PLANS_HEADER.map((plan) => {
            const IconComponent = plan.icon;
            return (
              <View key={plan.id} style={styles.planHeaderItem}>
                {plan.popular && (
                  <View style={styles.popularDot} />
                )}
                <LinearGradient
                  colors={plan.colors}
                  style={styles.planHeaderIcon}
                >
                  <IconComponent size={16} color="#fff" />
                </LinearGradient>
                <Text style={styles.planHeaderName}>{plan.name}</Text>
                <Text style={styles.planHeaderPrice}>{plan.price}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.tableContainer}>
          {FEATURES.map((row, index) => {
            if (row.category) {
              return (
                <View key={`category-${index}`} style={styles.categoryRow}>
                  <Text style={styles.categoryText}>{row.category}</Text>
                </View>
              );
            }
            
            return (
              <View 
                key={index} 
                style={[
                  styles.featureRow,
                  index === FEATURES.length - 1 && styles.featureRowLast,
                ]}
              >
                <View style={styles.featureNameCell}>
                  <Text style={styles.featureName}>{row.feature}</Text>
                </View>
                <View style={styles.featureValueCell}>
                  {renderCell(row.free)}
                </View>
                <View style={[styles.featureValueCell, styles.featureValueCellPremium]}>
                  {renderCell(row.premium)}
                </View>
                <View style={styles.featureValueCell}>
                  {renderCell(row.pro, true)}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.ctaSection}>
          <Text style={styles.ctaTitle}>Ready to upgrade?</Text>
          <Text style={styles.ctaSubtitle}>
            Unlock premium features and enhance your travel experience
          </Text>
          
          <View style={styles.ctaButtons}>
            <TouchableOpacity 
              style={styles.ctaButtonPremium}
              onPress={() => handleSelectPlan("premium")}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={["#6B4EFF", "#8B5CF6"]}
                style={styles.ctaButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.ctaButtonTextWhite}>Get Premium</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.ctaButtonPro}
              onPress={() => handleSelectPlan("pro")}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={["#F59E0B", "#D97706"]}
                style={styles.ctaButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.ctaButtonTextWhite}>Get Pro</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity 
            style={styles.continueFreeButtton}
            onPress={() => handleSelectPlan("free")}
          >
            <Text style={styles.continueFreeText}>Continue with Free</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "600" as const,
    color: "#1A1A1A",
  },
  scrollView: {
    flex: 1,
  },
  plansHeader: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  planHeaderItem: {
    flex: 1,
    alignItems: "center",
    position: "relative",
  },
  popularDot: {
    position: "absolute",
    top: -8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#6B4EFF",
  },
  planHeaderIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  planHeaderName: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#1A1A1A",
    marginBottom: 2,
  },
  planHeaderPrice: {
    fontSize: 12,
    color: "#666",
  },
  tableContainer: {
    backgroundColor: "#fff",
    marginTop: 8,
  },
  categoryRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#F1F5F9",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  categoryText: {
    fontSize: 13,
    fontWeight: "700" as const,
    color: "#475569",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  featureRowLast: {
    borderBottomWidth: 0,
  },
  featureNameCell: {
    flex: 1.4,
    paddingRight: 8,
  },
  featureName: {
    fontSize: 13,
    color: "#374151",
  },
  featureValueCell: {
    flex: 1,
    alignItems: "center",
  },
  featureValueCellPremium: {
    backgroundColor: "#FAFAFF",
    marginVertical: -14,
    paddingVertical: 14,
  },
  cellText: {
    fontSize: 11,
    color: "#6B4EFF",
    fontWeight: "600" as const,
    textAlign: "center",
  },
  cellTextPro: {
    color: "#D97706",
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  checkCirclePro: {
    backgroundColor: "#FEF3C7",
  },
  xCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
  },
  ctaSection: {
    padding: 24,
    alignItems: "center",
  },
  ctaTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginBottom: 8,
  },
  ctaSubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  ctaButtons: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  ctaButtonPremium: {
    flex: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  ctaButtonPro: {
    flex: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  ctaButtonGradient: {
    paddingVertical: 14,
    alignItems: "center",
  },
  ctaButtonTextWhite: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#fff",
  },
  continueFreeButtton: {
    marginTop: 16,
    paddingVertical: 12,
  },
  continueFreeText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500" as const,
  },
});
