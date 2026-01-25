import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Switch } from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { Mountain, Building2, Trees, Umbrella, Landmark, UtensilsCrossed, Camera, Moon, Sparkles, ShoppingBag, Dumbbell, Heart, Hotel, Home, Tent, MapPin, Compass, ClipboardList, Shuffle, ChevronDown } from "lucide-react-native";

const TRIP_TYPES = [
  { id: "adventure", label: "Adventure", subtitle: "Hiking, extreme sports", icon: Mountain, selected: true, color: "#10B981" },
  { id: "city", label: "City Breaks", subtitle: "Urban exploration, nightlife", icon: Building2, selected: true, color: "#3B82F6" },
  { id: "nature", label: "Nature", subtitle: "National parks, wildlife", icon: Trees, selected: true, color: "#22C55E" },
  { id: "beach", label: "Beach", subtitle: "Relaxation, sun & sand", icon: Umbrella, selected: false, color: "#06B6D4" },
  { id: "cultural", label: "Cultural", subtitle: "Museums, local traditions", icon: Landmark, selected: false, color: "#8B5CF6" },
  { id: "food", label: "Food & Wine", subtitle: "Culinary experiences", icon: UtensilsCrossed, selected: false, color: "#F59E0B" },
];

const BUDGET_OPTIONS = [
  { id: "budget", label: "Budget Traveler", subtitle: "Under $50/day", selected: false },
  { id: "mid", label: "Mid-Range", subtitle: "$50-$150/day", selected: true },
  { id: "luxury", label: "Luxury", subtitle: "$150+/day", selected: false },
];

const ACTIVITY_INTERESTS = [
  { id: "photography", label: "Photography", icon: Camera, selected: true, color: "#3B82F6" },
  { id: "nightlife", label: "Nightlife", icon: Moon, selected: false, color: "#8B5CF6" },
  { id: "spa", label: "Spa & Wellness", icon: Sparkles, selected: true, color: "#EC4899" },
  { id: "shopping", label: "Shopping", icon: ShoppingBag, selected: false, color: "#F59E0B" },
  { id: "art", label: "Art & Museums", icon: Landmark, selected: false, color: "#6B4EFF" },
  { id: "adventure", label: "Adventure", icon: Mountain, selected: false, color: "#10B981" },
  { id: "food", label: "Local Cuisine", icon: UtensilsCrossed, selected: true, color: "#EF4444" },
  { id: "fitness", label: "Wellness", icon: Dumbbell, selected: false, color: "#22C55E" },
];

const ACCOMMODATION_OPTIONS = [
  { id: "hotels", label: "Hotels", subtitle: "Full-service amenities", icon: Hotel, selected: true, color: "#3B82F6" },
  { id: "vacation", label: "Vacation Rentals", subtitle: "Apartments, villas", icon: Home, selected: true, color: "#10B981" },
  { id: "hostels", label: "Hostels", subtitle: "Budget-friendly, social", icon: Building2, selected: false, color: "#8B5CF6" },
  { id: "unique", label: "Unique Stays", subtitle: "Treehouses, glamping", icon: Tent, selected: true, color: "#F59E0B" },
];

const TRAVEL_STYLES = [
  { id: "spontaneous", label: "Spontaneous Explorer", subtitle: "I love discovering things as I go", selected: true },
  { id: "detailed", label: "Detailed Planner", subtitle: "I plan everything in advance", selected: false },
  { id: "mix", label: "Relax and Mix", subtitle: "Some planning with room for spontaneity", selected: false },
];

export default function TravelPreferencesScreen() {
  const router = useRouter();
  const [smartMatching, setSmartMatching] = useState(true);
  const [tripTypes, setTripTypes] = useState(TRIP_TYPES);
  const [budgetOptions, setBudgetOptions] = useState(BUDGET_OPTIONS);
  const [activities, setActivities] = useState(ACTIVITY_INTERESTS);
  const [accommodations, setAccommodations] = useState(ACCOMMODATION_OPTIONS);
  const [travelStyles, setTravelStyles] = useState(TRAVEL_STYLES);

  const toggleTripType = (id: string) => {
    setTripTypes(prev => prev.map(type => type.id === id ? { ...type, selected: !type.selected } : type));
  };

  const toggleBudget = (id: string) => {
    setBudgetOptions(prev => prev.map(opt => ({ ...opt, selected: opt.id === id })));
  };

  const toggleActivity = (id: string) => {
    setActivities(prev => prev.map(act => act.id === id ? { ...act, selected: !act.selected } : act));
  };

  const toggleAccommodation = (id: string) => {
    setAccommodations(prev => prev.map(acc => acc.id === id ? { ...acc, selected: !acc.selected } : acc));
  };

  const toggleTravelStyle = (id: string) => {
    setTravelStyles(prev => prev.map(style => ({ ...style, selected: style.id === id })));
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Travel Preferences</Text>
        <Text style={styles.subtitle}>Customize your travel experience to get better recommendations</Text>
      </View>

      <View style={styles.smartMatchSection}>
        <View style={styles.smartMatchContent}>
          <View style={styles.smartMatchIcon}>
            <Compass size={20} color="#6B4EFF" />
          </View>
          <View style={styles.smartMatchInfo}>
            <Text style={styles.smartMatchTitle}>Smart Matching</Text>
            <Text style={styles.smartMatchDescription}>
              Get personalized recommendations that match your style, budget, and interests
            </Text>
          </View>
          <Switch
            value={smartMatching}
            onValueChange={setSmartMatching}
            trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
            thumbColor="#fff"
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Trip Types</Text>
        <Text style={styles.sectionSubtitle}>What kind of travel experiences do you enjoy? (Select all that apply)</Text>
        <View style={styles.tripTypesGrid}>
          {tripTypes.map((type) => {
            const IconComponent = type.icon;
            return (
              <TouchableOpacity
                key={type.id}
                style={[styles.tripTypeCard, type.selected && { borderColor: type.color, backgroundColor: type.color + "10" }]}
                onPress={() => toggleTripType(type.id)}
              >
                <View style={[styles.tripTypeIcon, { backgroundColor: type.color + "20" }]}>
                  <IconComponent size={24} color={type.color} />
                </View>
                <Text style={[styles.tripTypeLabel, type.selected && { color: type.color }]}>{type.label}</Text>
                <Text style={styles.tripTypeSubtitle}>{type.subtitle}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Budget Range</Text>
        <Text style={styles.sectionSubtitle}>What's your typical daily travel budget per person?</Text>
        <View style={styles.budgetOptions}>
          {budgetOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[styles.budgetOption, option.selected && styles.budgetOptionSelected]}
              onPress={() => toggleBudget(option.id)}
            >
              <View style={styles.budgetContent}>
                <Text style={[styles.budgetLabel, option.selected && styles.budgetLabelSelected]}>{option.label}</Text>
                <Text style={styles.budgetSubtitle}>{option.subtitle}</Text>
              </View>
              <View style={[styles.radioOuter, option.selected && styles.radioOuterSelected]}>
                {option.selected && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Activity Interests</Text>
        <Text style={styles.sectionSubtitle}>What activities do you enjoy while traveling?</Text>
        <View style={styles.activitiesGrid}>
          {activities.map((activity) => {
            const IconComponent = activity.icon;
            return (
              <TouchableOpacity
                key={activity.id}
                style={[styles.activityChip, activity.selected && { backgroundColor: activity.color + "15", borderColor: activity.color }]}
                onPress={() => toggleActivity(activity.id)}
              >
                <IconComponent size={14} color={activity.selected ? activity.color : "#666"} />
                <Text style={[styles.activityLabel, activity.selected && { color: activity.color }]}>{activity.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Accommodation Preferences</Text>
        <Text style={styles.sectionSubtitle}>Where do you prefer to stay?</Text>
        <View style={styles.accommodationsGrid}>
          {accommodations.map((acc) => {
            const IconComponent = acc.icon;
            return (
              <TouchableOpacity
                key={acc.id}
                style={[styles.accommodationCard, acc.selected && { borderColor: acc.color, backgroundColor: acc.color + "10" }]}
                onPress={() => toggleAccommodation(acc.id)}
              >
                <View style={[styles.accommodationIcon, { backgroundColor: acc.color + "20" }]}>
                  <IconComponent size={20} color={acc.color} />
                </View>
                <Text style={[styles.accommodationLabel, acc.selected && { color: acc.color }]}>{acc.label}</Text>
                <Text style={styles.accommodationSubtitle}>{acc.subtitle}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Travel Style</Text>
        <Text style={styles.sectionSubtitle}>How do you like to travel?</Text>
        <View style={styles.travelStyles}>
          {travelStyles.map((style) => (
            <TouchableOpacity
              key={style.id}
              style={[styles.travelStyleOption, style.selected && styles.travelStyleSelected]}
              onPress={() => toggleTravelStyle(style.id)}
            >
              <View style={styles.travelStyleContent}>
                <Text style={[styles.travelStyleLabel, style.selected && styles.travelStyleLabelSelected]}>{style.label}</Text>
                <Text style={styles.travelStyleSubtitle}>{style.subtitle}</Text>
              </View>
              <View style={[styles.radioOuter, style.selected && styles.radioOuterSelected]}>
                {style.selected && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity style={styles.resetButton}>
        <Text style={styles.resetText}>Reset to Defaults</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveButton}>
          <Text style={styles.saveText}>Save Preferences</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  smartMatchSection: {
    backgroundColor: "#fff",
    marginBottom: 8,
    padding: 16,
  },
  smartMatchContent: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F3FF",
    borderRadius: 12,
    padding: 16,
  },
  smartMatchIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  smartMatchInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
  },
  smartMatchTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  smartMatchDescription: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  section: {
    backgroundColor: "#fff",
    padding: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: "#666",
    marginBottom: 16,
  },
  tripTypesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  tripTypeCard: {
    width: "31%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  tripTypeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  tripTypeLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1A1A1A",
    textAlign: "center",
  },
  tripTypeSubtitle: {
    fontSize: 10,
    color: "#999",
    textAlign: "center",
    marginTop: 2,
  },
  budgetOptions: {
    gap: 10,
  },
  budgetOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  budgetOptionSelected: {
    borderColor: "#6B4EFF",
    backgroundColor: "#F5F3FF",
  },
  budgetContent: {
    flex: 1,
  },
  budgetLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  budgetLabelSelected: {
    color: "#6B4EFF",
  },
  budgetSubtitle: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#E5E5E5",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterSelected: {
    borderColor: "#6B4EFF",
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#6B4EFF",
  },
  activitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  activityChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    backgroundColor: "#fff",
    gap: 6,
  },
  activityLabel: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  accommodationsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  accommodationCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  accommodationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  accommodationLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  accommodationSubtitle: {
    fontSize: 11,
    color: "#999",
    marginTop: 2,
  },
  travelStyles: {
    gap: 10,
  },
  travelStyleOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  travelStyleSelected: {
    borderColor: "#6B4EFF",
    backgroundColor: "#F5F3FF",
  },
  travelStyleContent: {
    flex: 1,
  },
  travelStyleLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  travelStyleLabelSelected: {
    color: "#6B4EFF",
  },
  travelStyleSubtitle: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  resetButton: {
    alignItems: "center",
    paddingVertical: 16,
  },
  resetText: {
    fontSize: 14,
    color: "#666",
    textDecorationLine: "underline",
  },
  footer: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#fff",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    alignItems: "center",
  },
  cancelText: {
    fontSize: 15,
    color: "#666",
    fontWeight: "600",
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 24,
    backgroundColor: "#6B4EFF",
    alignItems: "center",
  },
  saveText: {
    fontSize: 15,
    color: "#fff",
    fontWeight: "600",
  },
});
