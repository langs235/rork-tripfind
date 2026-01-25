import React from "react";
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
import {
  Plus,
  Users,
  Plane,
  MapPin,
  Clock,
  Heart,
  ChevronRight,
} from "lucide-react-native";

const { width } = Dimensions.get("window");

interface Trip {
  id: string;
  title: string;
  dates: string;
  days: number;
  budget: string;
  people: number;
  status: "Active" | "Planning";
  tags: string[];
  image: string;
}

interface Recommendation {
  id: string;
  title: string;
  description: string;
  price: string;
  tags: string[];
  vibeMatch: string;
  image: string;
}

interface TimelineItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  color: string;
}

interface BudgetCategory {
  name: string;
  amount: number;
  color: string;
}

const MOCK_TRIPS: Trip[] = [
  {
    id: "1",
    title: "Tokyo Adventure",
    dates: "Mar 15 - Mar 22",
    days: 7,
    budget: "$2,400",
    people: 3,
    status: "Active",
    tags: ["Culture", "Food"],
    image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400",
  },
  {
    id: "2",
    title: "Greek Islands",
    dates: "Jun 10 - Jun 17",
    days: 8,
    budget: "$3,200",
    people: 2,
    status: "Planning",
    tags: ["Beach", "Romance"],
    image: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400",
  },
];

const MOCK_RECOMMENDATIONS: Recommendation[] = [
  {
    id: "1",
    title: "Senso-ji Temple",
    description: "Historic Buddhist temple in Asakusa district",
    price: "Free",
    tags: ["Culture", "Historic"],
    vibeMatch: "Matches your vibe: Culture + Photography + Budget-Friendly",
    image: "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400",
  },
  {
    id: "2",
    title: "Tsukiji Fish Market",
    description: "World's largest fish market and sushi",
    price: "$25",
    tags: ["Food", "Market"],
    vibeMatch: "Matches your vibe: Food + Culture + Morning Activity",
    image: "https://images.unsplash.com/photo-1580442151529-343f2f6e0e27?w=400",
  },
];

const MOCK_TIMELINE: TimelineItem[] = [
  {
    id: "1",
    title: "Flight to Tokyo",
    subtitle: "Terminal 2, Gate B15",
    time: "9:00 AM",
    color: "#3B82F6",
  },
  {
    id: "2",
    title: "Hotel Check-in",
    subtitle: "Shibuya Grand Hotel",
    time: "3:00 PM",
    color: "#10B981",
  },
  {
    id: "3",
    title: "Dinner at Sushi Bar",
    subtitle: "Ginza District",
    time: "7:30 PM",
    color: "#F59E0B",
  },
];

const BUDGET_CATEGORIES: BudgetCategory[] = [
  { name: "Accommodation", amount: 800, color: "#3B82F6" },
  { name: "Food & Dining", amount: 600, color: "#10B981" },
  { name: "Activities", amount: 400, color: "#F59E0B" },
  { name: "Transportation", amount: 300, color: "#EF4444" },
];

const TOTAL_BUDGET = 2400;
const SPENT = 1560;

export default function TripPlannerScreen() {
  const router = useRouter();

  const renderTripCard = (trip: Trip) => (
    <TouchableOpacity
      key={trip.id}
      style={styles.tripCard}
      activeOpacity={0.8}
      onPress={() => router.push(`/(tabs)/(trips)/${trip.id}`)}
    >
      <Image source={{ uri: trip.image }} style={styles.tripImage} />
      <View style={styles.tripInfo}>
        <View style={styles.tripHeader}>
          <Text style={styles.tripTitle}>{trip.title}</Text>
          <View
            style={[
              styles.statusBadge,
              trip.status === "Active" ? styles.activeBadge : styles.planningBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                trip.status === "Active"
                  ? styles.activeText
                  : styles.planningText,
              ]}
            >
              {trip.status}
            </Text>
          </View>
        </View>
        <Text style={styles.tripDates}>{trip.dates}</Text>
        <View style={styles.tripMeta}>
          <Text style={styles.tripMetaText}>
            {trip.days} days • {trip.budget}
          </Text>
          <View style={styles.peopleContainer}>
            <Users size={14} color="#6B7280" />
            <Text style={styles.peopleText}>{trip.people} people</Text>
          </View>
        </View>
        <View style={styles.tagsContainer}>
          {trip.tags.map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderRecommendationCard = (rec: Recommendation) => (
    <View key={rec.id} style={styles.recCard}>
      <Image source={{ uri: rec.image }} style={styles.recImage} />
      <View style={styles.recInfo}>
        <View style={styles.recHeader}>
          <Text style={styles.recTitle}>{rec.title}</Text>
          <Text style={[styles.recPrice, rec.price === "Free" && styles.freePrice]}>
            {rec.price}
          </Text>
        </View>
        <Text style={styles.recDescription}>{rec.description}</Text>
        <View style={styles.recTags}>
          {rec.tags.map((tag, index) => (
            <View key={index} style={styles.recTag}>
              <Text style={styles.recTagText}>{tag}</Text>
            </View>
          ))}
          <TouchableOpacity style={styles.addToTripBtn}>
            <Text style={styles.addToTripText}>Add to trip</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.vibeMatch}>
          <Heart size={12} color="#8B5CF6" fill="#8B5CF6" />
          <Text style={styles.vibeMatchText}>{rec.vibeMatch}</Text>
        </View>
      </View>
    </View>
  );

  const renderPieChart = () => {
    let startAngle = 0;
    return (
      <View style={styles.pieContainer}>
        <View style={styles.pieChart}>
          {BUDGET_CATEGORIES.map((cat, index) => {
            const percentage = cat.amount / TOTAL_BUDGET;
            const rotation = startAngle;
            startAngle += percentage * 360;
            return (
              <View
                key={index}
                style={[
                  styles.pieSlice,
                  {
                    backgroundColor: cat.color,
                    transform: [{ rotate: `${rotation}deg` }],
                  },
                ]}
              />
            );
          })}
          <View style={styles.pieCenter}>
            <Text style={styles.pieCenterText}>${SPENT}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Trip Planner</Text>
          <Text style={styles.headerSubtitle}>Plan your perfect adventure</Text>
        </View>
        <TouchableOpacity style={styles.newTripBtn} onPress={() => router.push('/(tabs)/(trips)/create-trip')}>
          <Plus size={18} color="#fff" />
          <Text style={styles.newTripText}>New Trip</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.mainSection}>
          <View style={styles.tripsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Upcoming Trips</Text>
              <Text style={styles.tripCount}>{MOCK_TRIPS.length} trips</Text>
            </View>
            {MOCK_TRIPS.map(renderTripCard)}

            <View style={styles.timelineSection}>
              <Text style={styles.sectionTitle}>Today's Timeline</Text>
              {MOCK_TIMELINE.map((item) => (
                <View key={item.id} style={styles.timelineItem}>
                  <View style={[styles.timelineDot, { backgroundColor: item.color }]} />
                  <View style={styles.timelineContent}>
                    <Text style={styles.timelineTitle}>{item.title}</Text>
                    <Text style={styles.timelineSubtitle}>{item.subtitle}</Text>
                  </View>
                  <Text style={styles.timelineTime}>{item.time}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.recommendationsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recommendations</Text>
              <TouchableOpacity>
                <Text style={styles.viewAllText}>View all</Text>
              </TouchableOpacity>
            </View>
            {MOCK_RECOMMENDATIONS.map(renderRecommendationCard)}
          </View>
        </View>

        <View style={styles.budgetSection}>
          <Text style={styles.sectionTitle}>Budget Overview</Text>
          <View style={styles.budgetCard}>
            <View style={styles.budgetHeader}>
              <Text style={styles.budgetLabel}>Total Budget</Text>
              <Text style={styles.budgetAmount}>${TOTAL_BUDGET.toLocaleString()}</Text>
            </View>
            <Text style={styles.budgetSpent}>
              ${SPENT.toLocaleString()} spent • ${(TOTAL_BUDGET - SPENT).toLocaleString()} remaining
            </Text>

            {renderPieChart()}

            <View style={styles.budgetLegend}>
              {BUDGET_CATEGORIES.map((cat, index) => (
                <View key={index} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: cat.color }]} />
                  <Text style={styles.legendName}>{cat.name}</Text>
                  <Text style={styles.legendAmount}>${cat.amount}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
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
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: "#1F2937",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 2,
  },
  newTripBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3B82F6",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  newTripText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600" as const,
  },
  content: {
    padding: 20,
  },
  mainSection: {
    flexDirection: "column",
  },
  tripsSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  tripCount: {
    fontSize: 14,
    color: "#6B7280",
  },
  tripCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  tripImage: {
    width: 80,
    height: 100,
  },
  tripInfo: {
    flex: 1,
    padding: 12,
  },
  tripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tripTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  activeBadge: {
    backgroundColor: "#D1FAE5",
  },
  planningBadge: {
    backgroundColor: "#DBEAFE",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "500" as const,
  },
  activeText: {
    color: "#059669",
  },
  planningText: {
    color: "#3B82F6",
  },
  tripDates: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  tripMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 12,
  },
  tripMetaText: {
    fontSize: 12,
    color: "#6B7280",
  },
  peopleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  peopleText: {
    fontSize: 12,
    color: "#6B7280",
  },
  tagsContainer: {
    flexDirection: "row",
    gap: 6,
    marginTop: 8,
  },
  tag: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  tagText: {
    fontSize: 11,
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  timelineSection: {
    marginTop: 24,
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#1F2937",
  },
  timelineSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 1,
  },
  timelineTime: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500" as const,
  },
  recommendationsSection: {
    marginBottom: 24,
  },
  viewAllText: {
    fontSize: 14,
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  recCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  recImage: {
    width: "100%",
    height: 140,
  },
  recInfo: {
    padding: 12,
  },
  recHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  recTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  recPrice: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#3B82F6",
  },
  freePrice: {
    color: "#10B981",
  },
  recDescription: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },
  recTags: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    flexWrap: "wrap",
  },
  recTag: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  recTagText: {
    fontSize: 11,
    color: "#6B7280",
    fontWeight: "500" as const,
  },
  addToTripBtn: {
    marginLeft: "auto",
  },
  addToTripText: {
    fontSize: 12,
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  vibeMatch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  vibeMatchText: {
    fontSize: 11,
    color: "#8B5CF6",
  },
  budgetSection: {
    marginBottom: 24,
  },
  budgetCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  budgetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  budgetLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  budgetAmount: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#1F2937",
  },
  budgetSpent: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },
  pieContainer: {
    alignItems: "center",
    marginVertical: 20,
  },
  pieChart: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#E5E7EB",
    overflow: "hidden",
    position: "relative",
  },
  pieSlice: {
    position: "absolute",
    width: "50%",
    height: "100%",
    right: 0,
    transformOrigin: "left center",
  },
  pieCenter: {
    position: "absolute",
    top: 30,
    left: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  pieCenterText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  budgetLegend: {
    gap: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendName: {
    flex: 1,
    fontSize: 13,
    color: "#6B7280",
  },
  legendAmount: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#1F2937",
  },
});
