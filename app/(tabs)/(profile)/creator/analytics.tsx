import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowLeft,
  Eye,
  Heart,
  Users,
  TrendingUp,
  ChevronDown,
  Download,
  Play,
  BarChart3,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react-native";

const { width } = Dimensions.get("window");

const STATS = [
  { 
    label: "Total Views", 
    value: "2.4M", 
    change: "+12%", 
    isPositive: true,
    icon: Eye,
    color: "#7C3AED",
    bgColor: "#F3E8FF",
  },
  { 
    label: "Engagements", 
    value: "847K", 
    change: "+8%", 
    isPositive: true,
    icon: Heart,
    color: "#EC4899",
    bgColor: "#FCE7F3",
  },
  { 
    label: "New Followers", 
    value: "156K", 
    change: "+24%", 
    isPositive: true,
    icon: Users,
    color: "#3B82F6",
    bgColor: "#DBEAFE",
  },
  { 
    label: "Engagement Rate", 
    value: "8.7%", 
    change: "-2%", 
    isPositive: false,
    icon: TrendingUp,
    color: "#059669",
    bgColor: "#D1FAE5",
  },
];

const TOP_CONTENT = [
  {
    id: "1",
    title: "Swiss Alps Adventure",
    views: "2.1M",
    earnings: "$3,840",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=100&h=100&fit=crop",
    change: "+15%",
  },
  {
    id: "2",
    title: "Maldives Paradise",
    views: "1.8M",
    earnings: "$3,280",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=100&h=100&fit=crop",
    change: "+12%",
  },
  {
    id: "3",
    title: "Tokyo Culture Trip",
    views: "1.2M",
    earnings: "$2,420",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=100&h=100&fit=crop",
    change: "+8%",
  },
  {
    id: "4",
    title: "Iceland Northern Lights",
    views: "980K",
    earnings: "$1,875",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=100&h=100&fit=crop",
    change: "+5%",
  },
];

const AGE_GROUPS = [
  { range: "18-24", percentage: 28 },
  { range: "25-34", percentage: 38 },
  { range: "35-44", percentage: 22 },
  { range: "45+", percentage: 12 },
];

const TOP_LOCATIONS = [
  { country: "United States", percentage: 32 },
  { country: "United Kingdom", percentage: 18 },
  { country: "Australia", percentage: 14 },
  { country: "Germany", percentage: 8 },
];

const ENGAGEMENT_DATA = [
  { label: "Likes", value: 45, color: "#7C3AED" },
  { label: "Comments", value: 25, color: "#EC4899" },
  { label: "Shares", value: 18, color: "#3B82F6" },
  { label: "Saves", value: 12, color: "#059669" },
];

const CONTENT_METRICS = [
  { label: "Average View Duration", value: "4m 32s" },
  { label: "Completion Rate", value: "68%" },
  { label: "Share Rate", value: "12.4%" },
  { label: "Save Rate", value: "8.7%" },
  { label: "Comment Rate", value: "4.2%" },
];

const GROWTH_METRICS = [
  { label: "Follower Growth", value: "+15.8K", subtext: "this month" },
  { label: "Avg. Views/Content", value: "124K", subtext: "per post" },
  { label: "Audience Retention", value: "8.5/10", subtext: "loyalty score" },
  { label: "Trending score", value: "#BlueLagoon", subtext: "top hashtag" },
];

const CHART_DATA = [
  { month: "Jan", value: 45 },
  { month: "Feb", value: 52 },
  { month: "Mar", value: 48 },
  { month: "Apr", value: 61 },
  { month: "May", value: 55 },
  { month: "Jun", value: 67 },
  { month: "Jul", value: 72 },
  { month: "Aug", value: 85 },
];

export default function AnalyticsScreen() {
  const router = useRouter();
  const [selectedPeriod, setSelectedPeriod] = useState("Last 30 days");
  const [chartView, setChartView] = useState<"7d" | "30d">("30d");

  const handleBack = () => {
    router.back();
  };

  const navigateTo = (screen: string) => {
    if (screen === "dashboard") {
      router.push("/(tabs)/(profile)/creator");
    } else if (screen === "content" || screen === "mycontent") {
      router.push("/(tabs)/(profile)/creator/upload-trip");
    } else if (screen === "earnings") {
      router.push("/(tabs)/(profile)/creator/earnings");
    }
  };

  const maxChartValue = Math.max(...CHART_DATA.map(d => d.value));

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#7C3AED", "#6366F1"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <SafeAreaView edges={["top"]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <ArrowLeft size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerNav}>
              {["Dashboard", "My Content", "Analytics", "Earnings"].map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.navItem, item === "Analytics" && styles.navItemActive]}
                  onPress={() => navigateTo(item.toLowerCase().replace(" ", ""))}
                >
                  <Text style={[styles.navText, item === "Analytics" && styles.navTextActive]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop" }}
              style={styles.headerAvatar}
            />
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.titleSection}>
          <View>
            <Text style={styles.pageTitle}>Performance Analytics</Text>
            <Text style={styles.pageSubtitle}>Track your content performance and audience insights</Text>
          </View>
          <View style={styles.titleActions}>
            <TouchableOpacity style={styles.periodSelector}>
              <Text style={styles.periodText}>{selectedPeriod}</Text>
              <ChevronDown size={16} color="#666" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.exportBtn}>
              <Download size={16} color="#fff" />
              <Text style={styles.exportBtnText}>Export Report</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statsGrid}>
          {STATS.map((stat, index) => (
            <View key={index} style={styles.statCard}>
              <View style={[styles.statIconContainer, { backgroundColor: stat.bgColor }]}>
                <stat.icon size={20} color={stat.color} />
              </View>
              <View style={styles.statContent}>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
              <View style={[styles.statChange, stat.isPositive ? styles.statChangePositive : styles.statChangeNegative]}>
                {stat.isPositive ? (
                  <ArrowUpRight size={12} color="#059669" />
                ) : (
                  <ArrowDownRight size={12} color="#DC2626" />
                )}
                <Text style={[styles.statChangeText, stat.isPositive ? styles.statChangeTextPositive : styles.statChangeTextNegative]}>
                  {stat.change}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.mainContent}>
          <View style={styles.chartSection}>
            <View style={styles.chartCard}>
              <View style={styles.chartHeader}>
                <Text style={styles.chartTitle}>Views Over Time</Text>
                <View style={styles.chartToggle}>
                  <TouchableOpacity 
                    style={[styles.chartToggleBtn, chartView === "7d" && styles.chartToggleBtnActive]}
                    onPress={() => setChartView("7d")}
                  >
                    <Text style={[styles.chartToggleText, chartView === "7d" && styles.chartToggleTextActive]}>7d</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.chartToggleBtn, chartView === "30d" && styles.chartToggleBtnActive]}
                    onPress={() => setChartView("30d")}
                  >
                    <Text style={[styles.chartToggleText, chartView === "30d" && styles.chartToggleTextActive]}>30d</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.chartContainer}>
                <View style={styles.chartYAxis}>
                  <Text style={styles.chartYLabel}>250K</Text>
                  <Text style={styles.chartYLabel}>200K</Text>
                  <Text style={styles.chartYLabel}>150K</Text>
                  <Text style={styles.chartYLabel}>100K</Text>
                  <Text style={styles.chartYLabel}>50K</Text>
                  <Text style={styles.chartYLabel}>0</Text>
                </View>
                <View style={styles.chartArea}>
                  <View style={styles.chartBars}>
                    {CHART_DATA.map((data, index) => (
                      <View key={index} style={styles.chartBarContainer}>
                        <View 
                          style={[
                            styles.chartBar, 
                            { height: `${(data.value / maxChartValue) * 100}%` }
                          ]}
                        >
                          <LinearGradient
                            colors={["#7C3AED", "#A78BFA"]}
                            style={styles.chartBarGradient}
                          />
                        </View>
                        <Text style={styles.chartXLabel}>{data.month}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.topContentCard}>
              <Text style={styles.cardTitle}>Top Performing Content</Text>
              {TOP_CONTENT.map((content, index) => (
                <TouchableOpacity key={content.id} style={styles.contentItem}>
                  <Text style={styles.contentRank}>{index + 1}</Text>
                  <Image source={{ uri: content.image }} style={styles.contentImage} />
                  <View style={styles.contentInfo}>
                    <Text style={styles.contentTitle} numberOfLines={1}>{content.title}</Text>
                    <Text style={styles.contentViews}>{content.views} views</Text>
                  </View>
                  <View style={styles.contentEarnings}>
                    <Text style={styles.contentEarningsValue}>{content.earnings}</Text>
                    <View style={styles.contentChange}>
                      <ArrowUpRight size={10} color="#059669" />
                      <Text style={styles.contentChangeText}>{content.change}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.sideContent}>
            <View style={styles.demographicsCard}>
              <Text style={styles.cardTitle}>Audience Demographics</Text>
              
              <Text style={styles.demographicsSubtitle}>Age Groups</Text>
              {AGE_GROUPS.map((group, index) => (
                <View key={index} style={styles.demographicRow}>
                  <Text style={styles.demographicLabel}>{group.range}</Text>
                  <View style={styles.demographicBarContainer}>
                    <View style={[styles.demographicBar, { width: `${group.percentage}%` }]} />
                  </View>
                  <Text style={styles.demographicValue}>{group.percentage}%</Text>
                </View>
              ))}

              <Text style={[styles.demographicsSubtitle, { marginTop: 16 }]}>Top Locations</Text>
              {TOP_LOCATIONS.map((location, index) => (
                <View key={index} style={styles.demographicRow}>
                  <Text style={styles.demographicLabel}>{location.country}</Text>
                  <View style={styles.demographicBarContainer}>
                    <View style={[styles.demographicBar, { width: `${location.percentage}%`, backgroundColor: "#3B82F6" }]} />
                  </View>
                  <Text style={styles.demographicValue}>{location.percentage}%</Text>
                </View>
              ))}
            </View>

            <View style={styles.engagementCard}>
              <Text style={styles.cardTitle}>Engagement Breakdown</Text>
              <View style={styles.donutContainer}>
                <View style={styles.donutChart}>
                  {ENGAGEMENT_DATA.map((item, index) => {
                    const rotation = ENGAGEMENT_DATA.slice(0, index).reduce((acc, curr) => acc + (curr.value * 3.6), 0);
                    return (
                      <View
                        key={index}
                        style={[
                          styles.donutSegment,
                          {
                            backgroundColor: item.color,
                            transform: [{ rotate: `${rotation}deg` }],
                          }
                        ]}
                      />
                    );
                  })}
                  <View style={styles.donutCenter} />
                </View>
                <View style={styles.donutLegend}>
                  {ENGAGEMENT_DATA.map((item, index) => (
                    <View key={index} style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                      <Text style={styles.legendLabel}>{item.label}</Text>
                      <Text style={styles.legendValue}>{item.value}%</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.bottomSection}>
          <View style={styles.revenueCard}>
            <Text style={styles.cardTitle}>Revenue Insights</Text>
            <View style={styles.revenueMain}>
              <Text style={styles.revenueLabel}>This Month</Text>
              <Text style={styles.revenueValue}>$12,847</Text>
              <View style={styles.revenueChange}>
                <ArrowUpRight size={14} color="#059669" />
                <Text style={styles.revenueChangeText}>+18% from last month</Text>
              </View>
            </View>
            <View style={styles.revenueBreakdown}>
              <View style={styles.revenueItem}>
                <Text style={styles.revenueItemLabel}>Ad Revenue</Text>
                <Text style={styles.revenueItemValue}>$8,420 (65%)</Text>
              </View>
              <View style={styles.revenueItem}>
                <Text style={styles.revenueItemLabel}>Subscriptions</Text>
                <Text style={styles.revenueItemValue}>$3,290 (26%)</Text>
              </View>
              <View style={styles.revenueItem}>
                <Text style={styles.revenueItemLabel}>Brand Deals</Text>
                <Text style={styles.revenueItemValue}>$1,137 (9%)</Text>
              </View>
            </View>
          </View>

          <View style={styles.metricsCard}>
            <Text style={styles.cardTitle}>Content Performance</Text>
            {CONTENT_METRICS.map((metric, index) => (
              <View key={index} style={styles.metricRow}>
                <Text style={styles.metricLabel}>{metric.label}</Text>
                <Text style={styles.metricValue}>{metric.value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.growthCard}>
            <Text style={styles.cardTitle}>Growth Trends</Text>
            <View style={styles.growthGrid}>
              {GROWTH_METRICS.map((metric, index) => (
                <View key={index} style={styles.growthItem}>
                  <Text style={styles.growthLabel}>{metric.label}</Text>
                  <Text style={styles.growthValue}>{metric.value}</Text>
                  <Text style={styles.growthSubtext}>{metric.subtext}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    paddingBottom: 12,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerNav: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
  navItem: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  navItemActive: {
    borderBottomWidth: 2,
    borderBottomColor: "#fff",
  },
  navText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    fontWeight: "500",
  },
  navTextActive: {
    color: "#fff",
    fontWeight: "600",
  },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.5)",
  },
  scrollView: {
    flex: 1,
  },
  titleSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 20,
    backgroundColor: "#fff",
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 13,
    color: "#888",
  },
  titleActions: {
    flexDirection: "row",
    gap: 10,
  },
  periodSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  periodText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  exportBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#7C3AED",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  exportBtnText: {
    fontSize: 13,
    color: "#fff",
    fontWeight: "600",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
    gap: 12,
    backgroundColor: "#fff",
  },
  statCard: {
    width: (width - 44) / 2,
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  statContent: {
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1A1A1A",
  },
  statLabel: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  statChange: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statChangePositive: {
    backgroundColor: "#D1FAE5",
  },
  statChangeNegative: {
    backgroundColor: "#FEE2E2",
  },
  statChangeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  statChangeTextPositive: {
    color: "#059669",
  },
  statChangeTextNegative: {
    color: "#DC2626",
  },
  mainContent: {
    flexDirection: "row",
    padding: 16,
    gap: 16,
  },
  chartSection: {
    flex: 1,
    gap: 16,
  },
  chartCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  chartToggle: {
    flexDirection: "row",
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
    padding: 2,
  },
  chartToggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  chartToggleBtnActive: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  chartToggleText: {
    fontSize: 12,
    color: "#888",
    fontWeight: "500",
  },
  chartToggleTextActive: {
    color: "#1A1A1A",
  },
  chartContainer: {
    flexDirection: "row",
    height: 180,
  },
  chartYAxis: {
    width: 40,
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  chartYLabel: {
    fontSize: 10,
    color: "#999",
    textAlign: "right",
  },
  chartArea: {
    flex: 1,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#E5E5E5",
    marginLeft: 8,
  },
  chartBars: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    paddingHorizontal: 4,
  },
  chartBarContainer: {
    alignItems: "center",
    flex: 1,
  },
  chartBar: {
    width: 20,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 4,
  },
  chartBarGradient: {
    flex: 1,
  },
  chartXLabel: {
    fontSize: 10,
    color: "#999",
    marginTop: 4,
  },
  topContentCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 12,
  },
  contentItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F5F5F5",
  },
  contentRank: {
    width: 20,
    fontSize: 14,
    fontWeight: "700",
    color: "#7C3AED",
  },
  contentImage: {
    width: 44,
    height: 44,
    borderRadius: 8,
    marginRight: 12,
  },
  contentInfo: {
    flex: 1,
  },
  contentTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 2,
  },
  contentViews: {
    fontSize: 12,
    color: "#888",
  },
  contentEarnings: {
    alignItems: "flex-end",
  },
  contentEarningsValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#059669",
  },
  contentChange: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  contentChangeText: {
    fontSize: 11,
    color: "#059669",
  },
  sideContent: {
    width: 160,
    gap: 16,
  },
  demographicsCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  demographicsSubtitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
    marginBottom: 8,
  },
  demographicRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  demographicLabel: {
    width: 50,
    fontSize: 11,
    color: "#666",
  },
  demographicBarContainer: {
    flex: 1,
    height: 6,
    backgroundColor: "#F0F0F0",
    borderRadius: 3,
    marginHorizontal: 6,
    overflow: "hidden",
  },
  demographicBar: {
    height: "100%",
    backgroundColor: "#7C3AED",
    borderRadius: 3,
  },
  demographicValue: {
    width: 28,
    fontSize: 11,
    color: "#888",
    textAlign: "right",
  },
  engagementCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  donutContainer: {
    alignItems: "center",
  },
  donutChart: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#F0F0F0",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    overflow: "hidden",
  },
  donutSegment: {
    position: "absolute",
    width: "50%",
    height: "100%",
    left: "50%",
    transformOrigin: "left center",
  },
  donutCenter: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fff",
  },
  donutLegend: {
    gap: 6,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    flex: 1,
    fontSize: 11,
    color: "#666",
  },
  legendValue: {
    fontSize: 11,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  bottomSection: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
    gap: 12,
  },
  revenueCard: {
    flex: 1,
    minWidth: 180,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  revenueMain: {
    marginBottom: 16,
  },
  revenueLabel: {
    fontSize: 12,
    color: "#888",
    marginBottom: 4,
  },
  revenueValue: {
    fontSize: 28,
    fontWeight: "800",
    color: "#7C3AED",
  },
  revenueChange: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  revenueChangeText: {
    fontSize: 12,
    color: "#059669",
  },
  revenueBreakdown: {
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    paddingTop: 12,
    gap: 8,
  },
  revenueItem: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  revenueItemLabel: {
    fontSize: 12,
    color: "#666",
  },
  revenueItemValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  metricsCard: {
    flex: 1,
    minWidth: 180,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  metricRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F5F5F5",
  },
  metricLabel: {
    fontSize: 12,
    color: "#666",
  },
  metricValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  growthCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  growthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  growthItem: {
    width: (width - 76) / 2,
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
    padding: 14,
  },
  growthLabel: {
    fontSize: 11,
    color: "#888",
    marginBottom: 4,
  },
  growthValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#7C3AED",
  },
  growthSubtext: {
    fontSize: 11,
    color: "#888",
    marginTop: 2,
  },
  bottomSpacer: {
    height: 40,
  },
});
