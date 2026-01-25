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
  TrendingUp,
  Eye,
  Users,
  DollarSign,
  Play,
  Crown,
  Handshake,
  ChevronRight,
  ArrowUpRight,
  Zap,
  Target,
  Globe,
} from "lucide-react-native";

const { width } = Dimensions.get("window");

const MONTHLY_EARNINGS = {
  total: "$12,847",
  change: "+18%",
  breakdown: [
    { label: "Content Views", amount: "$8,420", color: "#7C3AED" },
    { label: "Subscriptions", amount: "$3,290", color: "#059669" },
    { label: "Brand Deals", amount: "$1,137", color: "#F59E0B" },
  ],
};

const REVENUE_STREAMS = [
  {
    icon: Eye,
    title: "Per-View Payments",
    description: "Earn $0.002-$0.008 per view depending on engagement and audience retention.",
    color: "#7C3AED",
    bgColor: "#F3E8FF",
  },
  {
    icon: Crown,
    title: "Premium Subscriptions",
    description: "Offer exclusive content to subscribers and keep 80% of revenue.",
    color: "#F59E0B",
    bgColor: "#FEF3C7",
  },
  {
    icon: Handshake,
    title: "Sponsored Content",
    description: "Partner with brands and earn $500-$50,000 per campaign.",
    color: "#059669",
    bgColor: "#D1FAE5",
  },
];

const CREATOR_PROFILE = {
  name: "Alex Journey",
  avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
  followers: "847K",
  engagementRate: "94%",
  avgEarnings: "$9.2K",
  recentActivity: [
    { type: "view", count: "12.4K", label: "views today" },
    { type: "like", count: "2.1K", label: "likes today" },
    { type: "comment", count: "342", label: "comments today" },
  ],
};

const REACH_FEATURES = [
  {
    icon: Zap,
    title: "Smart Discovery",
    description: "AI-powered algorithm promotes your content to travelers interested in your destinations.",
  },
  {
    icon: Target,
    title: "Targeted Reach",
    description: "Get your content seen by travelers planning trips to your featured locations.",
  },
  {
    icon: Globe,
    title: "Global Audience",
    description: "Reach millions of travelers from 190+ countries actively planning their next adventure.",
  },
];

export default function EarningsScreen() {
  const router = useRouter();

  const handleBack = () => {
    router.back();
  };

  const navigateTo = (screen: string) => {
    if (screen === "dashboard") {
      router.push("/(tabs)/(profile)/creator");
    } else if (screen === "content" || screen === "mycontent") {
      router.push("/(tabs)/(profile)/creator/upload-trip");
    } else if (screen === "analytics") {
      router.push("/(tabs)/(profile)/creator/analytics");
    }
  };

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
                  style={[styles.navItem, item === "Earnings" && styles.navItemActive]}
                  onPress={() => navigateTo(item.toLowerCase().replace(" ", ""))}
                >
                  <Text style={[styles.navText, item === "Earnings" && styles.navTextActive]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Image
              source={{ uri: CREATOR_PROFILE.avatar }}
              style={styles.headerAvatar}
            />
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>MAXIMIZE EARNINGS</Text>
            <Text style={styles.sectionTitle}>Turn Views into Revenue</Text>
            <Text style={styles.sectionSubtitle}>
              Get paid for every view, like, and share. Our revenue model is
              designed to reward quality content and engaged audiences.
            </Text>
          </View>

          <View style={styles.revenueStreams}>
            {REVENUE_STREAMS.map((stream, index) => (
              <View key={index} style={styles.revenueCard}>
                <View style={[styles.revenueIconContainer, { backgroundColor: stream.bgColor }]}>
                  <stream.icon size={20} color={stream.color} />
                </View>
                <View style={styles.revenueContent}>
                  <Text style={styles.revenueTitle}>{stream.title}</Text>
                  <Text style={styles.revenueDescription}>{stream.description}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.earningsCard}>
            <View style={styles.earningsHeader}>
              <Text style={styles.earningsLabel}>Monthly Earnings</Text>
              <View style={styles.earningsChange}>
                <TrendingUp size={14} color="#059669" />
                <Text style={styles.earningsChangeText}>{MONTHLY_EARNINGS.change}</Text>
              </View>
            </View>
            <Text style={styles.earningsTotal}>{MONTHLY_EARNINGS.total}</Text>
            <View style={styles.earningsBreakdown}>
              {MONTHLY_EARNINGS.breakdown.map((item, index) => (
                <View key={index} style={styles.breakdownItem}>
                  <View style={styles.breakdownRow}>
                    <View style={[styles.breakdownDot, { backgroundColor: item.color }]} />
                    <Text style={styles.breakdownLabel}>{item.label}</Text>
                  </View>
                  <Text style={styles.breakdownAmount}>{item.amount}</Text>
                </View>
              ))}
            </View>
            <View style={styles.earningsBar}>
              <View style={[styles.earningsBarSegment, { flex: 65, backgroundColor: "#7C3AED" }]} />
              <View style={[styles.earningsBarSegment, { flex: 26, backgroundColor: "#059669" }]} />
              <View style={[styles.earningsBarSegment, { flex: 9, backgroundColor: "#F59E0B", borderTopRightRadius: 4, borderBottomRightRadius: 4 }]} />
            </View>
          </View>
        </View>

        <View style={styles.creatorSection}>
          <View style={styles.creatorCard}>
            <View style={styles.creatorHeader}>
              <Image source={{ uri: CREATOR_PROFILE.avatar }} style={styles.creatorAvatar} />
              <View style={styles.creatorInfo}>
                <Text style={styles.creatorName}>{CREATOR_PROFILE.name}</Text>
                <Text style={styles.creatorSubtitle}>Travel Creator</Text>
              </View>
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>✓ Verified</Text>
              </View>
            </View>
            <View style={styles.creatorStats}>
              <View style={styles.creatorStatItem}>
                <Text style={styles.creatorStatValue}>{CREATOR_PROFILE.followers}</Text>
                <Text style={styles.creatorStatLabel}>Followers</Text>
              </View>
              <View style={styles.creatorStatItem}>
                <Text style={styles.creatorStatValue}>{CREATOR_PROFILE.engagementRate}</Text>
                <Text style={styles.creatorStatLabel}>Engagement</Text>
              </View>
              <View style={styles.creatorStatItem}>
                <Text style={styles.creatorStatValue}>{CREATOR_PROFILE.avgEarnings}</Text>
                <Text style={styles.creatorStatLabel}>Avg. Monthly</Text>
              </View>
            </View>
          </View>

          <View style={styles.activityCard}>
            <Text style={styles.activityTitle}>Recent Activity</Text>
            {CREATOR_PROFILE.recentActivity.map((activity, index) => (
              <View key={index} style={styles.activityRow}>
                <View style={styles.activityDot} />
                <Text style={styles.activityCount}>{activity.count}</Text>
                <Text style={styles.activityLabel}>{activity.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.reachSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>EXPAND YOUR REACH</Text>
            <Text style={styles.sectionTitle}>Reach Millions of Travelers</Text>
            <Text style={styles.sectionSubtitle}>
              Our AI-powered discovery algorithm puts your content in front of the
              right audience at the right time.
            </Text>
          </View>

          <View style={styles.reachFeatures}>
            {REACH_FEATURES.map((feature, index) => (
              <View key={index} style={styles.reachCard}>
                <View style={styles.reachIconContainer}>
                  <feature.icon size={20} color="#7C3AED" />
                </View>
                <View style={styles.reachContent}>
                  <Text style={styles.reachTitle}>{feature.title}</Text>
                  <Text style={styles.reachDescription}>{feature.description}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.ctaSection}>
          <LinearGradient
            colors={["#7C3AED", "#6366F1"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaTitle}>Start Earning Today</Text>
            <Text style={styles.ctaSubtitle}>
              Upload your first trip and start building your audience
            </Text>
            <TouchableOpacity 
              style={styles.ctaButton}
              onPress={() => router.push("/(tabs)/(profile)/creator/upload-trip")}
            >
              <Text style={styles.ctaButtonText}>Upload New Trip</Text>
              <ChevronRight size={20} color="#7C3AED" />
            </TouchableOpacity>
          </LinearGradient>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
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
  section: {
    padding: 24,
    backgroundColor: "#fff",
  },
  sectionHeader: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#7C3AED",
    letterSpacing: 1,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1A1A1A",
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  revenueStreams: {
    gap: 12,
    marginBottom: 24,
  },
  revenueCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 16,
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  revenueIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  revenueContent: {
    flex: 1,
  },
  revenueTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  revenueDescription: {
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
  },
  earningsCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  earningsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  earningsLabel: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  earningsChange: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  earningsChangeText: {
    fontSize: 12,
    color: "#059669",
    fontWeight: "600",
  },
  earningsTotal: {
    fontSize: 36,
    fontWeight: "800",
    color: "#1A1A1A",
    marginBottom: 16,
  },
  earningsBreakdown: {
    gap: 10,
    marginBottom: 16,
  },
  breakdownItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  breakdownRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  breakdownDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  breakdownLabel: {
    fontSize: 13,
    color: "#666",
  },
  breakdownAmount: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  earningsBar: {
    flexDirection: "row",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: "#F0F0F0",
  },
  earningsBarSegment: {
    height: "100%",
  },
  creatorSection: {
    padding: 24,
    backgroundColor: "#fff",
    marginTop: 8,
    flexDirection: "row",
    gap: 16,
  },
  creatorCard: {
    flex: 1,
    backgroundColor: "#FAFAFA",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  creatorHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  creatorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#7C3AED",
  },
  creatorInfo: {
    flex: 1,
    marginLeft: 12,
  },
  creatorName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  creatorSubtitle: {
    fontSize: 12,
    color: "#666",
  },
  verifiedBadge: {
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  verifiedText: {
    fontSize: 10,
    color: "#059669",
    fontWeight: "600",
  },
  creatorStats: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  creatorStatItem: {
    alignItems: "center",
  },
  creatorStatValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#7C3AED",
  },
  creatorStatLabel: {
    fontSize: 11,
    color: "#888",
    marginTop: 2,
  },
  activityCard: {
    width: 140,
    backgroundColor: "#FAFAFA",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  activityTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 12,
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  activityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#7C3AED",
  },
  activityCount: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  activityLabel: {
    fontSize: 11,
    color: "#888",
  },
  reachSection: {
    padding: 24,
    backgroundColor: "#fff",
    marginTop: 8,
  },
  reachFeatures: {
    gap: 12,
  },
  reachCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 16,
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  reachIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
  },
  reachContent: {
    flex: 1,
  },
  reachTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  reachDescription: {
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
  },
  ctaSection: {
    padding: 24,
    marginTop: 8,
  },
  ctaGradient: {
    borderRadius: 20,
    padding: 32,
    alignItems: "center",
  },
  ctaTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 8,
    textAlign: "center",
  },
  ctaSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    textAlign: "center",
    marginBottom: 20,
  },
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  ctaButtonText: {
    color: "#7C3AED",
    fontSize: 15,
    fontWeight: "700",
  },
  bottomSpacer: {
    height: 40,
  },
});
