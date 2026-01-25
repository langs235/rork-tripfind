import { useState, useMemo } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mountain, Waves, Landmark, Moon, Utensils, TreePine, Heart, Building2, Crown, Camera, Umbrella, ShoppingBag, ChevronRight, Edit3, DollarSign, Clock, User, Users, Baby, Check, ArrowLeft } from 'lucide-react-native';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/authService';

const TRAVEL_STYLE_ICONS: Record<string, typeof Mountain> = {
  adventure: Mountain,
  relaxation: Waves,
  culture: Landmark,
  nightlife: Moon,
  foodie: Utensils,
  nature: TreePine,
  romance: Heart,
  urban: Building2,
  luxury: Crown,
  photography: Camera,
  beach: Umbrella,
  shopping: ShoppingBag,
};

const TRAVEL_STYLE_COLORS: Record<string, string> = {
  adventure: '#EF4444',
  relaxation: '#3B82F6',
  culture: '#F59E0B',
  nightlife: '#8B5CF6',
  foodie: '#EC4899',
  nature: '#10B981',
  romance: '#F43F5E',
  urban: '#6366F1',
  luxury: '#D97706',
  photography: '#0EA5E9',
  beach: '#14B8A6',
  shopping: '#A855F7',
};

const TRIP_TYPE_ICONS = {
  solo: User,
  couple: Heart,
  friends: Users,
  family: Baby,
};

const TRIP_TYPE_LABELS = {
  solo: 'Solo Traveler',
  couple: 'Couple',
  friends: 'Friends',
  family: 'Family',
};

export default function EditPreferencesScreen() {
  const router = useRouter();
  const { preferences, updatePreferences, resetPreferences } = useUserPreferences();
  const { user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const budgetLabel = useMemo(() => {
    switch (preferences.budgetTier) {
      case 'budget': return '$500 (Budget)';
      case 'moderate': return '$1,500 (Moderate)';
      case 'premium': return '$3,000 (Premium)';
      case 'luxury': return '$6,000+ (Luxury)';
      default: return '$1,500 (Moderate)';
    }
  }, [preferences.budgetTier]);

  const durationLabel = useMemo(() => {
    switch (preferences.duration) {
      case '3-5': return '3-5 days';
      case '7': return '1 week';
      case '14': return '2 weeks';
      case '30+': return '1 month+';
      default: return '1 week';
    }
  }, [preferences.duration]);

  const tripType = preferences.tripType || 'friends';
  const TripTypeIcon = TRIP_TYPE_ICONS[tripType] || Users;
  const tripTypeLabel = TRIP_TYPE_LABELS[tripType] || 'Friends';

  const handleSaveToServer = async () => {
    if (!user?.id) return;
    
    setIsSaving(true);
    console.log('[EditPreferences] Saving preferences to server...');
    
    try {
      await authService.saveUserPreferences(user.id, {
        travelStyles: preferences.travelStyles,
        budget: preferences.budget,
        budgetTier: preferences.budgetTier,
        duration: preferences.duration,
        tripType: preferences.tripType,
      });
      console.log('[EditPreferences] Preferences saved successfully');
      router.back();
    } catch (error) {
      console.error('[EditPreferences] Error saving preferences:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    setIsResetting(true);
    console.log('[EditPreferences] Resetting preferences...');
    
    try {
      await resetPreferences();
      console.log('[EditPreferences] Preferences reset');
    } catch (error) {
      console.error('[EditPreferences] Error resetting preferences:', error);
    } finally {
      setIsResetting(false);
    }
  };

  const navigateToOnboarding = (screen: string) => {
    router.push(`/(onboarding)/${screen}` as any);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Edit Preferences</Text>
          <Text style={styles.subtitle}>
            Update your travel preferences to get better personalized recommendations
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Travel Styles</Text>
            <TouchableOpacity 
              style={styles.editSectionButton}
              onPress={() => navigateToOnboarding('travel-style')}
            >
              <Edit3 size={14} color="#6B4EFF" />
              <Text style={styles.editSectionText}>Edit</Text>
            </TouchableOpacity>
          </View>
          
          {preferences.travelStyles.length > 0 ? (
            <View style={styles.stylesGrid}>
              {preferences.travelStyles.map((style) => {
                const IconComponent = TRAVEL_STYLE_ICONS[style] || Mountain;
                const color = TRAVEL_STYLE_COLORS[style] || '#6B4EFF';
                return (
                  <View key={style} style={[styles.styleChip, { backgroundColor: `${color}15`, borderColor: color }]}>
                    <IconComponent size={14} color={color} />
                    <Text style={[styles.styleChipText, { color }]}>
                      {style.charAt(0).toUpperCase() + style.slice(1)}
                    </Text>
                  </View>
                );
              })}
            </View>
          ) : (
            <TouchableOpacity 
              style={styles.emptyState}
              onPress={() => navigateToOnboarding('travel-style')}
            >
              <Text style={styles.emptyStateText}>No travel styles selected</Text>
              <Text style={styles.emptyStateAction}>Tap to add your preferences</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Budget & Duration</Text>
            <TouchableOpacity 
              style={styles.editSectionButton}
              onPress={() => navigateToOnboarding('budget-duration')}
            >
              <Edit3 size={14} color="#6B4EFF" />
              <Text style={styles.editSectionText}>Edit</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.budgetDurationRow}>
            <View style={styles.budgetDurationItem}>
              <View style={[styles.budgetDurationIcon, { backgroundColor: '#ECFDF5' }]}>
                <DollarSign size={18} color="#10B981" />
              </View>
              <View>
                <Text style={styles.budgetDurationLabel}>Budget</Text>
                <Text style={styles.budgetDurationValue}>{budgetLabel}</Text>
              </View>
            </View>
            
            <View style={styles.budgetDurationItem}>
              <View style={[styles.budgetDurationIcon, { backgroundColor: '#FEF3C7' }]}>
                <Clock size={18} color="#F59E0B" />
              </View>
              <View>
                <Text style={styles.budgetDurationLabel}>Duration</Text>
                <Text style={styles.budgetDurationValue}>{durationLabel}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Trip Type</Text>
            <TouchableOpacity 
              style={styles.editSectionButton}
              onPress={() => navigateToOnboarding('trip-type')}
            >
              <Edit3 size={14} color="#6B4EFF" />
              <Text style={styles.editSectionText}>Edit</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.tripTypeCard}>
            <View style={[styles.tripTypeIcon, { backgroundColor: '#F0EBFF' }]}>
              <TripTypeIcon size={24} color="#6B4EFF" />
            </View>
            <View style={styles.tripTypeContent}>
              <Text style={styles.tripTypeLabel}>{tripTypeLabel}</Text>
              <Text style={styles.tripTypeDescription}>
                {tripType === 'solo' && 'Exploring the world on your own'}
                {tripType === 'couple' && 'Romantic getaways and shared adventures'}
                {tripType === 'friends' && 'Epic adventures with your squad'}
                {tripType === 'family' && 'Quality time with loved ones'}
              </Text>
            </View>
            <ChevronRight size={20} color="#999" />
          </View>
        </View>

        <View style={styles.section}>
          <TouchableOpacity 
            style={styles.advancedButton}
            onPress={() => router.push('/(tabs)/(profile)/travel-preferences')}
          >
            <Text style={styles.advancedButtonText}>Advanced Preferences</Text>
            <ChevronRight size={18} color="#6B4EFF" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.resetButton}
          onPress={handleReset}
          disabled={isResetting}
        >
          {isResetting ? (
            <ActivityIndicator size="small" color="#DC2626" />
          ) : (
            <Text style={styles.resetText}>Reset to Defaults</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.cancelButton} 
          onPress={() => router.back()}
          disabled={isSaving}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.saveButton, isSaving && styles.saveButtonLoading]}
          onPress={handleSaveToServer}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Check size={18} color="#fff" />
              <Text style={styles.saveText}>Save Changes</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#1A1A1A',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: '#1A1A1A',
  },
  editSectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#F0EBFF',
    borderRadius: 20,
  },
  editSectionText: {
    fontSize: 13,
    color: '#6B4EFF',
    fontWeight: '500' as const,
  },
  stylesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  styleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  styleChipText: {
    fontSize: 13,
    fontWeight: '500' as const,
  },
  emptyState: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderStyle: 'dashed',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  emptyStateAction: {
    fontSize: 13,
    color: '#6B4EFF',
    fontWeight: '500' as const,
  },
  budgetDurationRow: {
    flexDirection: 'row',
    gap: 12,
  },
  budgetDurationItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 14,
  },
  budgetDurationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetDurationLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  budgetDurationValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1A1A1A',
  },
  tripTypeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  tripTypeIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripTypeContent: {
    flex: 1,
  },
  tripTypeLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1A1A1A',
    marginBottom: 2,
  },
  tripTypeDescription: {
    fontSize: 13,
    color: '#888',
  },
  advancedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  advancedButtonText: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: '#6B4EFF',
  },
  resetButton: {
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: 8,
  },
  resetText: {
    fontSize: 14,
    color: '#DC2626',
    fontWeight: '500' as const,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '600' as const,
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#6B4EFF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveButtonLoading: {
    opacity: 0.8,
  },
  saveText: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '600' as const,
  },
});
