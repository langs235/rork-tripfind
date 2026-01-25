import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput } from "react-native";
import { Stack } from "expo-router";
import { X, Calendar, Users, MapPin, DollarSign, Sparkles, Mountain, UtensilsCrossed, Camera, Landmark } from "lucide-react-native";
import { useState } from "react";

export default function FiltersScreen() {
  const [budget, setBudget] = useState({ min: '', max: '' });
  const [dates, setDates] = useState({ start: '', end: '' });
  const [travelers, setTravelers] = useState({ adults: 1, children: 0 });
  const [tripDuration, setTripDuration] = useState({ min: '', max: '' });

  const activeFilters = [
    { id: 1, label: 'Budget: $0-$50', color: '#7C3AED' },
    { id: 2, label: 'Beach Resorts', color: '#10B981' },
    { id: 3, label: 'Summer (Jun-Aug)', color: '#F59E0B' },
    { id: 4, label: 'Under 10 Days', color: '#EF4444' },
  ];

  const vibeCategories = [
    { icon: '🏖️', label: 'Beach Resorts', active: true },
    { icon: '⛰️', label: 'Mountain', active: false },
    { icon: '🏛️', label: 'Art & Culture', active: false },
    { icon: '🌆', label: 'Urban & Modern', active: false },
    { icon: '🌿', label: 'Tranquil Resorts', active: false },
    { icon: '🎭', label: 'Entertainment', active: false },
    { icon: '🏖️', label: 'Tropical Paradise', active: false },
    { icon: '📸', label: 'Photography', active: false },
    { icon: '🍽️', label: 'Gastro Spots', active: false },
  ];

  const specialRequirements = [
    { icon: '♿', label: 'Pet-Friendly' },
    { icon: '🐾', label: 'Accessible' },
    { icon: '👨‍👩‍👧‍👦', label: 'Family-Friendly' },
    { icon: '🎓', label: 'Group-Friendly' },
    { icon: '🌿', label: 'Eco/Sustainable' },
    { icon: '🏳️‍🌈', label: 'LGBTQ+ Friendly' },
  ];

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Advanced Filters',
          headerRight: () => (
            <TouchableOpacity>
              <Text style={styles.resetButton}>Reset All</Text>
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.scrollView}>
        <View style={styles.activeFilters}>
          <Text style={styles.activeFiltersLabel}>Active Filters</Text>
          <View style={styles.activeFiltersRow}>
            {activeFilters.map((filter) => (
              <View key={filter.id} style={[styles.activeFilterChip, { borderColor: filter.color }]}>
                <Text style={styles.activeFilterText}>{filter.label}</Text>
                <TouchableOpacity>
                  <X size={14} color="#6B7280" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <DollarSign size={20} color="#7C3AED" />
            </View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Budget Range</Text>
              <Text style={styles.sectionSubtitle}>Daily budget per person (incl. accomm. & activities)</Text>
            </View>
          </View>
          <View style={styles.budgetInputs}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Min ($)</Text>
              <TextInput 
                style={styles.input}
                placeholder="0"
                value={budget.min}
                onChangeText={(val) => setBudget({ ...budget, min: val })}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Max ($)</Text>
              <TextInput 
                style={styles.input}
                placeholder="5000"
                value={budget.max}
                onChangeText={(val) => setBudget({ ...budget, max: val })}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Days</Text>
              <View style={styles.daysDisplay}>
                <Text style={styles.daysText}>$$</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.customBudgetButton}>
            <Sparkles size={16} color="#7C3AED" />
            <Text style={styles.customBudgetText}>Importance: 5 / Cost-Budget</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Calendar size={20} color="#10B981" />
            </View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Travel Dates</Text>
              <Text style={styles.sectionSubtitle}>Select approx dates or flexible dates</Text>
            </View>
          </View>
          <View style={styles.dateInputs}>
            <View style={styles.dateInputGroup}>
              <Text style={styles.inputLabel}>Start Date</Text>
              <TextInput 
                style={styles.dateInput}
                placeholder="MM/DD/YYYY"
                value={dates.start}
                onChangeText={(val) => setDates({ ...dates, start: val })}
              />
            </View>
            <View style={styles.dateInputGroup}>
              <Text style={styles.inputLabel}>End Date</Text>
              <TextInput 
                style={styles.dateInput}
                placeholder="12/28/2025"
                value={dates.end}
                onChangeText={(val) => setDates({ ...dates, end: val })}
              />
            </View>
          </View>
          <TouchableOpacity style={styles.flexibleButton}>
            <Text style={styles.flexibleButtonText}>🗓️ Flexible Dates</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Mountain size={20} color="#EC4899" />
            </View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Vibe & Lifestyle</Text>
              <Text style={styles.sectionSubtitle}>Select all vibes that suit your travel style</Text>
            </View>
          </View>
          <View style={styles.vibesGrid}>
            {vibeCategories.map((vibe, idx) => (
              <TouchableOpacity 
                key={idx} 
                style={[styles.vibeChip, vibe.active && styles.vibeChipActive]}
              >
                <Text style={styles.vibeIcon}>{vibe.icon}</Text>
                <Text style={[styles.vibeLabel, vibe.active && styles.vibeLabelActive]}>{vibe.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Users size={20} color="#3B82F6" />
            </View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Trip Duration</Text>
              <Text style={styles.sectionSubtitle}>How long do you want to stay?</Text>
            </View>
          </View>
          <View style={styles.durationButtons}>
            <TouchableOpacity style={styles.durationButton}>
              <Text style={styles.durationButtonText}>1-3</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.durationButton, styles.durationButtonActive]}>
              <Text style={[styles.durationButtonText, styles.durationButtonTextActive]}>4-7</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.durationButton}>
              <Text style={styles.durationButtonText}>8+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <MapPin size={20} color="#10B981" />
            </View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Trip Duration</Text>
              <Text style={styles.sectionSubtitle}>How far are you willing to travel?</Text>
            </View>
          </View>
          <View style={styles.distanceSlider}>
            <View style={styles.distanceValues}>
              <Text style={styles.distanceValue}>0 km</Text>
              <Text style={styles.distanceValue}>10,000 km</Text>
            </View>
            <View style={styles.sliderTrack}>
              <View style={styles.sliderFill} />
            </View>
            <Text style={styles.distanceLabel}>Distance: 2,500 km</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Sparkles size={20} color="#F59E0B" />
            </View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Special Requirements</Text>
              <Text style={styles.sectionSubtitle}>Any specific needs for your trip?</Text>
            </View>
          </View>
          <View style={styles.requirementsGrid}>
            {specialRequirements.map((req, idx) => (
              <TouchableOpacity key={idx} style={styles.requirementChip}>
                <Text style={styles.requirementIcon}>{req.icon}</Text>
                <Text style={styles.requirementLabel}>{req.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.priorityButton}>
            <Sparkles size={16} color="#7C3AED" />
            <Text style={styles.priorityButtonText}>🎯 Set Priority</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.priorityButton}>
            <Sparkles size={16} color="#7C3AED" />
            <Text style={styles.priorityButtonText}>💰 Auto-Suggest Travel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.applyButton}>
          <Text style={styles.applyButtonText}>Apply Filters</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  resetButton: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#7C3AED',
    marginRight: 16,
  },
  scrollView: {
    flex: 1,
  },
  activeFilters: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  activeFiltersLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6B7280',
    marginBottom: 8,
    textTransform: 'uppercase' as const,
  },
  activeFiltersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    borderWidth: 1,
  },
  activeFilterText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#374151',
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  sectionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitleContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  budgetInputs: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  inputGroup: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6B7280',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
  },
  daysDisplay: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daysText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
  },
  customBudgetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingVertical: 10,
    gap: 6,
  },
  customBudgetText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#374151',
  },
  dateInputs: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  dateInputGroup: {
    flex: 1,
  },
  dateInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
  },
  flexibleButton: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 10,
    alignItems: 'center',
  },
  flexibleButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#374151',
  },
  vibesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vibeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  vibeChipActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  vibeIcon: {
    fontSize: 16,
  },
  vibeLabel: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#374151',
  },
  vibeLabelActive: {
    color: '#fff',
  },
  durationButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  durationButton: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 12,
    alignItems: 'center',
  },
  durationButtonActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  durationButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
  },
  durationButtonTextActive: {
    color: '#fff',
  },
  distanceSlider: {
    paddingVertical: 8,
  },
  distanceValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  distanceValue: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  sliderTrack: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    marginBottom: 12,
  },
  sliderFill: {
    width: '50%',
    height: '100%',
    backgroundColor: '#7C3AED',
    borderRadius: 3,
  },
  distanceLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#374151',
    textAlign: 'center' as const,
  },
  requirementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  requirementChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  requirementIcon: {
    fontSize: 16,
  },
  requirementLabel: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#374151',
  },
  bottomActions: {
    padding: 16,
    gap: 12,
  },
  priorityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  priorityButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  applyButton: {
    backgroundColor: '#7C3AED',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
  },
});
