import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, ActivityIndicator, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronRight, ArrowLeft, User, Heart, Users, Baby, Info, Shield, Lock, PenLine } from 'lucide-react-native';
import { useUserPreferences, TravelPreferences } from '@/contexts/UserPreferencesContext';

const TRIP_TYPES: { id: NonNullable<TravelPreferences['tripType']>; icon: typeof User; iconBg: string; title: string; description: string; tags: string[] }[] = [
  {
    id: 'solo',
    icon: User,
    iconBg: '#3B82F6',
    title: 'Solo Traveler',
    description: 'Exploring the world on your own. Perfect for self-discovery and meeting new people.',
    tags: ['Independent', 'Flexible', 'Adventure'],
  },
  {
    id: 'couple',
    icon: Heart,
    iconBg: '#EC4899',
    title: 'Couple',
    description: 'Romantic getaways and shared adventures. Create unforgettable memories together.',
    tags: ['Romantic', 'Shared', 'Intimate'],
  },
  {
    id: 'friends',
    icon: Users,
    iconBg: '#F59E0B',
    title: 'Friends',
    description: 'Epic adventures with your squad. Party, explore, and make memories that last forever.',
    tags: ['Group', 'Legendary', 'Adventures'],
  },
  {
    id: 'family',
    icon: Baby,
    iconBg: '#10B981',
    title: 'Family',
    description: 'Quality time with loved ones. Kid-friendly activities and multi-generational fun.',
    tags: ['Kid-friendly', 'Bonding', 'Safe'],
  },
];

export default function TripTypeScreen() {
  const router = useRouter();
  const { preferences, updatePreferences } = useUserPreferences();
  const [selectedType, setSelectedType] = useState<TravelPreferences['tripType']>(preferences.tripType);
  const [travelBio, setTravelBio] = useState<string>(preferences.travelBio || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleContinue = async () => {
    setIsSaving(true);
    console.log('[TripType] Saving selected trip type:', selectedType);
    
    try {
      await updatePreferences({ tripType: selectedType, travelBio: travelBio.trim() });
      console.log('[TripType] Preferences saved, navigating to mobility');
      router.push('/(onboarding)/mobility');
    } catch (error) {
      console.error('[TripType] Error saving preferences:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkip = () => {
    console.log('[TripType] Skipping trip type selection');
    router.push('/(onboarding)/mobility');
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
          
          <View style={styles.stepBadge}>
            <Text style={styles.stepBadgeText}>Step 3 of 6</Text>
          </View>

          <TouchableOpacity style={styles.closeButton} onPress={handleSkip}>
            <Text style={styles.skipHeaderText}>Skip</Text>
          </TouchableOpacity>
        </View>

        <ScrollView 
          showsVerticalScrollIndicator={false} 
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.titleSection}>
            <Text style={styles.title}>Who are you traveling with?</Text>
            <Text style={styles.subtitle}>
              Select your travel companion type so we can personalize your experience and recommendations.
            </Text>
          </View>

          <View style={styles.typesGrid}>
            {TRIP_TYPES.map((type) => {
              const IconComponent = type.icon;
              const isSelected = selectedType === type.id;
              
              return (
                <TouchableOpacity
                  key={type.id}
                  style={[styles.typeCard, isSelected && styles.typeCardSelected]}
                  onPress={() => setSelectedType(type.id)}
                  activeOpacity={0.7}
                  testID={`trip-type-${type.id}`}
                >
                  <View style={[styles.typeIcon, { backgroundColor: type.iconBg }]}>
                    <IconComponent size={26} color="#fff" />
                  </View>
                  <Text style={styles.typeTitle}>{type.title}</Text>
                  <Text style={styles.typeDescription}>{type.description}</Text>
                  
                  <View style={styles.tagsRow}>
                    {type.tags.map((tag, index) => (
                      <View 
                        key={index} 
                        style={[
                          styles.tag, 
                          isSelected && { backgroundColor: `${type.iconBg}20` }
                        ]}
                      >
                        <Text style={[
                          styles.tagText,
                          isSelected && { color: type.iconBg }
                        ]}>{tag}</Text>
                      </View>
                    ))}
                  </View>

                  {isSelected && (
                    <View style={[styles.selectedIndicator, { backgroundColor: type.iconBg }]} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoIconContainer}>
              <Info size={18} color="#6B4EFF" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Why we ask this?</Text>
              <Text style={styles.infoText}>
                Your travel companion type helps us recommend destinations, activities, and accommodations that match your group dynamics.
              </Text>
            </View>
          </View>

          <View style={styles.bioCard}>
            <View style={styles.bioHeader}>
              <PenLine size={18} color="#6B4EFF" />
              <Text style={styles.bioTitle}>Tell us a bit about yourself</Text>
            </View>
            <Text style={styles.bioSubtitle}>How do you like to travel? This helps us personalize your trips.</Text>
            <TextInput
              style={styles.bioInput}
              value={travelBio}
              onChangeText={setTravelBio}
              placeholder="e.g. I like adventure, hidden gems, halal food, relaxed mornings, scenic places, and I usually travel with friends…"
              placeholderTextColor="#B0A8C8"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={500}
              testID="travel-bio-input"
            />
            <Text style={styles.bioCharCount}>{travelBio.length}/500</Text>
          </View>

          <View style={styles.securityRow}>
            <View style={styles.securityItem}>
              <Shield size={14} color="#10B981" />
              <Text style={styles.securityText}>Secure & Private</Text>
            </View>
            <View style={styles.securityItem}>
              <Lock size={14} color="#10B981" />
              <Text style={styles.securityText}>2 min to complete</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.backNavButton} onPress={() => router.back()}>
            <ArrowLeft size={18} color="#666" />
            <Text style={styles.backNavText}>Back</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.continueButton, 
              !selectedType && styles.continueButtonDisabled,
              isSaving && styles.continueButtonLoading
            ]} 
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
  stepBadge: {
    backgroundColor: '#F0EBFF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  stepBadgeText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#6B4EFF',
  },
  closeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  skipHeaderText: {
    fontSize: 15,
    color: '#999',
    fontWeight: '500' as const,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 28,
    paddingTop: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700' as const,
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  typesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  typeCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    position: 'relative',
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    overflow: 'hidden',
  },
  typeCardSelected: {
    borderColor: '#6B4EFF',
  },
  typeIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  typeTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: '#1A1A1A',
    marginBottom: 6,
  },
  typeDescription: {
    fontSize: 12,
    color: '#888',
    lineHeight: 17,
    marginBottom: 12,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  tag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 10,
    color: '#666',
    fontWeight: '500' as const,
  },
  selectedIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  infoCard: {
    backgroundColor: '#F0EBFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 20,
  },
  infoIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B4EFF',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  securityRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  securityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  securityText: {
    fontSize: 13,
    color: '#10B981',
    fontWeight: '500' as const,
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
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#6B4EFF',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  continueButtonDisabled: {
    opacity: 0.6,
  },
  continueButtonLoading: {
    paddingHorizontal: 32,
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  bioCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  bioHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
    marginBottom: 6,
  },
  bioTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1A1A1A',
  },
  bioSubtitle: {
    fontSize: 13,
    color: '#888',
    lineHeight: 18,
    marginBottom: 12,
  },
  bioInput: {
    backgroundColor: '#F8F6FF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E0D9FF',
    padding: 14,
    fontSize: 14,
    color: '#1A1A1A',
    lineHeight: 20,
    minHeight: 100,
  },
  bioCharCount: {
    fontSize: 11,
    color: '#B0A8C8',
    textAlign: 'right' as const,
    marginTop: 6,
  },
});
