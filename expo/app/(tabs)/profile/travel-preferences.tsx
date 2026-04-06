import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Switch, ActivityIndicator } from "react-native";
import { useState, useEffect } from "react";
import { useRouter } from "expo-router";
import { Mountain, Building2, Trees, Umbrella, Landmark, UtensilsCrossed, Camera, Moon, Sparkles, ShoppingBag, Dumbbell, Hotel, Home, Tent, Compass } from "lucide-react-native";
import { useUserPreferences } from '@/contexts/UserPreferencesContext';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/authService';

const TRIP_TYPES = [
  { id: "adventure", label: "Adventure", subtitle: "Hiking, extreme sports", icon: Mountain, color: "#10B981" },
  { id: "city", label: "City Breaks", subtitle: "Urban exploration, nightlife", icon: Building2, color: "#3B82F6" },
  { id: "nature", label: "Nature", subtitle: "National parks, wildlife", icon: Trees, color: "#22C55E" },
  { id: "beach", label: "Beach", subtitle: "Relaxation, sun & sand", icon: Umbrella, color: "#06B6D4" },
  { id: "cultural", label: "Cultural", subtitle: "Museums, local traditions", icon: Landmark, color: "#8B5CF6" },
  { id: "food", label: "Food & Wine", subtitle: "Culinary experiences", icon: UtensilsCrossed, color: "#F59E0B" },
];

const BUDGET_OPTIONS = [
  { id: "budget", label: "Budget Traveler", subtitle: "Under $50/day" },
  { id: "mid", label: "Mid-Range", subtitle: "$50-$150/day" },
  { id: "luxury", label: "Luxury", subtitle: "$150+/day" },
];

const ACTIVITY_INTERESTS = [
  { id: "photography", label: "Photography", icon: Camera, color: "#3B82F6" },
  { id: "nightlife", label: "Nightlife", icon: Moon, color: "#8B5CF6" },
  { id: "spa", label: "Spa & Wellness", icon: Sparkles, color: "#EC4899" },
  { id: "shopping", label: "Shopping", icon: ShoppingBag, color: "#F59E0B" },
  { id: "art", label: "Art & Museums", icon: Landmark, color: "#6B4EFF" },
  { id: "adventure", label: "Adventure", icon: Mountain, color: "#10B981" },
  { id: "food", label: "Local Cuisine", icon: UtensilsCrossed, color: "#EF4444" },
  { id: "fitness", label: "Wellness", icon: Dumbbell, color: "#22C55E" },
];

const ACCOMMODATION_OPTIONS = [
  { id: "hotels", label: "Hotels", subtitle: "Full-service amenities", icon: Hotel, color: "#3B82F6" },
  { id: "vacation", label: "Vacation Rentals", subtitle: "Apartments, villas", icon: Home, color: "#10B981" },
  { id: "hostels", label: "Hostels", subtitle: "Budget-friendly, social", icon: Building2, color: "#8B5CF6" },
  { id: "unique", label: "Unique Stays", subtitle: "Treehouses, glamping", icon: Tent, color: "#F59E0B" },
];

const TRAVEL_STYLES = [
  { id: "spontaneous", label: "Spontaneous Explorer", subtitle: "I love discovering things as I go" },
  { id: "detailed", label: "Detailed Planner", subtitle: "I plan everything in advance" },
  { id: "mix", label: "Relax and Mix", subtitle: "Some planning with room for spontaneity" },
];

export default function TravelPreferencesScreen() {
  const router = useRouter();
  const { preferences, updatePreferences } = useUserPreferences();
  const { user } = useAuth();
  
  const [smartMatching, setSmartMatching] = useState(true);
  const [selectedTripTypes, setSelectedTripTypes] = useState<string[]>([]);
  const [selectedBudget, setSelectedBudget] = useState("");
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [selectedAccommodations, setSelectedAccommodations] = useState<string[]>([]);
  const [selectedTravelStyle, setSelectedTravelStyle] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const mappedStyles = preferences.travelStyles.map(style => {
      if (style === 'relaxation' || style === 'beach') return 'beach';
      if (style === 'culture') return 'cultural';
      if (style === 'foodie') return 'food';
      if (style === 'urban' || style === 'nightlife') return 'city';
      return style;
    });
    setSelectedTripTypes([...new Set(mappedStyles.filter(s => TRIP_TYPES.some(t => t.id === s)))]);
    
    if (preferences.budgetTier === 'budget') setSelectedBudget('budget');
    else if (preferences.budgetTier === 'luxury' || preferences.budgetTier === 'premium') setSelectedBudget('luxury');
    else if (preferences.budgetTier === 'moderate') setSelectedBudget('mid');
    // if budgetTier is null/undefined, leave selectedBudget as '' (nothing pre-selected)
  }, [preferences]);

  const toggleTripType = (id: string) => {
    setSelectedTripTypes(prev => 
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const toggleActivity = (id: string) => {
    setSelectedActivities(prev => 
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const toggleAccommodation = (id: string) => {
    setSelectedAccommodations(prev => 
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    console.log('[TravelPreferences] Saving advanced preferences...');
    
    try {
      const mappedStyles = selectedTripTypes.map(type => {
        if (type === 'beach') return 'relaxation';
        if (type === 'cultural') return 'culture';
        if (type === 'food') return 'foodie';
        if (type === 'city') return 'urban';
        return type;
      });
      
      let budgetTier: 'budget' | 'moderate' | 'premium' | 'luxury' = 'moderate';
      if (selectedBudget === 'budget') budgetTier = 'budget';
      else if (selectedBudget === 'luxury') budgetTier = 'luxury';
      
      await updatePreferences({
        travelStyles: mappedStyles,
        budgetTier,
      });

      if (user?.id) {
        await authService.saveUserPreferences(user.id, {
          travelStyles: mappedStyles,
          budgetTier,
          advancedPreferences: {
            activities: selectedActivities,
            accommodations: selectedAccommodations,
            travelStyle: selectedTravelStyle,
            smartMatching,
          },
        });
      }

      console.log('[TravelPreferences] Preferences saved');
      router.back();
    } catch (error) {
      console.error('[TravelPreferences] Error saving:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setSelectedTripTypes(['adventure', 'city', 'nature']);
    setSelectedBudget('mid');
    setSelectedActivities(['photography', 'spa', 'food']);
    setSelectedAccommodations(['hotels', 'vacation', 'unique']);
    setSelectedTravelStyle('spontaneous');
    setSmartMatching(true);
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
          {TRIP_TYPES.map((type) => {
            const IconComponent = type.icon;
            const isSelected = selectedTripTypes.includes(type.id);
            return (
              <TouchableOpacity
                key={type.id}
                style={[styles.tripTypeCard, isSelected && { borderColor: type.color, backgroundColor: type.color + "10" }]}
                onPress={() => toggleTripType(type.id)}
              >
                <View style={[styles.tripTypeIcon, { backgroundColor: type.color + "20" }]}>
                  <IconComponent size={24} color={type.color} />
                </View>
                <Text style={[styles.tripTypeLabel, isSelected && { color: type.color }]}>{type.label}</Text>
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
          {BUDGET_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[styles.budgetOption, selectedBudget === option.id && styles.budgetOptionSelected]}
              onPress={() => setSelectedBudget(option.id)}
            >
              <View style={styles.budgetContent}>
                <Text style={[styles.budgetLabel, selectedBudget === option.id && styles.budgetLabelSelected]}>{option.label}</Text>
                <Text style={styles.budgetSubtitle}>{option.subtitle}</Text>
              </View>
              <View style={[styles.radioOuter, selectedBudget === option.id && styles.radioOuterSelected]}>
                {selectedBudget === option.id && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Activity Interests</Text>
        <Text style={styles.sectionSubtitle}>What activities do you enjoy while traveling?</Text>
        <View style={styles.activitiesGrid}>
          {ACTIVITY_INTERESTS.map((activity) => {
            const IconComponent = activity.icon;
            const isSelected = selectedActivities.includes(activity.id);
            return (
              <TouchableOpacity
                key={activity.id}
                style={[styles.activityChip, isSelected && { backgroundColor: activity.color + "15", borderColor: activity.color }]}
                onPress={() => toggleActivity(activity.id)}
              >
                <IconComponent size={14} color={isSelected ? activity.color : "#666"} />
                <Text style={[styles.activityLabel, isSelected && { color: activity.color }]}>{activity.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Accommodation Preferences</Text>
        <Text style={styles.sectionSubtitle}>Where do you prefer to stay?</Text>
        <View style={styles.accommodationsGrid}>
          {ACCOMMODATION_OPTIONS.map((acc) => {
            const IconComponent = acc.icon;
            const isSelected = selectedAccommodations.includes(acc.id);
            return (
              <TouchableOpacity
                key={acc.id}
                style={[styles.accommodationCard, isSelected && { borderColor: acc.color, backgroundColor: acc.color + "10" }]}
                onPress={() => toggleAccommodation(acc.id)}
              >
                <View style={[styles.accommodationIcon, { backgroundColor: acc.color + "20" }]}>
                  <IconComponent size={20} color={acc.color} />
                </View>
                <Text style={[styles.accommodationLabel, isSelected && { color: acc.color }]}>{acc.label}</Text>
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
          {TRAVEL_STYLES.map((style) => (
            <TouchableOpacity
              key={style.id}
              style={[styles.travelStyleOption, selectedTravelStyle === style.id && styles.travelStyleSelected]}
              onPress={() => setSelectedTravelStyle(style.id)}
            >
              <View style={styles.travelStyleContent}>
                <Text style={[styles.travelStyleLabel, selectedTravelStyle === style.id && styles.travelStyleLabelSelected]}>{style.label}</Text>
                <Text style={styles.travelStyleSubtitle}>{style.subtitle}</Text>
              </View>
              <View style={[styles.radioOuter, selectedTravelStyle === style.id && styles.radioOuterSelected]}>
                {selectedTravelStyle === style.id && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
        <Text style={styles.resetText}>Reset to Defaults</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()} disabled={isSaving}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.saveButton, isSaving && styles.saveButtonLoading]} 
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.saveText}>Save Preferences</Text>
          )}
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
    fontWeight: "700" as const,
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
    fontWeight: "600" as const,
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
    fontWeight: "600" as const,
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
    fontWeight: "600" as const,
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
    fontWeight: "600" as const,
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
    fontWeight: "500" as const,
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
    fontWeight: "600" as const,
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
    fontWeight: "600" as const,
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
    fontWeight: "600" as const,
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 24,
    backgroundColor: "#6B4EFF",
    alignItems: "center",
  },
  saveButtonLoading: {
    opacity: 0.8,
  },
  saveText: {
    fontSize: 15,
    color: "#fff",
    fontWeight: "600" as const,
  },
});
