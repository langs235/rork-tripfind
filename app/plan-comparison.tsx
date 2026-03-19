import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, Check, X as XIcon, Sparkles, Zap, Crown, Star } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

interface FeatureRow {
  feature: string;
  free: boolean | string;
  starter: boolean | string;
  plus: boolean | string;
  premium: boolean | string;
  ultimate: boolean | string;
  category?: string;
}

const FEATURES: FeatureRow[] = [
  { category: "Generations", feature: "", free: false, starter: false, plus: false, premium: false, ultimate: false },
  { feature: "Monthly generations", free: "3", starter: "8", plus: "23", premium: "53", ultimate: "103" },
  { feature: "AI trip from inspiration", free: true, starter: true, plus: true, premium: true, ultimate: true },

  { category: "Preferences", feature: "", free: false, starter: false, plus: false, premium: false, ultimate: false },
  { feature: "Basic preferences", free: true, starter: true, plus: true, premium: true, ultimate: true },
  { feature: "Full preference list", free: false, starter: false, plus: false, premium: true, ultimate: true },

  { category: "Discovery", feature: "", free: false, starter: false, plus: false, premium: false, ultimate: false },
  { feature: "Destination search", free: true, starter: true, plus: true, premium: true, ultimate: true },
  { feature: "Advanced filters", free: false, starter: false, plus: true, premium: true, ultimate: true },
  { feature: "Hidden gems", free: false, starter: false, plus: true, premium: true, ultimate: true },

  { category: "Booking", feature: "", free: false, starter: false, plus: false, premium: false, ultimate: false },
  { feature: "Affiliate-link booking", free: true, starter: true, plus: true, premium: true, ultimate: true },
  { feature: "In-app payment/checkout", free: false, starter: false, plus: false, premium: false, ultimate: true },

  { category: "Experience", feature: "", free: false, starter: false, plus: false, premium: false, ultimate: false },
  { feature: "Ad-free", free: false, starter: true, plus: true, premium: true, ultimate: true },
  { feature: "Exclusive deals", free: false, starter: false, plus: true, premium: true, ultimate: true },
  { feature: "Advanced insights", free: false, starter: false, plus: false, premium: true, ultimate: true },
  { feature: "Group trip planning", free: false, starter: false, plus: false, premium: false, ultimate: true },

  { category: "Support", feature: "", free: false, starter: false, plus: false, premium: false, ultimate: false },
  { feature: "Email support", free: true, starter: true, plus: true, premium: true, ultimate: true },
  { feature: "Priority support", free: false, starter: false, plus: false, premium: true, ultimate: true },
  { feature: "Dedicated support", free: false, starter: false, plus: false, premium: false, ultimate: true },
  { feature: "API access", free: false, starter: false, plus: false, premium: false, ultimate: true },
];

const PLANS_HEADER = [
  { id: "free", name: "Free", price: "$0", icon: Sparkles, colors: ["#94A3B8", "#64748B"] as [string, string] },
  { id: "starter", name: "Starter", price: "$1.99", icon: Zap, colors: ["#10B981", "#059669"] as [string, string] },
  { id: "plus", name: "Plus", price: "$4.99", icon: Star, colors: ["#6B4EFF", "#8B5CF6"] as [string, string], popular: true },
  { id: "premium", name: "Premium", price: "$7.99", icon: Crown, colors: ["#F59E0B", "#D97706"] as [string, string] },
  { id: "ultimate", name: "Ultimate", price: "$9.99", icon: Crown, colors: ["#EF4444", "#DC2626"] as [string, string] },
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

  const renderCell = (value: boolean | string, isHighlight: boolean = false) => {
    if (typeof value === "string") {
      return (
        <Text style={[styles.cellText, isHighlight && styles.cellTextHighlight]}>{value}</Text>
      );
    }
    
    if (value) {
      return (
        <View style={[styles.checkCircle, isHighlight && styles.checkCircleHighlight]}>
          <Check size={10} color={isHighlight ? "#F59E0B" : "#6B4EFF"} />
        </View>
      );
    }
    
    return (
      <View style={styles.xCircle}>
        <XIcon size={10} color="#CBD5E1" />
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
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.tableWrap}>
            <View style={styles.plansHeader}>
              <View style={styles.featureNameHeader} />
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
                      <IconComponent size={14} color="#fff" />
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
                    <View style={styles.featureValueCell}>
                      {renderCell(row.starter)}
                    </View>
                    <View style={[styles.featureValueCell, styles.featureValueCellHighlight]}>
                      {renderCell(row.plus)}
                    </View>
                    <View style={styles.featureValueCell}>
                      {renderCell(row.premium, true)}
                    </View>
                    <View style={styles.featureValueCell}>
                      {renderCell(row.ultimate)}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View style={styles.ctaSection}>
          <Text style={styles.ctaTitle}>Ready to upgrade?</Text>
          <Text style={styles.ctaSubtitle}>
            More generations, more features, better trips
          </Text>
          
          <View style={styles.ctaButtons}>
            <TouchableOpacity 
              style={styles.ctaButton}
              onPress={() => handleSelectPlan("plus")}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={["#6B4EFF", "#8B5CF6"]}
                style={styles.ctaButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.ctaButtonTextWhite}>Get Plus · $4.99/mo</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.ctaButton}
              onPress={() => handleSelectPlan("ultimate")}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={["#EF4444", "#DC2626"]}
                style={styles.ctaButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.ctaButtonTextWhite}>Get Ultimate · $9.99/mo</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity 
            style={styles.continueFreeButton}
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
  tableWrap: {
    minWidth: 600,
  },
  plansHeader: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  featureNameHeader: {
    width: 130,
  },
  planHeaderItem: {
    width: 80,
    alignItems: "center",
    position: "relative",
  },
  popularDot: {
    position: "absolute",
    top: -6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#6B4EFF",
  },
  planHeaderIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  planHeaderName: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#1A1A1A",
    marginBottom: 2,
  },
  planHeaderPrice: {
    fontSize: 11,
    color: "#666",
  },
  tableContainer: {
    backgroundColor: "#fff",
    marginTop: 8,
  },
  categoryRow: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#F1F5F9",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "700" as const,
    color: "#475569",
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  featureRowLast: {
    borderBottomWidth: 0,
  },
  featureNameCell: {
    width: 130,
    paddingRight: 8,
  },
  featureName: {
    fontSize: 12,
    color: "#374151",
  },
  featureValueCell: {
    width: 80,
    alignItems: "center",
  },
  featureValueCellHighlight: {
    backgroundColor: "#FAFAFF",
    marginVertical: -12,
    paddingVertical: 12,
  },
  cellText: {
    fontSize: 11,
    color: "#6B4EFF",
    fontWeight: "600" as const,
    textAlign: "center" as const,
  },
  cellTextHighlight: {
    color: "#D97706",
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  checkCircleHighlight: {
    backgroundColor: "#FEF3C7",
  },
  xCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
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
    textAlign: "center" as const,
    marginBottom: 24,
    lineHeight: 20,
  },
  ctaButtons: {
    gap: 10,
    width: "100%",
  },
  ctaButton: {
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
  continueFreeButton: {
    marginTop: 16,
    paddingVertical: 12,
  },
  continueFreeText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500" as const,
  },
});
