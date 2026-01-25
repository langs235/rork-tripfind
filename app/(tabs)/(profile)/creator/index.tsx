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
  Users,
  DollarSign,
  Eye,
  Star,
  Video,
  BarChart3,
  Wallet,
  TrendingUp,
  Handshake,
  Shield,
  ChevronRight,
  Check,
} from "lucide-react-native";

const { width } = Dimensions.get("window");

const STATS = [
  { value: "50K+", label: "Active Creators" },
  { value: "$2M+", label: "Paid Out Monthly" },
  { value: "100M+", label: "Monthly Views" },
  { value: "4.9★", label: "Creator Rating" },
];

const FEATURES = [
  {
    icon: Video,
    title: "Content Studio",
    description: "Upload trips, reels, and shorts with our intuitive content tools. Edit, schedule, and publish content seamlessly.",
    highlights: ["Bulk upload & scheduling", "Built-in video editor", "Auto tagging & SEO"],
    color: "#7C3AED",
    bgColor: "#F3E8FF",
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description: "Track performance, understand your audience, and optimize your content strategy with real-time insights.",
    highlights: ["Real-time dashboard", "Audience demographics", "Revenue tracking"],
    color: "#059669",
    bgColor: "#D1FAE5",
  },
  {
    icon: Wallet,
    title: "Monetization Tools",
    description: "Multiple revenue streams to maximize your earnings. Get paid for views, sponsorships, and premium content.",
    highlights: ["Per-view earnings", "Brand partnerships", "Premium subscriptions"],
    color: "#F59E0B",
    bgColor: "#FEF3C7",
  },
  {
    icon: TrendingUp,
    title: "Audience Growth",
    description: "Powerful promotion and cross-promotion tools to help you reach millions of travelers.",
    highlights: ["Smart discovery algorithm", "Cross-platform sharing", "Collaboration features"],
    color: "#EC4899",
    bgColor: "#FCE7F3",
  },
  {
    icon: Handshake,
    title: "Brand Deals Hub",
    description: "Connect with brands, hotels, and agencies. Manage sponsorships and partnerships in one place.",
    highlights: ["Brand marketplace", "Deal management", "Payment protection"],
    color: "#3B82F6",
    bgColor: "#DBEAFE",
  },
  {
    icon: Shield,
    title: "Content Protection",
    description: "Advanced tools to protect your original content, watermarking, and anti-theft measures.",
    highlights: ["Automatic watermarks", "DMCA claims", "Content monitoring"],
    color: "#6366F1",
    bgColor: "#E0E7FF",
  },
];

const CREATOR_SHOWCASE = {
  name: "Sarah Adventures",
  handle: "@sarahadventures",
  avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
  coverImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
  monthlyViews: "2.4M",
  earnings: "$8,420",
};

export default function CreatorLandingScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");

  const handleBack = () => {
    router.back();
  };

  const handleStartCreating = () => {
    router.push("/(tabs)/(profile)/creator/upload-trip");
  };



  const navigateTo = (screen: string) => {
    if (screen === "dashboard") {
      router.push("/(tabs)/(profile)/creator/analytics");
    } else if (screen === "content") {
      router.push("/(tabs)/(profile)/creator/upload-trip");
    } else if (screen === "analytics") {
      router.push("/(tabs)/(profile)/creator/analytics");
    } else if (screen === "earnings") {
      router.push("/(tabs)/(profile)/creator/earnings");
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
          <View style={styles.headerTopRow}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <ArrowLeft size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerRight}>
              <TouchableOpacity style={styles.getStartedBtn} onPress={handleStartCreating}>
                <Text style={styles.getStartedText}>Get Started</Text>
              </TouchableOpacity>
              <Image
                source={{ uri: CREATOR_SHOWCASE.avatar }}
                style={styles.headerAvatar}
              />
            </View>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.headerNavContainer}
            style={styles.headerNavScroll}
          >
            {["Dashboard", "My Content", "Analytics", "Earnings"].map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.navItem}
                onPress={() => navigateTo(item.toLowerCase().replace(" ", ""))}
              >
                <Text style={styles.navText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.heroSection}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>Join 50,000+ Travel Creators</Text>
          </View>
          <Text style={styles.heroTitle}>Turn Your Travel Stories{"\n"}Into Income</Text>
          <Text style={styles.heroSubtitle}>
            Share your trips, inspire millions, and earn money doing what you love. TripFind
            Creator Tools give you everything you need to monetize your travel content.
          </Text>

          <View style={styles.heroButtons}>
            <TouchableOpacity style={styles.primaryButton} onPress={handleStartCreating}>
              <Text style={styles.primaryButtonText}>Start Creating Free</Text>
            </TouchableOpacity>

          </View>

          <View style={styles.heroNotes}>
            <View style={styles.heroNote}>
              <Check size={14} color="#059669" />
              <Text style={styles.heroNoteText}>No credit card required</Text>
            </View>
            <View style={styles.heroNote}>
              <Check size={14} color="#059669" />
              <Text style={styles.heroNoteText}>Free forever plan</Text>
            </View>
          </View>

          <View style={styles.creatorCard}>
            <Image source={{ uri: CREATOR_SHOWCASE.coverImage }} style={styles.creatorCover} />
            <View style={styles.creatorOverlay}>
              <View style={styles.creatorInfo}>
                <Image source={{ uri: CREATOR_SHOWCASE.avatar }} style={styles.creatorAvatar} />
                <View>
                  <Text style={styles.creatorName}>{CREATOR_SHOWCASE.name}</Text>
                  <Text style={styles.creatorHandle}>{CREATOR_SHOWCASE.handle}</Text>
                </View>
              </View>
              <View style={styles.creatorStats}>
                <View style={styles.creatorStatItem}>
                  <Text style={styles.creatorStatLabel}>Monthly Views</Text>
                  <Text style={styles.creatorStatValue}>{CREATOR_SHOWCASE.monthlyViews}</Text>
                </View>
                <View style={styles.creatorStatItem}>
                  <Text style={styles.creatorStatLabel}>Earnings</Text>
                  <Text style={styles.creatorStatValue}>{CREATOR_SHOWCASE.earnings}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.statsSection}>
          {STATS.map((stat, index) => (
            <View key={index} style={styles.statItem}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.featuresSection}>
          <Text style={styles.featuresSectionLabel}>POWERFUL FEATURES</Text>
          <Text style={styles.featuresSectionTitle}>Everything You Need to Succeed</Text>
          <Text style={styles.featuresSectionSubtitle}>
            Professional creator tools designed to help you grow your audience
            and maximize your earnings
          </Text>

          <View style={styles.featuresGrid}>
            {FEATURES.map((feature, index) => (
              <View key={index} style={styles.featureCard}>
                <View style={[styles.featureIconContainer, { backgroundColor: feature.bgColor }]}>
                  <feature.icon size={24} color={feature.color} />
                </View>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
                <View style={styles.featureHighlights}>
                  {feature.highlights.map((highlight, hIndex) => (
                    <View key={hIndex} style={styles.highlightItem}>
                      <Check size={12} color="#059669" />
                      <Text style={styles.highlightText}>{highlight}</Text>
                    </View>
                  ))}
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
            <Text style={styles.ctaTitle}>Ready to Start Earning?</Text>
            <Text style={styles.ctaSubtitle}>
              Join thousands of creators already monetizing their travel content
            </Text>
            <TouchableOpacity style={styles.ctaButton} onPress={handleStartCreating}>
              <Text style={styles.ctaButtonText}>Create Your First Trip</Text>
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
    paddingBottom: 8,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerNavScroll: {
    flexGrow: 0,
  },
  headerNavContainer: {
    paddingHorizontal: 12,
    gap: 8,
  },
  navItem: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 20,
    minWidth: 90,
    alignItems: "center",
  },
  navText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  getStartedBtn: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  getStartedText: {
    color: "#7C3AED",
    fontSize: 13,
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
  heroSection: {
    padding: 24,
    backgroundColor: "#fff",
  },
  heroBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#F3E8FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 16,
  },
  heroBadgeText: {
    color: "#7C3AED",
    fontSize: 12,
    fontWeight: "600",
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: "#1A1A1A",
    lineHeight: 40,
    marginBottom: 12,
  },
  heroSubtitle: {
    fontSize: 15,
    color: "#666",
    lineHeight: 22,
    marginBottom: 24,
  },
  heroButtons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: "#7C3AED",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    flex: 1,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    flex: 1,
  },
  secondaryButtonText: {
    color: "#7C3AED",
    fontSize: 15,
    fontWeight: "600",
  },
  heroNotes: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 24,
  },
  heroNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  heroNoteText: {
    fontSize: 13,
    color: "#666",
  },
  creatorCard: {
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  creatorCover: {
    width: "100%",
    height: 180,
  },
  creatorOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(255,255,255,0.95)",
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  creatorInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  creatorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#7C3AED",
  },
  creatorName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  creatorHandle: {
    fontSize: 13,
    color: "#666",
  },
  creatorStats: {
    flexDirection: "row",
    gap: 20,
  },
  creatorStatItem: {
    alignItems: "flex-end",
  },
  creatorStatLabel: {
    fontSize: 11,
    color: "#888",
  },
  creatorStatValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#7C3AED",
  },
  statsSection: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 24,
    paddingHorizontal: 16,
    marginTop: 8,
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "800",
    color: "#7C3AED",
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  featuresSection: {
    padding: 24,
    backgroundColor: "#fff",
    marginTop: 8,
  },
  featuresSectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#7C3AED",
    letterSpacing: 1,
    textAlign: "center",
    marginBottom: 8,
  },
  featuresSectionTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1A1A1A",
    textAlign: "center",
    marginBottom: 8,
  },
  featuresSectionSubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  featureCard: {
    width: (width - 64) / 2,
    backgroundColor: "#FAFAFA",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  featureIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 12,
    color: "#666",
    lineHeight: 18,
    marginBottom: 12,
  },
  featureHighlights: {
    gap: 6,
  },
  highlightItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  highlightText: {
    fontSize: 11,
    color: "#444",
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
    fontSize: 24,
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
