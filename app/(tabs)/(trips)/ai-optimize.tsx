import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import PremiumPrompt from "@/components/PremiumPrompt";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Clock,
  DollarSign,
  Star,
  Users,
  Plane,
  Building,
  Utensils,
  MapPin,
  AlertTriangle,
  Zap,
} from "lucide-react-native";

interface DayItinerary {
  day: number;
  date: string;
  activities: number;
  cost: string;
  items: ItineraryItem[];
}

interface ItineraryItem {
  id: string;
  title: string;
  time: string;
  location: string;
  cost: string;
  type: "flight" | "hotel" | "activity" | "food";
}

const INTEREST_TAGS = [
  "Culture",
  "Food",
  "Nature",
  "Adventure",
  "Photography",
  "Shopping",
  "Nightlife",
  "History",
  "Art",
  "Relaxation",
];

const ITINERARY_DAYS: DayItinerary[] = [
  {
    day: 1,
    date: "March 15",
    activities: 5,
    cost: "$220",
    items: [
      { id: "1", title: "Flight Arrival", time: "8:00 AM", location: "Narita Airport", cost: "-", type: "flight" },
      { id: "2", title: "Hotel Check-in", time: "2:00 PM", location: "Shibuya Grand", cost: "$85", type: "hotel" },
      { id: "3", title: "Dinner at Sushi Bar", time: "7:30 PM", location: "Shibuya District", cost: "$65", type: "food" },
    ],
  },
  {
    day: 2,
    date: "March 16",
    activities: 4,
    cost: "$145",
    items: [
      { id: "4", title: "Senso-ji Temple", time: "9:00 AM", location: "Asakusa", cost: "Free", type: "activity" },
      { id: "5", title: "Tsukiji Fish Market", time: "11:00 AM", location: "Tsukiji", cost: "$25", type: "activity" },
    ],
  },
];

const DETECTED_ISSUES = [
  "Day 2: 45 min travel between Asakusa and Tsukiji – can optimize",
  "Day 3: Budget exceeds $400 – rebalance recommended",
  "Day 5: Only 2 activities – add more based on preferences",
];

export default function AIOptimizeScreen() {
  const router = useRouter();
  const [travelPace, setTravelPace] = useState("Moderate");
  const [priorityFocus, setPriorityFocus] = useState("Balance budget");
  const [selectedTags, setSelectedTags] = useState(["Culture", "Food", "Nature"]);
  const [expandedDays, setExpandedDays] = useState<number[]>([1, 2]);
  const [showAllDays, setShowAllDays] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [showPremiumPrompt, setShowPremiumPrompt] = useState(false);
  const [optimizationCount, setOptimizationCount] = useState(0);

  const paceOptions = [
    { label: "Relaxed", description: "2-3 activities per day" },
    { label: "Moderate", description: "4-5 activities per day" },
    { label: "Packed", description: "6+ activities per day" },
  ];

  const priorityOptions = [
    { icon: <Clock size={16} color="#3B82F6" />, label: "Minimize travel time" },
    { icon: <DollarSign size={16} color="#10B981" />, label: "Balance budget" },
    { icon: <Star size={16} color="#F59E0B" />, label: "Prioritize top-rated" },
    { icon: <Users size={16} color="#8B5CF6" />, label: "Group-friendly" },
  ];

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleDayExpanded = (day: number) => {
    setExpandedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const getItemIcon = (type: string) => {
    switch (type) {
      case "flight":
        return <Plane size={14} color="#3B82F6" />;
      case "hotel":
        return <Building size={14} color="#8B5CF6" />;
      case "food":
        return <Utensils size={14} color="#F59E0B" />;
      default:
        return <MapPin size={14} color="#10B981" />;
    }
  };

  const getItemColor = (type: string) => {
    switch (type) {
      case "flight":
        return "#3B82F6";
      case "hotel":
        return "#8B5CF6";
      case "food":
        return "#F59E0B";
      default:
        return "#10B981";
    }
  };

  return (
    <>
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ChevronLeft size={20} color="#6B7280" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>AI Optimize Itinerary</Text>
            <Text style={styles.headerSubtitle}>Tokyo Adventure • 7 days</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.helpBtn}>
          <Text style={styles.helpBtnText}>?</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.stepCard}>
          <View style={styles.stepHeader}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepInfo}>
              <Text style={styles.stepTitle}>Step 1: Your Preferences</Text>
              <Text style={styles.stepSubtitle}>Tell AI what matters most to you.</Text>
            </View>
          </View>

          <View style={styles.preferencesGrid}>
            <View style={styles.preferenceColumn}>
              <Text style={styles.preferenceLabel}>Travel Pace</Text>
              {paceOptions.map((option) => (
                <TouchableOpacity
                  key={option.label}
                  style={[
                    styles.paceOption,
                    travelPace === option.label && styles.paceOptionSelected,
                  ]}
                  onPress={() => setTravelPace(option.label)}
                >
                  <Text
                    style={[
                      styles.paceOptionLabel,
                      travelPace === option.label && styles.paceOptionLabelSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Text style={styles.paceOptionDesc}>{option.description}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.preferenceColumn}>
              <Text style={styles.preferenceLabel}>Priority Focus</Text>
              {priorityOptions.map((option) => (
                <TouchableOpacity
                  key={option.label}
                  style={[
                    styles.priorityOption,
                    priorityFocus === option.label && styles.priorityOptionSelected,
                  ]}
                  onPress={() => setPriorityFocus(option.label)}
                >
                  {option.icon}
                  <Text
                    style={[
                      styles.priorityOptionLabel,
                      priorityFocus === option.label && styles.priorityOptionLabelSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.tagsSection}>
            <Text style={styles.preferenceLabel}>Interest Tags (Select up to 5)</Text>
            <View style={styles.tagsGrid}>
              {INTEREST_TAGS.map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[
                    styles.tagChip,
                    selectedTags.includes(tag) && styles.tagChipSelected,
                  ]}
                  onPress={() => toggleTag(tag)}
                >
                  <Text
                    style={[
                      styles.tagChipText,
                      selectedTags.includes(tag) && styles.tagChipTextSelected,
                    ]}
                  >
                    {tag}
                  </Text>
                  {selectedTags.includes(tag) && (
                    <View style={styles.tagCheckmark}>
                      <Text style={styles.tagCheckmarkText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.stepCard}>
          <View style={styles.stepHeader}>
            <View style={[styles.stepNumber, styles.stepNumberInactive]}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepInfo}>
              <Text style={styles.stepTitle}>Step 2: Current Itinerary</Text>
              <Text style={styles.stepSubtitle}>Review what you have planned</Text>
            </View>
          </View>

          {ITINERARY_DAYS.map((day) => (
            <View key={day.day} style={styles.dayCard}>
              <TouchableOpacity
                style={styles.dayHeader}
                onPress={() => toggleDayExpanded(day.day)}
              >
                <View style={styles.dayInfo}>
                  <Text style={styles.dayTitle}>Day {day.day} - {day.date}</Text>
                  <Text style={styles.dayMeta}>
                    {day.activities} activities • {day.cost}
                  </Text>
                </View>
                <View style={styles.dayActions}>
                  <TouchableOpacity style={styles.dayEditBtn}>
                    <Text style={styles.dayEditText}>Edit</Text>
                  </TouchableOpacity>
                  {expandedDays.includes(day.day) ? (
                    <ChevronUp size={18} color="#6B7280" />
                  ) : (
                    <ChevronDown size={18} color="#6B7280" />
                  )}
                </View>
              </TouchableOpacity>

              {expandedDays.includes(day.day) && (
                <View style={styles.dayItems}>
                  {day.items.map((item) => (
                    <View key={item.id} style={styles.itineraryItem}>
                      <View
                        style={[
                          styles.itemDot,
                          { backgroundColor: getItemColor(item.type) },
                        ]}
                      >
                        {getItemIcon(item.type)}
                      </View>
                      <View style={styles.itemContent}>
                        <Text style={styles.itemTitle}>{item.title}</Text>
                        <Text style={styles.itemMeta}>
                          {item.time} • {item.location}
                        </Text>
                      </View>
                      <Text style={styles.itemCost}>{item.cost}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))}

          <TouchableOpacity
            style={styles.viewAllBtn}
            onPress={() => setShowAllDays(!showAllDays)}
          >
            <Text style={styles.viewAllText}>View all 7 days</Text>
            <ChevronDown size={16} color="#3B82F6" />
          </TouchableOpacity>
        </View>

        <View style={styles.issuesCard}>
          <View style={styles.issuesHeader}>
            <AlertTriangle size={18} color="#F59E0B" />
            <Text style={styles.issuesTitle}>AI Detected Issues</Text>
          </View>
          {DETECTED_ISSUES.map((issue, index) => (
            <View key={index} style={styles.issueItem}>
              <Text style={styles.issueBullet}>•</Text>
              <Text style={styles.issueText}>{issue}</Text>
            </View>
          ))}
        </View>

        <View style={styles.optimizeSection}>
          <View style={styles.optimizeIcon}>
            <Sparkles size={32} color="#8B5CF6" />
          </View>
          <Text style={styles.optimizeTitle}>Ready to Optimize?</Text>
          <Text style={styles.optimizeSubtitle}>
            AI will analyze your preferences and suggest the perfect itinerary.
          </Text>

          <View style={styles.navigationRow}>
            <TouchableOpacity style={styles.navBtn}>
              <ChevronLeft size={20} color="#6B7280" />
            </TouchableOpacity>
            <Text style={styles.navText}>1 / 6</Text>
            <TouchableOpacity style={styles.navBtn}>
              <ChevronRight size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={styles.startOptimizeBtn}
            onPress={() => {
              const newCount = optimizationCount + 1;
              setOptimizationCount(newCount);
              if (newCount >= 2) {
                setTimeout(() => setShowPremiumPrompt(true), 500);
              }
            }}
          >
            <Zap size={18} color="#fff" />
            <Text style={styles.startOptimizeText}>Start AI Optimization</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>

      <PremiumPrompt
        visible={showPremiumPrompt}
        onClose={() => setShowPremiumPrompt(false)}
        context="ai"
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
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#1F2937",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  helpBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    justifyContent: "center",
    alignItems: "center",
  },
  helpBtnText: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500" as const,
  },
  content: {
    padding: 16,
  },
  stepCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  stepHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 16,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
  },
  stepNumberInactive: {
    backgroundColor: "#9CA3AF",
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#fff",
  },
  stepInfo: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  stepSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  preferencesGrid: {
    flexDirection: "column",
    gap: 20,
  },
  preferenceColumn: {},
  preferenceLabel: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#374151",
    marginBottom: 10,
  },
  paceOption: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 8,
    backgroundColor: "#fff",
  },
  paceOptionSelected: {
    borderColor: "#3B82F6",
    backgroundColor: "#EFF6FF",
  },
  paceOptionLabel: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#1F2937",
  },
  paceOptionLabelSelected: {
    color: "#3B82F6",
  },
  paceOptionDesc: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  priorityOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 8,
    backgroundColor: "#fff",
  },
  priorityOptionSelected: {
    borderColor: "#3B82F6",
    backgroundColor: "#EFF6FF",
  },
  priorityOptionLabel: {
    fontSize: 14,
    color: "#1F2937",
  },
  priorityOptionLabelSelected: {
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  tagsSection: {
    marginTop: 20,
  },
  tagsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
  },
  tagChipSelected: {
    borderColor: "#3B82F6",
    backgroundColor: "#EFF6FF",
  },
  tagChipText: {
    fontSize: 13,
    color: "#6B7280",
  },
  tagChipTextSelected: {
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  tagCheckmark: {
    marginLeft: 6,
  },
  tagCheckmarkText: {
    fontSize: 12,
    color: "#3B82F6",
  },
  dayCard: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    marginBottom: 10,
    overflow: "hidden",
  },
  dayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#F9FAFB",
  },
  dayInfo: {},
  dayTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  dayMeta: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  dayActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dayEditBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: "#EFF6FF",
  },
  dayEditText: {
    fontSize: 12,
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  dayItems: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  itineraryItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  itemDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#1F2937",
  },
  itemMeta: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
  },
  itemCost: {
    fontSize: 12,
    color: "#1F2937",
    fontWeight: "500" as const,
  },
  viewAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
  },
  viewAllText: {
    fontSize: 13,
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  issuesCard: {
    backgroundColor: "#FFFBEB",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  issuesHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  issuesTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#92400E",
  },
  issueItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingVertical: 6,
  },
  issueBullet: {
    fontSize: 14,
    color: "#B45309",
  },
  issueText: {
    flex: 1,
    fontSize: 13,
    color: "#78350F",
    lineHeight: 18,
  },
  optimizeSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 32,
  },
  optimizeIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#F5F3FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  optimizeTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#1F2937",
    marginBottom: 8,
  },
  optimizeSubtitle: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 20,
  },
  navigationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    marginBottom: 20,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  navText: {
    fontSize: 14,
    color: "#6B7280",
  },
  startOptimizeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#8B5CF6",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 10,
    width: "100%",
  },
  startOptimizeText: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#fff",
  },
});
