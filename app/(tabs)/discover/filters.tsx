import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from "react-native";
import { Stack, useRouter } from "expo-router";
import { X, Calendar, MapPin, DollarSign, Sparkles, Mountain, Save, Check, AlertCircle, Crown, Lock } from "lucide-react-native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useUserPreferences } from "@/contexts/UserPreferencesContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { usePremiumGate } from "@/hooks/usePremiumGate";
import PremiumPrompt from "@/components/PremiumPrompt";
import { 
  DiscoveryFilters, 
  DEFAULT_FILTERS, 
  FilterPreset,
  fetchFilteredRecommendations 
} from "@/services/aiPersonalizationService";

const FILTER_PRESETS_KEY = 'tripfind_filter_presets';

export default function FiltersScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { preferences, getLikedTags, getDislikedTags } = useUserPreferences();
  const { isPremium } = useSubscription();
  const advancedFiltersGate = usePremiumGate({ 
    feature: 'advanced_filters', 
    context: 'filters' 
  });

  const [filters, setFilters] = useState<DiscoveryFilters>(DEFAULT_FILTERS);
  const [presets, setPresets] = useState<FilterPreset[]>([]);
  const [presetName, setPresetName] = useState('');
  const [showPresetInput, setShowPresetInput] = useState(false);
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);
  const [selectedLifestyle, setSelectedLifestyle] = useState<string[]>([]);
  const [selectedDuration, setSelectedDuration] = useState<string | null>('4-7');
  const [distanceValue, setDistanceValue] = useState(5000);
  const [travelDateStart, setTravelDateStart] = useState('');
  const [travelDateEnd, setTravelDateEnd] = useState('');
  const [selectedQuickTime, setSelectedQuickTime] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const manualDatesSet = travelDateStart.trim().length > 0 && travelDateEnd.trim().length > 0;
  const durationDisabled = manualDatesSet;
  const quickTimeDisabled = manualDatesSet;

  const vibeCategories = [
    { icon: '🏖️', label: 'Beach', category: 'Beach' },
    { icon: '⛰️', label: 'Mountain', category: 'Nature' },
    { icon: '🏛️', label: 'Culture', category: 'Culture' },
    { icon: '🌆', label: 'Urban', category: 'Urban' },
    { icon: '🧘', label: 'Relaxation', category: 'Relaxation' },
    { icon: '🎭', label: 'Entertainment', category: 'Nightlife' },
    { icon: '🏝️', label: 'Tropical', category: 'Beach' },
    { icon: '📸', label: 'Photography', category: 'Photography' },
    { icon: '🍽️', label: 'Foodie', category: 'Foodie' },
    { icon: '🌌', label: 'Adventure', category: 'Adventure' },
    { icon: '💕', label: 'Romantic', category: 'Romantic' },
    { icon: '👑', label: 'Luxury', category: 'Luxury' },
  ];

  const lifestyleConstraints = [
    { icon: '🥗', label: 'Vegetarian Friendly', id: 'vegetarian' },
    { icon: '🥬', label: 'Vegan Friendly', id: 'vegan' },
    { icon: '☪️', label: 'Halal Options', id: 'halal' },
    { icon: '✡️', label: 'Kosher Options', id: 'kosher' },
    { icon: '🚫🍷', label: 'Alcohol-Free', id: 'no-alcohol' },
    { icon: '♿', label: 'Wheelchair Accessible', id: 'accessible' },
    { icon: '🐾', label: 'Pet-Friendly', id: 'pet-friendly' },
    { icon: '👨‍👩‍👧‍👦', label: 'Family-Friendly', id: 'family' },
    { icon: '🌿', label: 'Eco-Sustainable', id: 'eco' },
    { icon: '🏳️‍🌈', label: 'LGBTQ+ Friendly', id: 'lgbtq' },
    { icon: '🕌', label: 'Prayer Facilities', id: 'prayer' },
    { icon: '🚭', label: 'Non-Smoking', id: 'non-smoking' },
  ];

  const durationOptions = [
    { label: '1-3 days', value: '1-3', min: 1, max: 3 },
    { label: '4-7 days', value: '4-7', min: 4, max: 7 },
    { label: '8-14 days', value: '8-14', min: 8, max: 14 },
    { label: '15+ days', value: '15+', min: 15, max: 30 },
  ];

  useEffect(() => {
    void loadPresets();
  }, []);

  const loadPresets = async () => {
    try {
      const stored = await AsyncStorage.getItem(FILTER_PRESETS_KEY);
      if (stored) {
        setPresets(JSON.parse(stored));
      }
    } catch (error) {
      console.error('[Filters] Error loading presets:', error);
    }
  };

  const savePreset = async () => {
    if (!isPremium) {
      advancedFiltersGate.showPrompt();
      return;
    }
    
    if (!presetName.trim()) {
      Alert.alert('Error', 'Please enter a name for your preset');
      return;
    }

    const duration = durationOptions.find(d => d.value === selectedDuration);
    const newPreset: FilterPreset = {
      id: Date.now().toString(),
      name: presetName.trim(),
      filters: {
        ...filters,
        vibes: selectedVibes,
        lifestyle: selectedLifestyle,
        durationMin: duration?.min || 1,
        durationMax: duration?.max || 30,
        distanceKm: distanceValue,
      },
      createdAt: Date.now(),
    };

    const updatedPresets = [...presets, newPreset];
    setPresets(updatedPresets);
    await AsyncStorage.setItem(FILTER_PRESETS_KEY, JSON.stringify(updatedPresets));
    setPresetName('');
    setShowPresetInput(false);
    console.log('[Filters] Preset saved:', newPreset.name);
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _hasChanges = hasChanges;

  const applyPreset = (preset: FilterPreset) => {
    setFilters(preset.filters);
    setSelectedVibes(preset.filters.vibes);
    setSelectedLifestyle(preset.filters.lifestyle);
    setDistanceValue(preset.filters.distanceKm);
    setTravelDateStart(preset.filters.travelDateStart ?? '');
    setTravelDateEnd(preset.filters.travelDateEnd ?? '');
    
    const duration = durationOptions.find(
      d => d.min === preset.filters.durationMin && d.max === preset.filters.durationMax
    );
    setSelectedDuration(duration?.value || null);
    setHasChanges(true);
    console.log('[Filters] Preset applied:', preset.name);
  };

  const deletePreset = async (presetId: string) => {
    const updatedPresets = presets.filter(p => p.id !== presetId);
    setPresets(updatedPresets);
    await AsyncStorage.setItem(FILTER_PRESETS_KEY, JSON.stringify(updatedPresets));
  };

  const toggleVibe = (vibe: string) => {
    setSelectedVibes(prev => 
      prev.includes(vibe) ? prev.filter(v => v !== vibe) : [...prev, vibe]
    );
    setHasChanges(true);
  };

  const toggleLifestyle = (id: string) => {
    setSelectedLifestyle(prev => 
      prev.includes(id) ? prev.filter(l => l !== id) : [...prev, id]
    );
    setHasChanges(true);
  };

  const applyFiltersMutation = useMutation({
    mutationFn: async () => {
      const duration = !durationDisabled ? durationOptions.find(d => d.value === selectedDuration) : undefined;
      const finalFilters: DiscoveryFilters = {
        ...filters,
        vibes: selectedVibes,
        lifestyle: selectedLifestyle,
        durationMin: duration?.min || 1,
        durationMax: duration?.max || 30,
        distanceKm: distanceValue,
        travelDateStart: manualDatesSet ? travelDateStart : undefined,
        travelDateEnd: manualDatesSet ? travelDateEnd : undefined,
        quickTimeOption: !manualDatesSet && selectedQuickTime ? selectedQuickTime : undefined,
      };
      console.log('[Filters] Final payload — manualDates:', manualDatesSet, 'quickTime:', selectedQuickTime, 'duration:', duration?.value ?? 'none');
      return fetchFilteredRecommendations(finalFilters, preferences, getLikedTags, getDislikedTags);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['filteredRecommendations'], data);
      void queryClient.invalidateQueries({ queryKey: ['personalizedRecommendations'] });
      console.log('[Filters] Filters applied, results:', data.destinations.length);
      router.back();
    },
    onError: (error) => {
      console.error('[Filters] Error applying filters:', error);
      Alert.alert('Error', 'Failed to apply filters. Please try again.');
    },
  });

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSelectedVibes([]);
    setSelectedLifestyle([]);
    setSelectedDuration('4-7');
    setDistanceValue(5000);
    setTravelDateStart('');
    setTravelDateEnd('');
    setSelectedQuickTime(null);
    setHasChanges(false);
  };

  const activeFilterCount = selectedVibes.length + selectedLifestyle.length + 
    (filters.budgetMax < 10000 ? 1 : 0) + (!durationDisabled && selectedDuration ? 1 : 0) +
    (travelDateStart ? 1 : 0) + (travelDateEnd ? 1 : 0) + (selectedQuickTime ? 1 : 0);

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Advanced Filters',
          headerRight: () => (
            <TouchableOpacity onPress={resetFilters}>
              <Text style={styles.resetButton}>Reset All</Text>
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {presets.length > 0 && (
          <View style={styles.presetsSection}>
            <Text style={styles.presetsSectionTitle}>Saved Presets</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetsScroll}>
              {presets.map((preset) => (
                <TouchableOpacity 
                  key={preset.id} 
                  style={styles.presetChip}
                  onPress={() => applyPreset(preset)}
                  onLongPress={() => {
                    Alert.alert(
                      'Delete Preset',
                      `Delete "${preset.name}"?`,
                      [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Delete', style: 'destructive', onPress: () => deletePreset(preset.id) },
                      ]
                    );
                  }}
                >
                  <Sparkles size={14} color="#7C3AED" />
                  <Text style={styles.presetChipText}>{preset.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {activeFilterCount > 0 && (
          <View style={styles.activeFilters}>
            <Text style={styles.activeFiltersLabel}>Active Filters ({activeFilterCount})</Text>
            <View style={styles.activeFiltersRow}>
              {selectedVibes.map((vibe, idx) => (
                <View key={`vibe-${idx}`} style={[styles.activeFilterChip, { borderColor: '#7C3AED' }]}>
                  <Text style={styles.activeFilterText}>{vibe}</Text>
                  <TouchableOpacity onPress={() => toggleVibe(vibe)}>
                    <X size={14} color="#6B7280" />
                  </TouchableOpacity>
                </View>
              ))}
              {selectedLifestyle.map((id, idx) => {
                const item = lifestyleConstraints.find(l => l.id === id);
                return (
                  <View key={`life-${idx}`} style={[styles.activeFilterChip, { borderColor: '#10B981' }]}>
                    <Text style={styles.activeFilterText}>{item?.icon} {item?.label}</Text>
                    <TouchableOpacity onPress={() => toggleLifestyle(id)}>
                      <X size={14} color="#6B7280" />
                    </TouchableOpacity>
                  </View>
                );
              })}
              {selectedDuration && (
                <View style={[styles.activeFilterChip, { borderColor: '#3B82F6' }]}>
                  <Text style={styles.activeFilterText}>{selectedDuration} days</Text>
                  <TouchableOpacity onPress={() => { setSelectedDuration(null); setHasChanges(true); }}>
                    <X size={14} color="#6B7280" />
                  </TouchableOpacity>
                </View>
              )}
              {travelDateStart ? (
                <View style={[styles.activeFilterChip, { borderColor: '#F59E0B' }]}>
                  <Text style={styles.activeFilterText}>From: {travelDateStart}</Text>
                  <TouchableOpacity onPress={() => { setTravelDateStart(''); setHasChanges(true); }}>
                    <X size={14} color="#6B7280" />
                  </TouchableOpacity>
                </View>
              ) : null}
              {travelDateEnd ? (
                <View style={[styles.activeFilterChip, { borderColor: '#F59E0B' }]}>
                  <Text style={styles.activeFilterText}>To: {travelDateEnd}</Text>
                  <TouchableOpacity onPress={() => { setTravelDateEnd(''); setHasChanges(true); }}>
                    <X size={14} color="#6B7280" />
                  </TouchableOpacity>
                </View>
              ) : null}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <DollarSign size={20} color="#7C3AED" />
            </View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Budget Range</Text>
              <Text style={styles.sectionSubtitle}>Total trip budget (flights, accommodation, activities)</Text>
            </View>
          </View>
          <View style={styles.budgetInputs}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Min ($)</Text>
              <TextInput 
                style={styles.input}
                placeholder="0"
                value={filters.budgetMin > 0 ? filters.budgetMin.toString() : ''}
                onChangeText={(val) => {
                  setFilters(prev => ({ ...prev, budgetMin: parseInt(val) || 0 }));
                  setHasChanges(true);
                }}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Max ($)</Text>
              <TextInput 
                style={styles.input}
                placeholder="10000"
                value={filters.budgetMax < 10000 ? filters.budgetMax.toString() : ''}
                onChangeText={(val) => {
                  setFilters(prev => ({ ...prev, budgetMax: parseInt(val) || 10000 }));
                  setHasChanges(true);
                }}
                keyboardType="numeric"
              />
            </View>
          </View>
          <View style={styles.budgetQuickOptions}>
            {[1000, 2500, 5000, 10000].map((amount) => (
              <TouchableOpacity 
                key={amount}
                style={[styles.budgetQuickOption, filters.budgetMax === amount && styles.budgetQuickOptionActive]}
                onPress={() => {
                  setFilters(prev => ({ ...prev, budgetMax: amount }));
                  setHasChanges(true);
                }}
              >
                <Text style={[styles.budgetQuickOptionText, filters.budgetMax === amount && styles.budgetQuickOptionTextActive]}>
                  {amount >= 10000 ? 'Any' : `≤$${amount.toLocaleString()}`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Calendar size={20} color="#F59E0B" />
            </View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Travel Dates</Text>
              <Text style={styles.sectionSubtitle}>When do you want to travel?</Text>
            </View>
          </View>
          <View style={styles.dateInputsRow}>
            <View style={styles.dateInputGroup}>
              <Text style={styles.inputLabel}>Start Date</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Jun 15"
                value={travelDateStart}
                onChangeText={(val) => {
                  setTravelDateStart(val);
                  if (val.trim().length > 0 && travelDateEnd.trim().length > 0) {
                    setSelectedQuickTime(null);
                    setSelectedDuration(null);
                    console.log('[Filters] Manual dates set — cleared quick time & duration');
                  }
                  setHasChanges(true);
                }}
              />
            </View>
            <View style={styles.dateInputGroup}>
              <Text style={styles.inputLabel}>End Date</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Jun 22"
                value={travelDateEnd}
                onChangeText={(val) => {
                  setTravelDateEnd(val);
                  if (travelDateStart.trim().length > 0 && val.trim().length > 0) {
                    setSelectedQuickTime(null);
                    setSelectedDuration(null);
                    console.log('[Filters] Manual dates set — cleared quick time & duration');
                  }
                  setHasChanges(true);
                }}
              />
            </View>
          </View>
          {quickTimeDisabled && (
            <Text style={styles.conflictHint}>Quick options disabled — clear manual dates to use these</Text>
          )}
          <View style={[styles.quickDateChips, quickTimeDisabled && styles.disabledSection]}>
            {[
              { label: 'This Month', value: 'this-month' },
              { label: 'Next Month', value: 'next-month' },
              { label: 'In 3 Months', value: '3-months' },
              { label: 'Flexible', value: 'flexible' },
            ].map((option) => {
              const isActive = selectedQuickTime === option.value;
              return (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.quickDateOption, isActive && styles.quickDateOptionActive, quickTimeDisabled && styles.disabledChip]}
                  disabled={quickTimeDisabled}
                  onPress={() => {
                    setTravelDateStart('');
                    setTravelDateEnd('');
                    setSelectedQuickTime(option.value);
                    console.log('[Filters] Quick time selected:', option.value, '— cleared manual dates');
                    setHasChanges(true);
                  }}
                >
                  <Text style={[styles.quickDateOptionText, isActive && styles.quickDateOptionTextActive, quickTimeDisabled && styles.disabledText]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Calendar size={20} color={durationDisabled ? '#9CA3AF' : '#3B82F6'} />
            </View>
            <View style={styles.sectionTitleContainer}>
              <Text style={[styles.sectionTitle, durationDisabled && styles.disabledText]}>Trip Duration</Text>
              <Text style={styles.sectionSubtitle}>
                {durationDisabled ? 'Disabled — manual dates are set' : 'How long do you want to travel?'}
              </Text>
            </View>
          </View>
          <View style={[styles.durationButtons, durationDisabled && styles.disabledSection]}>
            {durationOptions.map((option) => (
              <TouchableOpacity 
                key={option.value}
                style={[styles.durationButton, selectedDuration === option.value && !durationDisabled && styles.durationButtonActive, durationDisabled && styles.disabledChip]}
                disabled={durationDisabled}
                onPress={() => {
                  setSelectedDuration(option.value);
                  setHasChanges(true);
                }}
              >
                <Text style={[styles.durationButtonText, selectedDuration === option.value && !durationDisabled && styles.durationButtonTextActive, durationDisabled && styles.disabledText]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Mountain size={20} color="#EC4899" />
            </View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Travel Vibes</Text>
              <Text style={styles.sectionSubtitle}>Select what kind of experience you want</Text>
            </View>
          </View>
          <View style={styles.vibesGrid}>
            {vibeCategories.map((vibe, idx) => (
              <TouchableOpacity 
                key={idx} 
                style={[styles.vibeChip, selectedVibes.includes(vibe.category) && styles.vibeChipActive]}
                onPress={() => toggleVibe(vibe.category)}
              >
                <Text style={styles.vibeIcon}>{vibe.icon}</Text>
                <Text style={[styles.vibeLabel, selectedVibes.includes(vibe.category) && styles.vibeLabelActive]}>
                  {vibe.label}
                </Text>
                {selectedVibes.includes(vibe.category) && (
                  <Check size={14} color="#fff" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <MapPin size={20} color="#10B981" />
            </View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Distance</Text>
              <Text style={styles.sectionSubtitle}>How far are you willing to travel?</Text>
            </View>
          </View>
          <View style={styles.distanceSlider}>
            <View style={styles.distanceValues}>
              <Text style={styles.distanceValue}>0 km</Text>
              <Text style={styles.distanceValue}>20,000 km</Text>
            </View>
            <View style={styles.sliderTrack}>
              <View style={[styles.sliderFill, { width: `${(distanceValue / 20000) * 100}%` }]} />
            </View>
            <View style={styles.distanceQuickOptions}>
              {[1000, 3000, 5000, 10000, 20000].map((km) => (
                <TouchableOpacity 
                  key={km}
                  style={[styles.distanceQuickOption, distanceValue === km && styles.distanceQuickOptionActive]}
                  onPress={() => {
                    setDistanceValue(km);
                    setHasChanges(true);
                  }}
                >
                  <Text style={[styles.distanceQuickText, distanceValue === km && styles.distanceQuickTextActive]}>
                    {km >= 20000 ? 'Any' : `${(km/1000).toFixed(0)}k`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.distanceLabel}>Max Distance: {distanceValue.toLocaleString()} km</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Sparkles size={20} color="#F59E0B" />
            </View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Lifestyle & Dietary Needs</Text>
              <Text style={styles.sectionSubtitle}>Special requirements for your trip</Text>
            </View>
          </View>
          <View style={styles.requirementsGrid}>
            {lifestyleConstraints.map((req, idx) => (
              <TouchableOpacity 
                key={idx} 
                style={[styles.requirementChip, selectedLifestyle.includes(req.id) && styles.requirementChipActive]}
                onPress={() => toggleLifestyle(req.id)}
              >
                <Text style={styles.requirementIcon}>{req.icon}</Text>
                <Text style={[styles.requirementLabel, selectedLifestyle.includes(req.id) && styles.requirementLabelActive]}>
                  {req.label}
                </Text>
                {selectedLifestyle.includes(req.id) && (
                  <Check size={12} color="#fff" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.savePresetSection}>
          {!isPremium && (
            <TouchableOpacity 
              style={styles.premiumFeatureBanner}
              onPress={() => advancedFiltersGate.showPrompt()}
            >
              <View style={styles.premiumBannerIcon}>
                <Crown size={16} color="#F59E0B" />
              </View>
              <View style={styles.premiumBannerContent}>
                <Text style={styles.premiumBannerTitle}>Save Filter Presets</Text>
                <Text style={styles.premiumBannerSubtitle}>Upgrade to save and reuse your favorite filters</Text>
              </View>
              <Lock size={16} color="#9CA3AF" />
            </TouchableOpacity>
          )}
          {isPremium && showPresetInput ? (
            <View style={styles.presetInputContainer}>
              <TextInput
                style={styles.presetInput}
                placeholder="Preset name (e.g., Beach Vacation)"
                value={presetName}
                onChangeText={setPresetName}
              />
              <View style={styles.presetInputButtons}>
                <TouchableOpacity 
                  style={styles.presetCancelButton}
                  onPress={() => {
                    setShowPresetInput(false);
                    setPresetName('');
                  }}
                >
                  <Text style={styles.presetCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.presetSaveButton}
                  onPress={savePreset}
                >
                  <Save size={16} color="#fff" />
                  <Text style={styles.presetSaveText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : isPremium ? (
            <TouchableOpacity 
              style={styles.savePresetButton}
              onPress={() => setShowPresetInput(true)}
            >
              <Save size={16} color="#7C3AED" />
              <Text style={styles.savePresetText}>Save as Preset</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <PremiumPrompt
          visible={advancedFiltersGate.isShowingPrompt}
          onClose={advancedFiltersGate.hidePrompt}
          context="filters"
        />

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.footer}>
        {applyFiltersMutation.isError && (
          <View style={styles.errorBanner}>
            <AlertCircle size={16} color="#EF4444" />
            <Text style={styles.errorBannerText}>Failed to apply filters</Text>
          </View>
        )}
        <TouchableOpacity 
          style={[styles.applyButton, applyFiltersMutation.isPending && styles.applyButtonDisabled]}
          onPress={() => applyFiltersMutation.mutate()}
          disabled={applyFiltersMutation.isPending}
        >
          {applyFiltersMutation.isPending ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.applyButtonText}>
              Apply Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </Text>
          )}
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
  presetsSection: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  presetsSectionTitle: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6B7280',
    marginBottom: 10,
    textTransform: 'uppercase' as const,
  },
  presetsScroll: {
    flexDirection: 'row',
  },
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E9D5FF',
  },
  presetChipText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#7C3AED',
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
  budgetQuickOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  budgetQuickOption: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  budgetQuickOptionActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  budgetQuickOptionText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
  },
  budgetQuickOptionTextActive: {
    color: '#fff',
  },
  durationButtons: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  durationButton: {
    flex: 1,
    minWidth: '22%',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 12,
    alignItems: 'center',
  },
  durationButtonActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  durationButtonText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
  },
  durationButtonTextActive: {
    color: '#fff',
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
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 3,
  },
  distanceQuickOptions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  distanceQuickOption: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  distanceQuickOptionActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  distanceQuickText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
  },
  distanceQuickTextActive: {
    color: '#fff',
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
  requirementChipActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  requirementIcon: {
    fontSize: 14,
  },
  requirementLabel: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#374151',
  },
  requirementLabelActive: {
    color: '#fff',
  },
  savePresetSection: {
    padding: 16,
  },
  savePresetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    borderStyle: 'dashed' as const,
  },
  savePresetText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
  presetInputContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  presetInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: '#111827',
  },
  presetInputButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  presetCancelButton: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  presetCancelText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  presetSaveButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#7C3AED',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  presetSaveText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#fff',
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
    gap: 8,
  },
  errorBannerText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#EF4444',
  },
  applyButton: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  applyButtonDisabled: {
    opacity: 0.7,
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
  },
  disabledSection: {
    opacity: 0.45,
  },
  disabledChip: {
    backgroundColor: '#F3F4F6',
    borderColor: '#E5E7EB',
  },
  disabledText: {
    color: '#9CA3AF',
  },
  conflictHint: {
    fontSize: 11,
    color: '#9CA3AF',
    fontStyle: 'italic' as const,
    marginBottom: 6,
  },
  premiumFeatureBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 12,
  },
  premiumBannerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumBannerContent: {
    flex: 1,
  },
  premiumBannerTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#92400E',
    marginBottom: 2,
  },
  premiumBannerSubtitle: {
    fontSize: 12,
    color: '#B45309',
  },
  dateInputsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  dateInputGroup: {
    flex: 1,
  },
  quickDateChips: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  quickDateOption: {
    flex: 1,
    minWidth: '22%',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 8,
    alignItems: 'center',
  },
  quickDateOptionActive: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  quickDateOptionText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
  },
  quickDateOptionTextActive: {
    color: '#fff',
  },
});
