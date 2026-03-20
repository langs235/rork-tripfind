import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import PremiumPrompt from "@/components/PremiumPrompt";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Calendar,
  Download,
  RotateCcw,
  Home,
  Utensils,
  Ticket,
  Car,
  ShoppingBag,
  AlertCircle,
  Lightbulb,
  AlertTriangle,
  CheckCircle,
  Crown,
  Lock,
} from "lucide-react-native";

const { width: _width } = Dimensions.get("window");

interface BudgetCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  allocated: number;
  spent: number;
  color: string;
}

interface Insight {
  type: "success" | "tip" | "warning" | "info";
  title: string;
  description: string;
}

const BUDGET_CATEGORIES: BudgetCategory[] = [
  {
    id: "1",
    name: "Accommodation",
    icon: <Home size={18} color="#3B82F6" />,
    allocated: 800,
    spent: 710,
    color: "#3B82F6",
  },
  {
    id: "2",
    name: "Food & Dining",
    icon: <Utensils size={18} color="#10B981" />,
    allocated: 600,
    spent: 420,
    color: "#10B981",
  },
  {
    id: "3",
    name: "Activities",
    icon: <Ticket size={18} color="#F59E0B" />,
    allocated: 400,
    spent: 230,
    color: "#F59E0B",
  },
  {
    id: "4",
    name: "Transportation",
    icon: <Car size={18} color="#EF4444" />,
    allocated: 300,
    spent: 150,
    color: "#EF4444",
  },
  {
    id: "5",
    name: "Shopping & Misc",
    icon: <ShoppingBag size={18} color="#8B5CF6" />,
    allocated: 300,
    spent: 50,
    color: "#8B5CF6",
  },
];

const INSIGHTS: Insight[] = [
  {
    type: "success",
    title: "Great Job!",
    description: "You're staying within budget. Keep up the good spending!",
  },
  {
    type: "tip",
    title: "Tip",
    description: "Consider reserving accommodations early to save up to 20%.",
  },
  {
    type: "warning",
    title: "Watch Out",
    description: "Transportation costs may increase during peak season.",
  },
  {
    type: "info",
    title: "Recommendation",
    description: "Set $50-100 buffer for unexpected expenses and emergencies.",
  },
];

const DAILY_SPENDING = [
  { day: 1, estimated: 320, actual: 280 },
  { day: 2, estimated: 340, actual: 380 },
  { day: 3, estimated: 300, actual: 290 },
  { day: 4, estimated: 350, actual: 310 },
  { day: 5, estimated: 380, actual: 300 },
];

const TOTAL_BUDGET = 2400;
const TOTAL_SPENT = 1560;
const REMAINING = TOTAL_BUDGET - TOTAL_SPENT;
const DAILY_AVERAGE = 343;

export default function BudgetDashboardScreen() {
  const _router = useRouter();
  const [_currentPage, _setCurrentPage] = useState(4);
  const _totalPages = 5;
  const [showPremiumPrompt, setShowPremiumPrompt] = useState(false);
  const [_budgetAllocations, setBudgetAllocations] = useState<Record<string, number>>({
    '1': 800, '2': 600, '3': 400, '4': 300, '5': 300,
  });

  const handleExport = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Export Budget', 'Your budget report will be exported as PDF.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Export', onPress: () => console.log('Budget exported') },
    ]);
  }, []);

  const handleSaveChanges = useCallback(() => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Saved', 'Budget changes saved successfully!');
    console.log('Budget changes saved');
  }, []);

  const handleResetDefaults = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Reset Budget', 'Reset all allocations to default values?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        onPress: () => {
          setBudgetAllocations({ '1': 800, '2': 600, '3': 400, '4': 300, '5': 300 });
          console.log('Budget reset to defaults');
        },
      },
    ]);
  }, []);

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle size={18} color="#10B981" />;
      case "tip":
        return <Lightbulb size={18} color="#3B82F6" />;
      case "warning":
        return <AlertTriangle size={18} color="#F59E0B" />;
      case "info":
        return <AlertCircle size={18} color="#8B5CF6" />;
      default:
        return <AlertCircle size={18} color="#6B7280" />;
    }
  };

  const getInsightBgColor = (type: string) => {
    switch (type) {
      case "success":
        return "#ECFDF5";
      case "tip":
        return "#EFF6FF";
      case "warning":
        return "#FFFBEB";
      case "info":
        return "#F5F3FF";
      default:
        return "#F9FAFB";
    }
  };

  const renderBarChart = () => {
    const maxValue = 400;
    return (
      <View style={styles.barChart}>
        <View style={styles.barChartYAxis}>
          {[400, 300, 200, 100, 0].map((val) => (
            <Text key={val} style={styles.yAxisLabel}>{val}</Text>
          ))}
        </View>
        <View style={styles.barsContainer}>
          {DAILY_SPENDING.map((item, index) => (
            <View key={index} style={styles.barGroup}>
              <View style={styles.barWrapper}>
                <View
                  style={[
                    styles.bar,
                    styles.estimatedBar,
                    { height: (item.estimated / maxValue) * 120 },
                  ]}
                />
                <View
                  style={[
                    styles.bar,
                    styles.actualBar,
                    { height: (item.actual / maxValue) * 120 },
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>Day {item.day}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderPieChart = () => {
    const totalSpent = BUDGET_CATEGORIES.reduce((sum, cat) => sum + cat.spent, 0);
    const categoryPercentages = BUDGET_CATEGORIES.map(cat => ({
      name: cat.name,
      percent: totalSpent > 0 ? Math.round((cat.spent / totalSpent) * 100) : 0,
      color: cat.color,
    }));

    let cumulativeDeg = 0;
    const segments = categoryPercentages.map(cat => {
      const deg = (cat.percent / 100) * 360;
      const start = cumulativeDeg;
      cumulativeDeg += deg;
      return { ...cat, startDeg: start, endDeg: cumulativeDeg };
    });

    return (
      <View style={styles.pieChartContainer}>
        <View style={styles.pieChart}>
          {segments.map((seg, idx) => (
            <View
              key={idx}
              style={[
                styles.pieSegment,
                {
                  backgroundColor: seg.color,
                  transform: [{ rotate: `${seg.startDeg}deg` }],
                  opacity: 1,
                },
              ]}
              pointerEvents="none"
            />
          ))}
          <View style={styles.pieCenter} />
        </View>
        <View style={styles.pieLegend}>
          {categoryPercentages.map((cat, index) => (
            <View key={index} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: cat.color }]} />
              <Text style={styles.legendText}>{cat.name}</Text>
              <Text style={styles.legendPercent}>{cat.percent}%</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderSlider = (category: BudgetCategory) => {
    const percentage = (category.spent / category.allocated) * 100;
    return (
      <View key={category.id} style={styles.sliderItem}>
        <View style={styles.sliderHeader}>
          <View style={styles.sliderIconName}>
            {category.icon}
            <Text style={styles.sliderName}>{category.name}</Text>
          </View>
          <Text style={styles.sliderAmount}>${category.allocated}</Text>
        </View>
        <View style={styles.sliderTrack}>
          <View
            style={[
              styles.sliderFill,
              { width: `${Math.min(percentage, 100)}%`, backgroundColor: category.color },
            ]}
          />
          <View style={[styles.sliderThumb, { left: `${Math.min(percentage, 100)}%` }]} />
        </View>
        <View style={styles.sliderFooter}>
          <Text style={styles.sliderMin}>$0</Text>
          <Text style={styles.sliderForecast}>Forecasted: ${category.spent}</Text>
          <Text style={styles.sliderMax}>${category.allocated + 200}</Text>
        </View>
      </View>
    );
  };

  const renderSpendingTrend = () => {
    return (
      <View style={styles.trendChart}>
        <View style={styles.trendLine}>
          {[50, 70, 45, 80, 60, 75, 55].map((height, index) => (
            <View key={index} style={styles.trendPoint}>
              <View style={[styles.trendDot, { bottom: height }]} />
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <>
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Budget Planner</Text>
          <Text style={styles.headerSubtitle}>
            Tokyo Adventure • Mar 15-22, 2024
          </Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn} onPress={handleExport}>
            <Download size={18} color="#6B7280" />
            <Text style={styles.headerBtnText}>Export</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveChangesBtn} onPress={handleSaveChanges}>
            <Text style={styles.saveChangesText}>Save Changes</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.statsRow}>
          <View style={[styles.statCard, styles.totalBudgetCard]}>
            <Wallet size={20} color="#3B82F6" />
            <Text style={styles.statLabel}>Total Budget</Text>
            <Text style={styles.statValue}>${TOTAL_BUDGET.toLocaleString()}</Text>
            <Text style={styles.statSubtext}>Full Amount</Text>
          </View>
          <View style={[styles.statCard, styles.spentCard]}>
            <TrendingUp size={20} color="#10B981" />
            <Text style={styles.statLabel}>Spent</Text>
            <Text style={styles.statValue}>${TOTAL_SPENT.toLocaleString()}</Text>
            <Text style={styles.statSubtext}>65% of budget</Text>
          </View>
          <View style={[styles.statCard, styles.remainingCard]}>
            <TrendingDown size={20} color="#F59E0B" />
            <Text style={styles.statLabel}>Remaining</Text>
            <Text style={styles.statValue}>${REMAINING.toLocaleString()}</Text>
            <Text style={styles.statSubtext}>35% left</Text>
          </View>
          <View style={[styles.statCard, styles.dailyCard]}>
            <Calendar size={20} color="#8B5CF6" />
            <Text style={styles.statLabel}>Daily Average</Text>
            <Text style={styles.statValue}>${DAILY_AVERAGE}</Text>
            <Text style={styles.statSubtext}>Per day</Text>
          </View>
        </View>

        <View style={styles.chartsRow}>
          <View style={styles.barChartCard}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartTitle}>Estimated vs Actual Expenses</Text>
              <View style={styles.chartLegend}>
                <View style={styles.chartLegendItem}>
                  <View style={[styles.chartLegendDot, { backgroundColor: "#3B82F6" }]} />
                  <Text style={styles.chartLegendText}>Estimated</Text>
                </View>
                <View style={styles.chartLegendItem}>
                  <View style={[styles.chartLegendDot, { backgroundColor: "#10B981" }]} />
                  <Text style={styles.chartLegendText}>Actual</Text>
                </View>
              </View>
            </View>
            {renderBarChart()}
          </View>

          <View style={styles.pieChartCard}>
            <Text style={styles.chartTitle}>Category Breakdown</Text>
            {renderPieChart()}
          </View>
        </View>

        <View style={styles.allocationsCard}>
          <View style={styles.allocationsHeader}>
            <Text style={styles.chartTitle}>Adjust Budget Allocations</Text>
            <TouchableOpacity style={styles.resetBtn} onPress={handleResetDefaults}>
              <RotateCcw size={14} color="#3B82F6" />
              <Text style={styles.resetBtnText}>Reset to defaults</Text>
            </TouchableOpacity>
          </View>
          {BUDGET_CATEGORIES.map(renderSlider)}
          <View style={styles.totalAllocated}>
            <Text style={styles.totalLabel}>Total allocated:</Text>
            <Text style={styles.totalValue}>${TOTAL_BUDGET}</Text>
            <View style={styles.budgetStatus}>
              <Text style={styles.budgetStatusText}>Budget Status:</Text>
              <Text style={styles.onBudgetText}>On Budget</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.premiumFeatureCard}
          onPress={() => setShowPremiumPrompt(true)}
          activeOpacity={0.8}
        >
          <View style={styles.premiumFeatureHeader}>
            <View style={styles.premiumFeatureIconWrap}>
              <Crown size={18} color="#6B4EFF" />
            </View>
            <View style={styles.premiumFeatureInfo}>
              <Text style={styles.premiumFeatureTitle}>Multi-Trip Budget Comparison</Text>
              <Text style={styles.premiumFeatureSubtitle}>Compare spending across all your trips</Text>
            </View>
            <View style={styles.premiumLockBadge}>
              <Lock size={12} color="#6B4EFF" />
              <Text style={styles.premiumLockText}>Premium</Text>
            </View>
          </View>
          <View style={styles.premiumFeaturePreview}>
            <View style={styles.previewBar}>
              <View style={[styles.previewBarFill, { width: '75%', backgroundColor: '#3B82F6' }]} />
              <Text style={styles.previewBarLabel}>Tokyo Trip</Text>
            </View>
            <View style={styles.previewBar}>
              <View style={[styles.previewBarFill, { width: '60%', backgroundColor: '#10B981' }]} />
              <Text style={styles.previewBarLabel}>Bali Trip</Text>
            </View>
            <View style={styles.previewBar}>
              <View style={[styles.previewBarFill, { width: '85%', backgroundColor: '#F59E0B' }]} />
              <Text style={styles.previewBarLabel}>Paris Trip</Text>
            </View>
          </View>
          <View style={styles.premiumFeatureCta}>
            <Text style={styles.premiumFeatureCtaText}>Unlock with Premium →</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.bottomRow}>
          <View style={styles.trendCard}>
            <Text style={styles.chartTitle}>Daily Spending Trend</Text>
            {renderSpendingTrend()}

          </View>

          <View style={styles.insightsCard}>
            <Text style={styles.chartTitle}>Budget Insights</Text>
            {INSIGHTS.map((insight, index) => (
              <View
                key={index}
                style={[
                  styles.insightItem,
                  { backgroundColor: getInsightBgColor(insight.type) },
                ]}
              >
                {getInsightIcon(insight.type)}
                <View style={styles.insightContent}>
                  <Text style={styles.insightTitle}>{insight.title}</Text>
                  <Text style={styles.insightDesc}>{insight.description}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>

      <PremiumPrompt
        visible={showPremiumPrompt}
        onClose={() => setShowPremiumPrompt(false)}
        context="budget"
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 16,
    paddingBottom: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    flexWrap: "wrap",
    gap: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#1F2937",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    flexShrink: 1,
  },
  headerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  headerBtnText: {
    fontSize: 13,
    color: "#6B7280",
  },
  saveChangesBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: "#10B981",
  },
  saveChangesText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "600" as const,
  },
  content: {
    padding: 16,
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    minWidth: 140,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  totalBudgetCard: {},
  spentCard: {},
  remainingCard: {},
  dailyCard: {},
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: "#1F2937",
    marginTop: 4,
  },
  statSubtext: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 2,
  },
  chartsRow: {
    flexDirection: "column",
    gap: 16,
    marginBottom: 16,
  },
  barChartCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  pieChartCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  chartLegend: {
    flexDirection: "row",
    gap: 16,
  },
  chartLegendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  chartLegendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  chartLegendText: {
    fontSize: 12,
    color: "#6B7280",
  },
  barChart: {
    flexDirection: "row",
    height: 160,
  },
  barChartYAxis: {
    width: 40,
    justifyContent: "space-between",
    paddingBottom: 20,
  },
  yAxisLabel: {
    fontSize: 10,
    color: "#9CA3AF",
    textAlign: "right",
  },
  barsContainer: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    paddingBottom: 20,
  },
  barGroup: {
    alignItems: "center",
  },
  barWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
  },
  bar: {
    width: 20,
    borderRadius: 4,
  },
  estimatedBar: {
    backgroundColor: "#3B82F6",
  },
  actualBar: {
    backgroundColor: "#10B981",
  },
  barLabel: {
    fontSize: 10,
    color: "#6B7280",
    marginTop: 8,
  },
  pieChartContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  pieChart: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden" as const,
  },
  pieSegment: {
    position: "absolute" as const,
    width: "50%",
    height: "100%",
    left: "25%",
    top: 0,
    transformOrigin: "50% 50%",
    borderRadius: 0,
  },
  pieCenter: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#fff",
  },
  pieLegend: {
    flex: 1,
    marginLeft: 20,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendText: {
    flex: 1,
    fontSize: 12,
    color: "#6B7280",
  },
  legendPercent: {
    fontSize: 12,
    color: "#1F2937",
    fontWeight: "500" as const,
  },
  allocationsCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 16,
  },
  allocationsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  resetBtnText: {
    fontSize: 12,
    color: "#3B82F6",
  },
  sliderItem: {
    marginBottom: 20,
  },
  sliderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  sliderIconName: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sliderName: {
    fontSize: 13,
    color: "#1F2937",
    fontWeight: "500" as const,
  },
  sliderAmount: {
    fontSize: 14,
    color: "#1F2937",
    fontWeight: "600" as const,
  },
  sliderTrack: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    position: "relative",
  },
  sliderFill: {
    height: "100%",
    borderRadius: 4,
  },
  sliderThumb: {
    position: "absolute",
    top: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#3B82F6",
    marginLeft: -8,
  },
  sliderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  sliderMin: {
    fontSize: 10,
    color: "#9CA3AF",
  },
  sliderForecast: {
    fontSize: 10,
    color: "#6B7280",
  },
  sliderMax: {
    fontSize: 10,
    color: "#9CA3AF",
  },
  totalAllocated: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    gap: 8,
  },
  totalLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#1F2937",
    flex: 1,
  },
  budgetStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  budgetStatusText: {
    fontSize: 12,
    color: "#6B7280",
  },
  onBudgetText: {
    fontSize: 12,
    color: "#10B981",
    fontWeight: "600" as const,
  },
  bottomRow: {
    flexDirection: "column",
    gap: 16,
  },
  trendCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  trendChart: {
    height: 100,
    marginTop: 16,
    justifyContent: "flex-end",
  },
  trendLine: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    height: 80,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  trendPoint: {
    alignItems: "center",
    height: "100%",
    position: "relative",
  },
  trendDot: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#3B82F6",
  },

  insightsCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  insightItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  insightDesc: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  premiumFeatureCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E9D5FF",
    shadowColor: "#6B4EFF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  premiumFeatureHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  premiumFeatureIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#F5F3FF",
    alignItems: "center",
    justifyContent: "center",
  },
  premiumFeatureInfo: {
    flex: 1,
  },
  premiumFeatureTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  premiumFeatureSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  premiumLockBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F5F3FF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  premiumLockText: {
    fontSize: 11,
    fontWeight: "600" as const,
    color: "#6B4EFF",
  },
  premiumFeaturePreview: {
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    padding: 12,
    gap: 8,
    opacity: 0.7,
  },
  previewBar: {
    height: 24,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    overflow: "hidden",
    position: "relative",
    justifyContent: "center",
  },
  previewBarFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 4,
    opacity: 0.3,
  },
  previewBarLabel: {
    fontSize: 11,
    color: "#6B7280",
    marginLeft: 8,
  },
  premiumFeatureCta: {
    alignItems: "center",
    marginTop: 12,
  },
  premiumFeatureCtaText: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#6B4EFF",
  },
});
