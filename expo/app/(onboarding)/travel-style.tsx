import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Compass, Mountain, Waves, Landmark, Moon, Utensils, TreePine, Heart, Building2, Crown, Camera, Umbrella, ShoppingBag, ChevronRight, ArrowLeft, X } from 'lucide-react-native';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';

const TRAVEL_STYLES = [
  {
    id: 'adventure',
    icon: Mountain,
    iconBg: '#EF4444',
    title: 'Adventure',
    description: 'Hiking, extreme sports, off-the-beaten-path experiences',
    tags: ['Hiking', 'Extreme Sports', 'Wildlife'],
  },
  {
    id: 'relaxation',
    icon: Waves,
    iconBg: '#3B82F6',
    title: 'Relaxation',
    description: 'Beach resorts, spas, peaceful getaways',
    tags: ['Beach', 'Spa', 'Wellness'],
  },
  {
    id: 'culture',
    icon: Landmark,
    iconBg: '#F59E0B',
    title: 'Culture',
    description: 'Museums, historical sites, local traditions',
    tags: ['Museums', 'History', 'Art'],
  },
  {
    id: 'nightlife',
    icon: Moon,
    iconBg: '#8B5CF6',
    title: 'Nightlife',
    description: 'Clubs, bars, vibrant evening scenes',
    tags: ['Clubs', 'Bars', 'Live Music'],
  },
  {
    id: 'foodie',
    icon: Utensils,
    iconBg: '#EC4899',
    title: 'Foodie',
    description: 'Street food, fine dining, culinary experiences',
    tags: ['Street Food', 'Fine Dining', 'Local Cuisine'],
  },
  {
    id: 'nature',
    icon: TreePine,
    iconBg: '#10B981',
    title: 'Nature',
    description: 'National parks, wildlife, scenic landscapes',
    tags: ['Parks', 'Wildlife', 'Scenic Views'],
  },
  {
    id: 'romance',
    icon: Heart,
    iconBg: '#F43F5E',
    title: 'Romance',
    description: 'Couples retreats, intimate settings, sunset views',
    tags: ['Couples', 'Intimate', 'Sunset'],
  },
  {
    id: 'urban',
    icon: Building2,
    iconBg: '#6366F1',
    title: 'Urban',
    description: 'City life, shopping, modern architecture',
    tags: ['Shopping', 'Architecture', 'City Life'],
  },
  {
    id: 'luxury',
    icon: Crown,
    iconBg: '#D97706',
    title: 'Luxury',
    description: '5-star resorts, premium experiences, exclusivity',
    tags: ['5-Star', 'Premium', 'Exclusive'],
  },
  {
    id: 'photography',
    icon: Camera,
    iconBg: '#0EA5E9',
    title: 'Photography',
    description: 'Scenic spots, unique landscapes, Instagram spots',
    tags: ['Scenic', 'Landscapes', 'Instagram'],
  },
  {
    id: 'beach',
    icon: Umbrella,
    iconBg: '#14B8A6',
    title: 'Beach',
    description: 'Tropical beaches, island hopping, water sports',
    tags: ['Tropical', 'Islands', 'Water Sports'],
  },
  {
    id: 'shopping',
    icon: ShoppingBag,
    iconBg: '#A855F7',
    title: 'Shopping',
    description: 'Markets, boutiques, local crafts',
    tags: ['Markets', 'Boutiques', 'Crafts'],
  },
];

export default function TravelStyleScreen() {
  const router = useRouter();
  const { preferences, updatePreferences } = useUserPreferences();
  const [selectedStyles, setSelectedStyles] = useState<string[]>(preferences.travelStyles || []);
  const [isSaving, setIsSaving] = useState(false);

  const toggleStyle = (styleId: string) => {
    setSelectedStyles(prev => 
      prev.includes(styleId) 
        ? prev.filter(id => id !== styleId)
        : [...prev, styleId]
    );
  };

  const handleContinue = async () => {
    setIsSaving(true);
    console.log('[TravelStyle] Saving selected styles:', selectedStyles);
    
    try {
      await updatePreferences({ travelStyles: selectedStyles });
      console.log('[TravelStyle] Preferences saved, navigating to budget-duration');
      router.push('/(onboarding)/budget-duration');
    } catch (error) {
      console.error('[TravelStyle] Error saving preferences:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkip = () => {
    console.log('[TravelStyle] Skipping travel style selection');
    router.push('/(onboarding)/budget-duration');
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
          
          <View style={styles.logoRow}>
            <View style={styles.logoIcon}>
              <Compass size={18} color="#fff" />
            </View>
            <Text style={styles.logoText}>TripFind</Text>
          </View>

          <TouchableOpacity style={styles.closeButton} onPress={handleSkip}>
            <X size={20} color="#333" />
          </TouchableOpacity>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressSteps}>
            <View style={[styles.progressDot, styles.progressDotActive]} />
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
          </View>
          <Text style={styles.progressLabel}>Step 1 of 6</Text>
        </View>

        <ScrollView 
          showsVerticalScrollIndicator={false} 
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.titleSection}>
            <Text style={styles.title}>What's Your Travel Style?</Text>
            <Text style={styles.subtitle}>
              Help us understand what makes you excited about traveling. Select all the styles that match your vibe.
            </Text>
          </View>

          <View style={styles.stylesGrid}>
            {TRAVEL_STYLES.map((style) => {
              const IconComponent = style.icon;
              const isSelected = selectedStyles.includes(style.id);
              
              return (
                <TouchableOpacity
                  key={style.id}
                  style={[styles.styleCard, isSelected && styles.styleCardSelected]}
                  onPress={() => toggleStyle(style.id)}
                  activeOpacity={0.7}
                  testID={`style-${style.id}`}
                >
                  <View style={[styles.styleIcon, { backgroundColor: style.iconBg }]}>
                    <IconComponent size={22} color="#fff" />
                  </View>
                  <Text style={styles.styleTitle}>{style.title}</Text>
                  <Text style={styles.styleDescription} numberOfLines={2}>{style.description}</Text>
                  
                  <View style={styles.tagsRow}>
                    {style.tags.map((tag, index) => (
                      <View 
                        key={index} 
                        style={[
                          styles.tag, 
                          isSelected && { backgroundColor: `${style.iconBg}20` }
                        ]}
                      >
                        <Text style={[
                          styles.tagText,
                          isSelected && { color: style.iconBg }
                        ]}>{tag}</Text>
                      </View>
                    ))}
                  </View>

                  {isSelected && (
                    <View style={[styles.selectedBadge, { backgroundColor: style.iconBg }]}>
                      <Text style={styles.selectedBadgeText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.selectionInfo}>
            <Text style={styles.selectionText}>
              {selectedStyles.length} style{selectedStyles.length !== 1 ? 's' : ''} selected
            </Text>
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
              selectedStyles.length === 0 && styles.continueButtonDisabled,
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
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#6B4EFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1A1A1A',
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
  progressContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  progressSteps: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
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
  progressLabel: {
    fontSize: 13,
    color: '#999',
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
  stylesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  styleCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    position: 'relative',
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  styleCardSelected: {
    borderColor: '#6B4EFF',
    backgroundColor: '#FAFAFF',
  },
  styleIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  styleTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1A1A1A',
    marginBottom: 4,
  },
  styleDescription: {
    fontSize: 12,
    color: '#888',
    lineHeight: 16,
    marginBottom: 10,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  tag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 10,
    color: '#666',
    fontWeight: '500' as const,
  },
  selectedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700' as const,
  },
  selectionInfo: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  selectionText: {
    fontSize: 14,
    color: '#6B4EFF',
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
