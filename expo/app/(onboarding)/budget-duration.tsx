import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Compass, ChevronRight, ArrowLeft, X, DollarSign, Clock, Info } from 'lucide-react-native';
import { useUserPreferences, TravelPreferences } from '@/contexts/UserPreferencesContext';

const BUDGET_OPTIONS: { id: TravelPreferences['budgetTier']; label: string; sublabel: string; value: number }[] = [
  { id: 'budget', label: '$500', sublabel: 'Budget', value: 500 },
  { id: 'moderate', label: '$1,500', sublabel: 'Moderate', value: 1500 },
  { id: 'premium', label: '$3,000', sublabel: 'Premium', value: 3000 },
  { id: 'luxury', label: '$6,000+', sublabel: 'Luxury', value: 6000 },
];

const DURATION_OPTIONS = [
  { id: 'short', label: '3-5 days', sublabel: 'Weekend trip', value: '3-5' },
  { id: 'week', label: '1 week', sublabel: 'Standard', value: '7' },
  { id: 'two-weeks', label: '2 weeks', sublabel: 'Extended stay', value: '14' },
  { id: 'month', label: '1 month+', sublabel: 'Long vacation', value: '30+' },
];

const MATCHING_DESTINATIONS = [
  {
    id: 'bali',
    name: 'Bali, Indonesia',
    type: 'Paradise beach',
    price: '$1,200',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400',
  },
  {
    id: 'thailand',
    name: 'Thailand',
    type: 'Exotic culture',
    price: '$1,100',
    image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=400',
  },
  {
    id: 'portugal',
    name: 'Portugal',
    type: 'Hidden gem',
    price: '$1,500',
    image: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=400',
  },
];

export default function BudgetDurationScreen() {
  const router = useRouter();
  const { preferences, updatePreferences } = useUserPreferences();
  
  const [budgetValue, setBudgetValue] = useState(preferences.budget || 1500);
  const [selectedBudget, setSelectedBudget] = useState<TravelPreferences['budgetTier']>(preferences.budgetTier || 'moderate');
  const [selectedDuration, setSelectedDuration] = useState(preferences.duration || '7');
  const [isSaving, setIsSaving] = useState(false);

  const handleContinue = async () => {
    setIsSaving(true);
    console.log('[BudgetDuration] Saving preferences:', { budget: budgetValue, budgetTier: selectedBudget, duration: selectedDuration });
    
    try {
      await updatePreferences({ 
        budget: budgetValue, 
        budgetTier: selectedBudget,
        duration: selectedDuration 
      });
      console.log('[BudgetDuration] Preferences saved, navigating to trip-type');
      router.push('/(onboarding)/trip-type');
    } catch (error) {
      console.error('[BudgetDuration] Error saving preferences:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkip = () => {
    console.log('[BudgetDuration] Skipping budget/duration selection');
    router.push('/(onboarding)/trip-type');
  };

  const handleBudgetSelect = (option: typeof BUDGET_OPTIONS[0]) => {
    setSelectedBudget(option.id);
    setBudgetValue(option.value);
  };

  const getBudgetLabel = () => {
    switch (selectedBudget) {
      case 'budget': return 'Budget friendly - Great for backpackers';
      case 'moderate': return 'Mid range - Perfect for most destinations';
      case 'premium': return 'Premium - Comfort and quality';
      case 'luxury': return 'Luxury - Top-tier experiences';
      default: return 'Mid range - Perfect for most destinations';
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#F8F6FF', '#FFFFFF', '#F0EBFF'] as const}
        style={StyleSheet.absoluteFill}
      />
      
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={20} color="#333" />
          </TouchableOpacity>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressDot} />
            <View style={[styles.progressDot, styles.progressDotActive]} />
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
          </View>

          <TouchableOpacity style={styles.closeButton} onPress={handleSkip}>
            <X size={20} color="#333" />
          </TouchableOpacity>
        </View>

        <ScrollView 
          showsVerticalScrollIndicator={false} 
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.titleSection}>
            <View style={styles.stepIcon}>
              <DollarSign size={24} color="#6B4EFF" />
            </View>
            <Text style={styles.title}>Set Your Travel Budget</Text>
            <Text style={styles.subtitle}>
              Help us find destinations that match your budget and preferred trip length.
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Budget per person</Text>
              <View style={styles.infoTag}>
                <Info size={12} color="#6B4EFF" />
                <Text style={styles.infoTagText}>For accommodations, food & activities</Text>
              </View>
            </View>

            <View style={styles.budgetDisplay}>
              <Text style={styles.budgetAmount}>${budgetValue.toLocaleString()}</Text>
              <Text style={styles.budgetLabel}>{getBudgetLabel()}</Text>
            </View>

            <View style={styles.sliderContainer}>
              <View style={styles.sliderTrack}>
                <View style={[styles.sliderFill, { width: `${Math.min((budgetValue / 6000) * 100, 100)}%` }]} />
              </View>
              <View style={styles.sliderLabels}>
                <Text style={styles.sliderLabel}>$500</Text>
                <Text style={styles.sliderLabel}>$1,500</Text>
                <Text style={styles.sliderLabel}>$3,000</Text>
                <Text style={styles.sliderLabel}>$6,000+</Text>
              </View>
            </View>

            <View style={styles.budgetOptions}>
              {BUDGET_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.budgetOption,
                    selectedBudget === option.id && styles.budgetOptionSelected
                  ]}
                  onPress={() => handleBudgetSelect(option)}
                  activeOpacity={0.7}
                  testID={`budget-${option.id}`}
                >
                  <Text style={[
                    styles.budgetOptionLabel,
                    selectedBudget === option.id && styles.budgetOptionLabelSelected
                  ]}>{option.label}</Text>
                  <Text style={[
                    styles.budgetOptionSublabel,
                    selectedBudget === option.id && styles.budgetOptionSublabelSelected
                  ]}>{option.sublabel}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleRow}>
                <Clock size={18} color="#6B4EFF" />
                <Text style={styles.cardTitle}>Trip duration</Text>
              </View>
              <Text style={styles.cardSubtitle}>How long do you usually travel?</Text>
            </View>

            <View style={styles.durationDisplay}>
              <Text style={styles.durationAmount}>
                {DURATION_OPTIONS.find(d => d.value === selectedDuration)?.label || '7 days'}
              </Text>
              <Text style={styles.durationLabel}>
                {DURATION_OPTIONS.find(d => d.value === selectedDuration)?.sublabel || 'Standard'}
              </Text>
            </View>

            <View style={styles.durationOptions}>
              {DURATION_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.durationOption,
                    selectedDuration === option.value && styles.durationOptionSelected
                  ]}
                  onPress={() => setSelectedDuration(option.value)}
                  activeOpacity={0.7}
                  testID={`duration-${option.id}`}
                >
                  <Text style={[
                    styles.durationOptionLabel,
                    selectedDuration === option.value && styles.durationOptionLabelSelected
                  ]}>{option.label}</Text>
                  <Text style={[
                    styles.durationOptionSublabel,
                    selectedDuration === option.value && styles.durationOptionSublabelSelected
                  ]}>{option.sublabel}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.matchingSection}>
            <Text style={styles.matchingSectionTitle}>Destinations matching your preferences</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.matchingScroll}
            >
              {MATCHING_DESTINATIONS.map((dest) => (
                <View key={dest.id} style={styles.destinationCard}>
                  <Image source={{ uri: dest.image }} style={styles.destinationImage} />
                  <View style={styles.destinationInfo}>
                    <Text style={styles.destinationName}>{dest.name}</Text>
                    <Text style={styles.destinationType}>{dest.type}</Text>
                  </View>
                  <Text style={styles.destinationPrice}>{dest.price}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </ScrollView>

        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.backNavButton} onPress={() => router.back()}>
            <ArrowLeft size={18} color="#666" />
            <Text style={styles.backNavText}>Back</Text>
          </TouchableOpacity>

          <Text style={styles.stepIndicator}>Step 2 of 6</Text>

          <TouchableOpacity 
            style={[styles.continueButton, isSaving && styles.continueButtonLoading]} 
            onPress={handleContinue}
            activeOpacity={0.8}
            disabled={isSaving}
            testID="continue-button"
          >
            {isSaving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Text style={styles.continueButtonText}>Continue</Text>
                <ChevronRight size={18} color="#fff" />
              </>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F6FF',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  progressContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E0D9FF',
  },
  progressDotActive: {
    backgroundColor: '#6B4EFF',
    width: 24,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 12,
  },
  stepIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F0EBFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  cardHeader: {
    marginBottom: 16,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1A1A1A',
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#888',
  },
  infoTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  infoTagText: {
    fontSize: 12,
    color: '#6B4EFF',
  },
  budgetDisplay: {
    alignItems: 'center',
    marginBottom: 20,
  },
  budgetAmount: {
    fontSize: 42,
    fontWeight: '700' as const,
    color: '#6B4EFF',
    marginBottom: 4,
  },
  budgetLabel: {
    fontSize: 13,
    color: '#888',
  },
  sliderContainer: {
    marginBottom: 20,
  },
  sliderTrack: {
    height: 8,
    backgroundColor: '#F0EBFF',
    borderRadius: 4,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#6B4EFF',
    borderRadius: 4,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  sliderLabel: {
    fontSize: 11,
    color: '#999',
  },
  budgetOptions: {
    flexDirection: 'row',
    gap: 10,
  },
  budgetOption: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  budgetOptionSelected: {
    backgroundColor: '#F0EBFF',
    borderColor: '#6B4EFF',
  },
  budgetOptionLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#333',
    marginBottom: 2,
  },
  budgetOptionLabelSelected: {
    color: '#6B4EFF',
  },
  budgetOptionSublabel: {
    fontSize: 11,
    color: '#888',
  },
  budgetOptionSublabelSelected: {
    color: '#6B4EFF',
  },
  durationDisplay: {
    alignItems: 'center',
    marginBottom: 20,
  },
  durationAmount: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#6B4EFF',
    marginBottom: 4,
  },
  durationLabel: {
    fontSize: 13,
    color: '#888',
  },
  durationOptions: {
    flexDirection: 'row',
    gap: 10,
  },
  durationOption: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  durationOptionSelected: {
    backgroundColor: '#F0EBFF',
    borderColor: '#6B4EFF',
  },
  durationOptionLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#333',
    marginBottom: 2,
    textAlign: 'center',
  },
  durationOptionLabelSelected: {
    color: '#6B4EFF',
  },
  durationOptionSublabel: {
    fontSize: 10,
    color: '#888',
    textAlign: 'center',
  },
  durationOptionSublabelSelected: {
    color: '#6B4EFF',
  },
  matchingSection: {
    marginTop: 8,
  },
  matchingSectionTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1A1A1A',
    marginBottom: 12,
  },
  matchingScroll: {
    gap: 12,
    paddingRight: 20,
  },
  destinationCard: {
    width: 140,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  destinationImage: {
    width: '100%',
    height: 90,
  },
  destinationInfo: {
    padding: 10,
    paddingBottom: 6,
  },
  destinationName: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#1A1A1A',
    marginBottom: 2,
  },
  destinationType: {
    fontSize: 11,
    color: '#888',
  },
  destinationPrice: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#6B4EFF',
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    backgroundColor: '#fff',
  },
  backNavButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  backNavText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500' as const,
  },
  stepIndicator: {
    fontSize: 13,
    color: '#999',
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#6B4EFF',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  continueButtonLoading: {
    paddingHorizontal: 32,
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  skipText: {
    fontSize: 14,
    color: '#999',
  },
});
