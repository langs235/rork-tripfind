import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  MapPin,
  Users,
  DollarSign,
  ChevronRight,
  ArrowLeft,
  Sparkles,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react-native';

type FlowStep = 'input' | 'interpreting' | 'adjust';

interface AIInterpretation {
  destination: string;
  confidence: 'High' | 'Medium' | 'Low';
  vibes: string[];
  suggestedDuration: string;
  estimatedBudget: string;
}

const BUDGET_OPTIONS = [
  { id: 'budget', label: 'Budget', range: '$0 – $1,000' },
  { id: 'moderate', label: 'Moderate', range: '$1,000 – $3,000' },
  { id: 'luxury', label: 'Luxury', range: '$3,000 – $5,000' },
  { id: 'premium', label: 'Premium', range: '$5,000+' },
];

const DURATION_OPTIONS = [
  { id: '3', label: '3 days' },
  { id: '5', label: '5 days' },
  { id: '7', label: '1 week' },
  { id: '14', label: '2 weeks' },
];

function simulateAI(input: string): AIInterpretation {
  const lower = input.toLowerCase();

  let destination = 'Bali, Indonesia';
  let vibes = ['Tropical', 'Relaxation', 'Culture'];
  let confidence: 'High' | 'Medium' | 'Low' = 'Medium';

  if (lower.includes('paris') || lower.includes('france') || lower.includes('eiffel')) {
    destination = 'Paris, France';
    vibes = ['Romance', 'Culture', 'Foodie'];
    confidence = 'High';
  } else if (lower.includes('tokyo') || lower.includes('japan')) {
    destination = 'Tokyo, Japan';
    vibes = ['Urban', 'Culture', 'Foodie'];
    confidence = 'High';
  } else if (lower.includes('bali') || lower.includes('indonesia')) {
    destination = 'Bali, Indonesia';
    vibes = ['Tropical', 'Relaxation', 'Nature'];
    confidence = 'High';
  } else if (lower.includes('new york') || lower.includes('nyc')) {
    destination = 'New York City, USA';
    vibes = ['Urban', 'Nightlife', 'Culture'];
    confidence = 'High';
  } else if (lower.includes('beach') || lower.includes('ocean') || lower.includes('tropical')) {
    destination = 'Maldives';
    vibes = ['Beach', 'Relaxation', 'Luxury'];
    confidence = 'Medium';
  } else if (lower.includes('mountain') || lower.includes('hiking') || lower.includes('adventure')) {
    destination = 'Swiss Alps, Switzerland';
    vibes = ['Adventure', 'Nature', 'Photography'];
    confidence = 'Medium';
  } else if (lower.includes('food') || lower.includes('culinary') || lower.includes('eat')) {
    destination = 'Bangkok, Thailand';
    vibes = ['Foodie', 'Culture', 'Budget-friendly'];
    confidence = 'Medium';
  } else if (input.trim().length > 0) {
    destination = 'Costa Rica';
    vibes = ['Nature', 'Adventure', 'Relaxation'];
    confidence = 'Low';
  }

  return {
    destination,
    confidence,
    vibes,
    suggestedDuration: '7 days',
    estimatedBudget: '$1,500 – $3,000',
  };
}

export default function CreateTripScreen() {
  const router = useRouter();
  const [step, setStep] = useState<FlowStep>('input');
  const [inspirationText, setInspirationText] = useState('');
  const [interpretation, setInterpretation] = useState<AIInterpretation | null>(null);

  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<string | null>(null);
  const [travelers, setTravelers] = useState(1);
  const [manualDestination, setManualDestination] = useState('');
  const [showDestinationInput, setShowDestinationInput] = useState(false);

  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslate = useRef(new Animated.Value(20)).current;
  const adjustOpacity = useRef(new Animated.Value(0)).current;
  const adjustTranslate = useRef(new Animated.Value(16)).current;

  const animateCard = useCallback(() => {
    cardOpacity.setValue(0);
    cardTranslate.setValue(20);
    Animated.parallel([
      Animated.timing(cardOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(cardTranslate, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  }, [cardOpacity, cardTranslate]);

  const animateAdjust = useCallback(() => {
    adjustOpacity.setValue(0);
    adjustTranslate.setValue(16);
    Animated.parallel([
      Animated.timing(adjustOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.timing(adjustTranslate, { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start();
  }, [adjustOpacity, adjustTranslate]);

  const handleAnalyze = useCallback(() => {
    if (!inspirationText.trim()) return;
    console.log('[CreateTrip] Analyzing inspiration:', inspirationText);
    setStep('interpreting');

    setTimeout(() => {
      const result = simulateAI(inspirationText);
      console.log('[CreateTrip] AI interpretation:', result);
      setInterpretation(result);
      setStep('adjust');
      setShowDestinationInput(result.confidence === 'Low');
      animateCard();
      setTimeout(() => animateAdjust(), 200);
    }, 1500);
  }, [inspirationText, animateCard, animateAdjust]);

  const handleGenerate = useCallback(() => {
    const dest = manualDestination.trim() || interpretation?.destination || '';
    console.log('[CreateTrip] Generating trip for:', dest);
    router.push({
      pathname: '/(tabs)/(trips)/generate-trip',
      params: {
        destinationName: dest,
        destinationId: dest.toLowerCase().replace(/\s/g, '-'),
      },
    });
  }, [manualDestination, interpretation, router]);

  const confidenceColor = (c: string) => {
    if (c === 'High') return '#10B981';
    if (c === 'Medium') return '#F59E0B';
    return '#EF4444';
  };

  const inputHasContent = inspirationText.trim().length > 0;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {step === 'input' && (
            <View style={styles.inputStep}>
              <View style={styles.inputHeader}>
                <Sparkles size={20} color="#F59E0B" />
                <Text style={styles.inputTitle}>What inspired you?</Text>
              </View>
              <Text style={styles.inputHint}>
                Paste a reel link, describe a vibe, or tell us about a place you saw.
              </Text>
              <TextInput
                style={styles.inspirationInput}
                placeholder={'"Cozy village in Portugal with great food and sunsets"'}
                placeholderTextColor="#9CA3AF"
                value={inspirationText}
                onChangeText={setInspirationText}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                testID="inspiration-input"
              />
              <TouchableOpacity
                style={[styles.analyzeButton, !inputHasContent && styles.analyzeButtonDisabled]}
                onPress={handleAnalyze}
                activeOpacity={0.8}
                disabled={!inputHasContent}
                testID="analyze-button"
              >
                <Sparkles size={18} color="#fff" />
                <Text style={styles.analyzeButtonText}>See what AI finds</Text>
              </TouchableOpacity>
            </View>
          )}

          {step === 'interpreting' && (
            <View style={styles.interpretingStep}>
              <ActivityIndicator size="large" color="#6B4EFF" />
              <Text style={styles.interpretingText}>Analyzing your inspiration...</Text>
              <Text style={styles.interpretingHint}>Matching destinations, vibes, and budget</Text>
            </View>
          )}

          {step === 'adjust' && interpretation && (
            <View>
              <Animated.View
                style={[
                  styles.aiCard,
                  { opacity: cardOpacity, transform: [{ translateY: cardTranslate }] },
                ]}
              >
                <View style={styles.aiCardHeader}>
                  <Sparkles size={16} color="#6B4EFF" />
                  <Text style={styles.aiCardTitle}>AI Interpretation</Text>
                </View>

                <View style={styles.aiRow}>
                  <MapPin size={16} color="#6B7280" />
                  <Text style={styles.aiLabel}>Destination</Text>
                  <Text style={styles.aiValue}>{interpretation.destination}</Text>
                </View>

                <View style={styles.aiRow}>
                  {interpretation.confidence === 'High' ? (
                    <CheckCircle size={16} color={confidenceColor(interpretation.confidence)} />
                  ) : (
                    <AlertCircle size={16} color={confidenceColor(interpretation.confidence)} />
                  )}
                  <Text style={styles.aiLabel}>Confidence</Text>
                  <View
                    style={[
                      styles.confidenceBadge,
                      { backgroundColor: `${confidenceColor(interpretation.confidence)}18` },
                    ]}
                  >
                    <Text
                      style={[
                        styles.confidenceText,
                        { color: confidenceColor(interpretation.confidence) },
                      ]}
                    >
                      {interpretation.confidence}
                    </Text>
                  </View>
                </View>

                <View style={styles.vibesRow}>
                  {interpretation.vibes.map((v) => (
                    <View key={v} style={styles.vibePill}>
                      <Text style={styles.vibePillText}>{v}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.aiMetaRow}>
                  <View style={styles.aiMetaItem}>
                    <Clock size={14} color="#6B7280" />
                    <Text style={styles.aiMetaText}>{interpretation.suggestedDuration}</Text>
                  </View>
                  <View style={styles.aiMetaItem}>
                    <DollarSign size={14} color="#6B7280" />
                    <Text style={styles.aiMetaText}>{interpretation.estimatedBudget}</Text>
                  </View>
                </View>

                {(showDestinationInput || interpretation.confidence === 'Low') && (
                  <View style={styles.manualDestWrap}>
                    <Text style={styles.manualDestLabel}>
                      Not quite right? Enter destination manually:
                    </Text>
                    <View style={styles.manualDestInput}>
                      <MapPin size={16} color="#6B7280" />
                      <TextInput
                        style={styles.manualDestField}
                        placeholder="e.g., Lisbon, Portugal"
                        placeholderTextColor="#9CA3AF"
                        value={manualDestination}
                        onChangeText={setManualDestination}
                        testID="manual-destination-input"
                      />
                    </View>
                  </View>
                )}

                {!showDestinationInput && interpretation.confidence !== 'Low' && (
                  <TouchableOpacity
                    style={styles.changeDest}
                    onPress={() => setShowDestinationInput(true)}
                    testID="change-destination-btn"
                  >
                    <Text style={styles.changeDestText}>Change destination</Text>
                  </TouchableOpacity>
                )}
              </Animated.View>

              <Animated.View
                style={{
                  opacity: adjustOpacity,
                  transform: [{ translateY: adjustTranslate }],
                }}
              >
                <View style={styles.adjustSection}>
                  <Text style={styles.adjustTitle}>Quick adjustments</Text>

                  <Text style={styles.adjustLabel}>Budget</Text>
                  <View style={styles.chipRow}>
                    {BUDGET_OPTIONS.map((o) => {
                      const sel = selectedBudget === o.id;
                      return (
                        <TouchableOpacity
                          key={o.id}
                          style={[styles.chip, sel && styles.chipSelected]}
                          onPress={() => setSelectedBudget(sel ? null : o.id)}
                          testID={`budget-${o.id}`}
                        >
                          <Text style={[styles.chipText, sel && styles.chipTextSelected]}>
                            {o.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={styles.adjustLabel}>Duration</Text>
                  <View style={styles.chipRow}>
                    {DURATION_OPTIONS.map((o) => {
                      const sel = selectedDuration === o.id;
                      return (
                        <TouchableOpacity
                          key={o.id}
                          style={[styles.chip, sel && styles.chipSelected]}
                          onPress={() => setSelectedDuration(sel ? null : o.id)}
                          testID={`duration-${o.id}`}
                        >
                          <Text style={[styles.chipText, sel && styles.chipTextSelected]}>
                            {o.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={styles.adjustLabel}>Travelers</Text>
                  <View style={styles.travelersRow}>
                    <View style={styles.travelersInfo}>
                      <Users size={18} color="#6B7280" />
                      <Text style={styles.travelersLabel}>People</Text>
                    </View>
                    <View style={styles.travelersCounter}>
                      <TouchableOpacity
                        style={styles.counterBtn}
                        onPress={() => setTravelers(Math.max(1, travelers - 1))}
                        testID="travelers-minus"
                      >
                        <Text style={styles.counterBtnText}>−</Text>
                      </TouchableOpacity>
                      <Text style={styles.travelersCount}>{travelers}</Text>
                      <TouchableOpacity
                        style={styles.counterBtn}
                        onPress={() => setTravelers(travelers + 1)}
                        testID="travelers-plus"
                      >
                        <Text style={styles.counterBtnText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.generateButton}
                  onPress={handleGenerate}
                  activeOpacity={0.8}
                  testID="generate-trip-button"
                >
                  <Sparkles size={18} color="#fff" />
                  <Text style={styles.generateButtonText}>Build My Trip</Text>
                  <ChevronRight size={18} color="#fff" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.startOverBtn}
                  onPress={() => {
                    setStep('input');
                    setInterpretation(null);
                    setManualDestination('');
                    setShowDestinationInput(false);
                  }}
                  testID="start-over-btn"
                >
                  <ArrowLeft size={14} color="#6B7280" />
                  <Text style={styles.startOverText}>Start over</Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  inputStep: {
    paddingTop: 20,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  inputTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#1F2937',
  },
  inputHint: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 20,
  },
  inspirationInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 110,
    lineHeight: 22,
  },
  analyzeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6B4EFF',
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
    marginTop: 20,
  },
  analyzeButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  analyzeButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  interpretingStep: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 16,
  },
  interpretingText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1F2937',
  },
  interpretingHint: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  aiCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E8E5FF',
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  aiCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  aiCardTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#6B4EFF',
  },
  aiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  aiLabel: {
    fontSize: 13,
    color: '#6B7280',
    width: 80,
  },
  aiValue: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1F2937',
    flex: 1,
  },
  confidenceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
  vibesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
    marginTop: 4,
  },
  vibePill: {
    backgroundColor: '#F0EBFF',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  vibePillText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#6B4EFF',
  },
  aiMetaRow: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 4,
  },
  aiMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  aiMetaText: {
    fontSize: 13,
    color: '#4B5563',
    fontWeight: '500' as const,
  },
  manualDestWrap: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  manualDestLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
  },
  manualDestInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  manualDestField: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
  },
  changeDest: {
    marginTop: 14,
    alignSelf: 'flex-start',
  },
  changeDestText: {
    fontSize: 13,
    color: '#6B4EFF',
    fontWeight: '500' as const,
  },
  adjustSection: {
    marginTop: 24,
  },
  adjustTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 18,
  },
  adjustLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#4B5563',
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  chip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  chipSelected: {
    borderColor: '#6B4EFF',
    backgroundColor: '#F5F3FF',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#4B5563',
  },
  chipTextSelected: {
    color: '#6B4EFF',
    fontWeight: '600' as const,
  },
  travelersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 10,
  },
  travelersInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  travelersLabel: {
    fontSize: 14,
    color: '#4B5563',
  },
  travelersCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  counterBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterBtnText: {
    fontSize: 20,
    fontWeight: '500' as const,
    color: '#4B5563',
  },
  travelersCount: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: '#1F2937',
    minWidth: 22,
    textAlign: 'center' as const,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6B4EFF',
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
    marginTop: 24,
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  startOverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 16,
    paddingVertical: 10,
  },
  startOverText: {
    fontSize: 14,
    color: '#6B7280',
  },
});
