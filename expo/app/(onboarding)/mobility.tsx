import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, ChevronRight, X, Footprints, Accessibility, Route } from 'lucide-react-native';
import { useUserPreferences, Mobility } from '@/contexts/UserPreferencesContext';

const OPTIONS: { id: Mobility; title: string; description: string; icon: typeof Footprints }[] = [
  {
    id: 'walker',
    title: 'Love to walk',
    description: 'Happy to cover a city on foot — long walks, stairs, cobblestones are fine.',
    icon: Footprints,
  },
  {
    id: 'standard',
    title: 'Standard',
    description: 'Comfortable walking a few km a day. Mix of walking, transit, and occasional taxis.',
    icon: Route,
  },
  {
    id: 'limited',
    title: 'Limited mobility',
    description: 'Prefer short walks, seated transport, and accessible sites.',
    icon: Accessibility,
  },
];

export default function MobilityScreen() {
  const router = useRouter();
  const { preferences, updatePreferences } = useUserPreferences();
  const [selected, setSelected] = useState<Mobility>(preferences.mobility ?? 'standard');
  const [isSaving, setIsSaving] = useState(false);

  const handleContinue = async () => {
    setIsSaving(true);
    try {
      await updatePreferences({ mobility: selected });
      router.push('/(onboarding)/overnight');
    } catch (error) {
      console.error('[Mobility] Error saving preferences:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkip = () => router.push('/(onboarding)/overnight');

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#F8F6FF', '#FFFFFF', '#F0EBFF'] as const} style={StyleSheet.absoluteFill} />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={20} color="#333" />
          </TouchableOpacity>
          <View style={styles.progressContainer}>
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
            <View style={[styles.progressDot, styles.progressDotActive]} />
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
          </View>
          <TouchableOpacity style={styles.closeButton} onPress={handleSkip}>
            <X size={20} color="#333" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.titleSection}>
            <Text style={styles.title}>How much walking works for you?</Text>
            <Text style={styles.subtitle}>
              We'll tune daily activity density and transport choices to match.
            </Text>
          </View>

          <View style={styles.optionsList}>
            {OPTIONS.map((opt) => {
              const IconComponent = opt.icon;
              const isSelected = selected === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.optionCard, isSelected && styles.optionCardSelected]}
                  onPress={() => setSelected(opt.id)}
                  activeOpacity={0.7}
                  testID={`mobility-${opt.id}`}
                >
                  <View style={[styles.optionIcon, isSelected && styles.optionIconSelected]}>
                    <IconComponent size={22} color={isSelected ? '#fff' : '#6B4EFF'} />
                  </View>
                  <View style={styles.optionTextWrap}>
                    <Text style={[styles.optionTitle, isSelected && styles.optionTitleSelected]}>
                      {opt.title}
                    </Text>
                    <Text style={styles.optionDescription}>{opt.description}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.backNavButton} onPress={() => router.back()}>
            <ArrowLeft size={18} color="#666" />
            <Text style={styles.backNavText}>Back</Text>
          </TouchableOpacity>

          <Text style={styles.stepIndicator}>Step 4 of 6</Text>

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
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F6FF' },
  safeArea: { flex: 1 },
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
  progressContainer: { flexDirection: 'row', gap: 6 },
  progressDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E0D9FF' },
  progressDotActive: { backgroundColor: '#6B4EFF', width: 24 },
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
  scrollContent: { paddingHorizontal: 20, paddingBottom: 20 },
  titleSection: { alignItems: 'center', marginBottom: 28, paddingTop: 16 },
  title: {
    fontSize: 26,
    fontWeight: '700' as const,
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: { fontSize: 15, color: '#666', textAlign: 'center', lineHeight: 22, paddingHorizontal: 10 },
  optionsList: { gap: 12 },
  optionCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    gap: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  optionCardSelected: { borderColor: '#6B4EFF' },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F0EBFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconSelected: { backgroundColor: '#6B4EFF' },
  optionTextWrap: { flex: 1 },
  optionTitle: { fontSize: 16, fontWeight: '600' as const, color: '#1A1A1A', marginBottom: 4 },
  optionTitleSelected: { color: '#6B4EFF' },
  optionDescription: { fontSize: 13, color: '#888', lineHeight: 18 },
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
  backNavText: { fontSize: 15, color: '#666', fontWeight: '500' as const },
  stepIndicator: { fontSize: 13, color: '#999' },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#6B4EFF',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  continueButtonLoading: { paddingHorizontal: 32 },
  continueButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' as const },
});
