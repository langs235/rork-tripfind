import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Image,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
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
  Camera,
  Check,
  CalendarDays,
  MessageSquare,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import CalendarPicker from '@/components/CalendarPicker';

type FlowStep = 'input' | 'photo_analyzing' | 'photo_options' | 'interpreting' | 'adjust';

interface AIInterpretation {
  destination: string;
  confidence: 'High' | 'Medium' | 'Low';
  vibes: string[];
  suggestedDuration: string;
  estimatedBudget: string;
}

interface PhotoDetection {
  destination: string;
  confidence: 'High' | 'Medium' | 'Low';
  vibes: string[];
  reason: string;
  image: string;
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

const PHOTO_ANALYSIS_STEPS = [
  'Analyzing image',
  'Detecting landmarks',
  'Matching destination',
  'Preparing options',
] as const;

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

function simulatePhotoAI(): PhotoDetection[] {
  return [
    {
      destination: 'Santorini, Greece',
      confidence: 'High',
      vibes: ['Romantic', 'Photography', 'Beach'],
      reason: 'White-washed buildings and blue domes detected',
      image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400',
    },
    {
      destination: 'Amalfi Coast, Italy',
      confidence: 'Medium',
      vibes: ['Coastal', 'Romance', 'Culture'],
      reason: 'Mediterranean coastal architecture detected',
      image: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?w=400',
    },
    {
      destination: 'Mykonos, Greece',
      confidence: 'Low',
      vibes: ['Beach', 'Nightlife', 'Photography'],
      reason: 'Similar Cycladic style detected',
      image: 'https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=400',
    },
  ];
}

export default function CreateTripScreen() {
  const router = useRouter();
  const { colors, isDarkMode } = useAppSettings();
  const params = useLocalSearchParams<{ prefill?: string; source?: string }>();

  const isPhotoSource = params.source === 'photo';
  const initialStep: FlowStep = isPhotoSource ? 'photo_analyzing' : 'input';

  const [step, setStep] = useState<FlowStep>(initialStep);
  const [inspirationText, setInspirationText] = useState(
    params.source === 'link' || params.source === 'vibe' ? (params.prefill ?? '') : ''
  );
  const [photoUri] = useState<string | null>(isPhotoSource ? (params.prefill ?? null) : null);
  const [interpretation, setInterpretation] = useState<AIInterpretation | null>(null);
  const [photoDetections, setPhotoDetections] = useState<PhotoDetection[]>([]);
  const [selectedDetection, setSelectedDetection] = useState<number | null>(null);
  const [analysisStep, setAnalysisStep] = useState(0);

  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<string | null>(null);
  const [travelers, setTravelers] = useState(1);
  const [manualDestination, setManualDestination] = useState('');
  const [showDestinationInput, setShowDestinationInput] = useState(false);
  const [useFixedDates, setUseFixedDates] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [customBudget, setCustomBudget] = useState('');
  const [additionalPreferences, setAdditionalPreferences] = useState('');
  const [startDateObj, setStartDateObj] = useState<Date | null>(null);
  const [endDateObj, setEndDateObj] = useState<Date | null>(null);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslate = useRef(new Animated.Value(20)).current;
  const adjustOpacity = useRef(new Animated.Value(0)).current;
  const adjustTranslate = useRef(new Animated.Value(16)).current;
  const pulseAnim = useRef(new Animated.Value(0.4)).current;
  const stepAnims = useRef(PHOTO_ANALYSIS_STEPS.map(() => new Animated.Value(0))).current;
  const optionsOpacity = useRef(new Animated.Value(0)).current;

  const s = useMemo(() => createStyles(colors, isDarkMode), [colors, isDarkMode]);

  useEffect(() => {
    if (isPhotoSource && step === 'photo_analyzing') {
      console.log('[CreateTrip] Starting photo analysis for:', photoUri);

      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 0.4, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();

      PHOTO_ANALYSIS_STEPS.forEach((_, idx) => {
        setTimeout(() => {
          setAnalysisStep(idx);
          if (Platform.OS !== 'web') {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
          Animated.timing(stepAnims[idx], { toValue: 1, duration: 350, useNativeDriver: true }).start();
        }, idx * 700 + 400);
      });

      setTimeout(() => {
        const detections = simulatePhotoAI();
        setPhotoDetections(detections);
        setStep('photo_options');
        Animated.timing(optionsOpacity, { toValue: 1, duration: 400, useNativeDriver: true }).start();
        if (Platform.OS !== 'web') {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        console.log('[CreateTrip] Photo analysis complete, showing options');
      }, PHOTO_ANALYSIS_STEPS.length * 700 + 600);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const handleSelectDetection = useCallback((index: number) => {
    console.log('[CreateTrip] Selected detection:', index, photoDetections[index]?.destination);
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setSelectedDetection(index);
  }, [photoDetections]);

  const handleConfirmDetection = useCallback(() => {
    if (selectedDetection === null) return;
    const det = photoDetections[selectedDetection];
    console.log('[CreateTrip] Confirmed detection:', det.destination);

    setInterpretation({
      destination: det.destination,
      confidence: det.confidence,
      vibes: det.vibes,
      suggestedDuration: '7 days',
      estimatedBudget: '$1,500 – $3,000',
    });
    setStep('adjust');
    setShowDestinationInput(det.confidence === 'Low');
    animateCard();
    setTimeout(() => animateAdjust(), 200);
  }, [selectedDetection, photoDetections, animateCard, animateAdjust]);

  const handleGenerate = useCallback(() => {
    const dest = manualDestination.trim() || interpretation?.destination || '';
    console.log('[CreateTrip] Generating trip for:', dest, 'dates:', startDate, '-', endDate);
    router.push({
      pathname: '/(tabs)/(trips)/generate-trip',
      params: {
        destinationName: dest,
        destinationId: dest.toLowerCase().replace(/\s/g, '-'),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
        ...(customBudget ? { budget: customBudget } : {}),
        ...(selectedBudget ? { budgetTier: selectedBudget } : {}),
        ...(additionalPreferences ? { preferences: additionalPreferences } : {}),
        travelers: String(travelers),
      },
    });
  }, [manualDestination, interpretation, router, startDate, endDate, customBudget, selectedBudget, additionalPreferences, travelers]);

  const confidenceColor = (c: string) => {
    if (c === 'High') return '#10B981';
    if (c === 'Medium') return '#F59E0B';
    return '#EF4444';
  };

  const inputHasContent = inspirationText.trim().length > 0;

  const renderPhotoAnalyzing = () => (
    <View style={s.photoAnalyzingContainer}>
      {photoUri && (
        <View style={s.photoPreviewWrap}>
          <Image source={{ uri: photoUri }} style={s.photoPreview} />
          <View style={s.photoPreviewOverlay}>
            <Animated.View style={[s.scanLine, { opacity: pulseAnim }]} />
          </View>
        </View>
      )}

      <View style={s.analysisStepsContainer}>
        <Text style={s.analysisTitle}>Analyzing your photo</Text>
        {PHOTO_ANALYSIS_STEPS.map((label, idx) => (
          <Animated.View
            key={idx}
            style={[
              s.analysisStepRow,
              { opacity: stepAnims[idx] },
            ]}
          >
            <View style={[
              s.analysisStepDot,
              idx <= analysisStep && s.analysisStepDotActive,
              idx < analysisStep && s.analysisStepDotComplete,
            ]}>
              {idx < analysisStep ? (
                <Check size={10} color="#fff" strokeWidth={3} />
              ) : idx === analysisStep ? (
                <Animated.View style={[s.analysisStepPulse, { opacity: pulseAnim }]} />
              ) : null}
            </View>
            <Text style={[
              s.analysisStepText,
              idx <= analysisStep && s.analysisStepTextActive,
            ]}>
              {label}
            </Text>
          </Animated.View>
        ))}
      </View>
    </View>
  );

  const renderPhotoOptions = () => (
    <Animated.View style={[s.photoOptionsContainer, { opacity: optionsOpacity }]}>
      <View style={s.photoOptionsHeader}>
        <Camera size={18} color={colors.primary} />
        <Text style={s.photoOptionsTitle}>Detected Destinations</Text>
      </View>
      <Text style={s.photoOptionsSubtitle}>Select the best match for your photo</Text>

      {photoDetections.map((det, idx) => {
        const isSelected = selectedDetection === idx;
        return (
          <TouchableOpacity
            key={idx}
            style={[
              s.detectionCard,
              isSelected && s.detectionCardSelected,
            ]}
            onPress={() => handleSelectDetection(idx)}
            activeOpacity={0.85}
            testID={`detection-option-${idx}`}
          >
            <Image source={{ uri: det.image }} style={s.detectionImage} />
            <View style={s.detectionContent}>
              <View style={s.detectionTitleRow}>
                <Text style={s.detectionName}>{det.destination}</Text>
                {isSelected && (
                  <View style={s.detectionCheckmark}>
                    <Check size={12} color="#fff" strokeWidth={3} />
                  </View>
                )}
              </View>
              <View style={s.detectionConfidenceRow}>
                <View style={[s.detectionConfBadge, { backgroundColor: `${confidenceColor(det.confidence)}18` }]}>
                  <Text style={[s.detectionConfText, { color: confidenceColor(det.confidence) }]}>
                    {det.confidence}
                  </Text>
                </View>
                <Text style={s.detectionReason} numberOfLines={1}>{det.reason}</Text>
              </View>
              <View style={s.detectionVibes}>
                {det.vibes.slice(0, 3).map((v) => (
                  <View key={v} style={s.detectionVibePill}>
                    <Text style={s.detectionVibeText}>{v}</Text>
                  </View>
                ))}
              </View>
            </View>
          </TouchableOpacity>
        );
      })}

      <TouchableOpacity
        style={[s.confirmDetectionButton, selectedDetection === null && s.confirmDetectionDisabled]}
        onPress={handleConfirmDetection}
        activeOpacity={selectedDetection !== null ? 0.8 : 1}
        disabled={selectedDetection === null}
        testID="confirm-detection-button"
      >
        <Sparkles size={18} color="#fff" />
        <Text style={s.confirmDetectionText}>Continue with selection</Text>
        <ChevronRight size={18} color="#fff" />
      </TouchableOpacity>

      <TouchableOpacity
        style={s.startOverBtn}
        onPress={() => router.back()}
        testID="photo-start-over-btn"
      >
        <ArrowLeft size={14} color={colors.textTertiary} />
        <Text style={[s.startOverText, { color: colors.textTertiary }]}>Back to Create</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <KeyboardAvoidingView
      style={s.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SafeAreaView style={s.container} edges={['bottom']}>
        <ScrollView
          style={s.flex}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {step === 'photo_analyzing' && renderPhotoAnalyzing()}

          {step === 'photo_options' && renderPhotoOptions()}

          {step === 'input' && (
            <View style={s.inputStep}>
              <View style={s.inputHeader}>
                <Sparkles size={20} color="#F59E0B" />
                <Text style={s.inputTitle}>What inspired you?</Text>
              </View>
              <Text style={s.inputHint}>
                Paste a reel link, describe a vibe, or tell us about a place you saw.
              </Text>
              <TextInput
                style={s.inspirationInput}
                placeholder={'"Cozy village in Portugal with great food and sunsets"'}
                placeholderTextColor={colors.textMuted}
                value={inspirationText}
                onChangeText={setInspirationText}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                testID="inspiration-input"
              />
              <TouchableOpacity
                style={[s.analyzeButton, !inputHasContent && s.analyzeButtonDisabled]}
                onPress={handleAnalyze}
                activeOpacity={0.8}
                disabled={!inputHasContent}
                testID="analyze-button"
              >
                <Sparkles size={18} color="#fff" />
                <Text style={s.analyzeButtonText}>See what AI finds</Text>
              </TouchableOpacity>
            </View>
          )}

          {step === 'interpreting' && (
            <View style={s.interpretingStep}>
              <Animated.View style={[s.interpretingPulse, { opacity: pulseAnim }]}>
                <Sparkles size={32} color={colors.primary} />
              </Animated.View>
              <Text style={s.interpretingText}>Analyzing your inspiration...</Text>
              <Text style={s.interpretingHint}>Matching destinations, vibes, and budget</Text>
            </View>
          )}

          {step === 'adjust' && interpretation && (
            <View>
              <Animated.View
                style={[
                  s.aiCard,
                  { opacity: cardOpacity, transform: [{ translateY: cardTranslate }] },
                ]}
              >
                <View style={s.aiCardHeader}>
                  <Sparkles size={16} color={colors.primary} />
                  <Text style={s.aiCardTitle}>AI Interpretation</Text>
                </View>

                <View style={s.aiRow}>
                  <MapPin size={16} color={colors.textTertiary} />
                  <Text style={s.aiLabel}>Destination</Text>
                  <Text style={s.aiValue}>{interpretation.destination}</Text>
                </View>

                <View style={s.aiRow}>
                  {interpretation.confidence === 'High' ? (
                    <CheckCircle size={16} color={confidenceColor(interpretation.confidence)} />
                  ) : (
                    <AlertCircle size={16} color={confidenceColor(interpretation.confidence)} />
                  )}
                  <Text style={s.aiLabel}>Confidence</Text>
                  <View
                    style={[
                      s.confidenceBadge,
                      { backgroundColor: `${confidenceColor(interpretation.confidence)}18` },
                    ]}
                  >
                    <Text
                      style={[
                        s.confidenceText,
                        { color: confidenceColor(interpretation.confidence) },
                      ]}
                    >
                      {interpretation.confidence}
                    </Text>
                  </View>
                </View>

                <View style={s.vibesRow}>
                  {interpretation.vibes.map((v) => (
                    <View key={v} style={s.vibePill}>
                      <Text style={s.vibePillText}>{v}</Text>
                    </View>
                  ))}
                </View>

                <View style={s.aiMetaRow}>
                  <View style={s.aiMetaItem}>
                    <Clock size={14} color={colors.textTertiary} />
                    <Text style={s.aiMetaText}>{interpretation.suggestedDuration}</Text>
                  </View>
                  <View style={s.aiMetaItem}>
                    <DollarSign size={14} color={colors.textTertiary} />
                    <Text style={s.aiMetaText}>{interpretation.estimatedBudget}</Text>
                  </View>
                </View>

                {(showDestinationInput || interpretation.confidence === 'Low') && (
                  <View style={s.manualDestWrap}>
                    <Text style={s.manualDestLabel}>
                      Not quite right? Enter destination manually:
                    </Text>
                    <View style={s.manualDestInput}>
                      <MapPin size={16} color={colors.textTertiary} />
                      <TextInput
                        style={s.manualDestField}
                        placeholder="e.g., Lisbon, Portugal"
                        placeholderTextColor={colors.textMuted}
                        value={manualDestination}
                        onChangeText={setManualDestination}
                        testID="manual-destination-input"
                      />
                    </View>
                  </View>
                )}

                {!showDestinationInput && interpretation.confidence !== 'Low' && (
                  <TouchableOpacity
                    style={s.changeDest}
                    onPress={() => setShowDestinationInput(true)}
                    testID="change-destination-btn"
                  >
                    <Text style={[s.changeDestText, { color: colors.primary }]}>Change destination</Text>
                  </TouchableOpacity>
                )}
              </Animated.View>

              <Animated.View
                style={{
                  opacity: adjustOpacity,
                  transform: [{ translateY: adjustTranslate }],
                }}
              >
                <View style={s.adjustSection}>
                  <Text style={s.adjustTitle}>Quick adjustments</Text>

                  <Text style={s.adjustLabel}>Budget</Text>
                  <View style={s.chipRow}>
                    {BUDGET_OPTIONS.map((o) => {
                      const sel = selectedBudget === o.id;
                      return (
                        <TouchableOpacity
                          key={o.id}
                          style={[s.chip, sel && s.chipSelected]}
                          onPress={() => setSelectedBudget(sel ? null : o.id)}
                          testID={`budget-${o.id}`}
                        >
                          <Text style={[s.chipText, sel && s.chipTextSelected]}>
                            {o.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={s.adjustLabel}>Budget amount (optional)</Text>
                  <View style={s.customBudgetRow}>
                    <DollarSign size={16} color={colors.textTertiary} />
                    <TextInput
                      style={s.customBudgetInput}
                      placeholder="e.g. 2500"
                      placeholderTextColor={colors.textMuted}
                      value={customBudget}
                      onChangeText={setCustomBudget}
                      keyboardType="numeric"
                      testID="custom-budget-input"
                    />
                    <Text style={s.customBudgetCurrency}>USD</Text>
                  </View>

                  <View style={s.dateToggleRow}>
                    <Text style={s.adjustLabel}>Dates</Text>
                    <TouchableOpacity
                      style={[s.dateToggle, useFixedDates && s.dateToggleActive]}
                      onPress={() => setUseFixedDates(!useFixedDates)}
                      testID="toggle-fixed-dates"
                    >
                      <Text style={[s.dateToggleText, useFixedDates && s.dateToggleTextActive]}>
                        {useFixedDates ? 'Fixed dates' : 'Flexible'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {useFixedDates ? (
                    <View style={s.fixedDatesRow}>
                      <TouchableOpacity
                        style={s.dateInputWrap}
                        onPress={() => setShowStartPicker(true)}
                        activeOpacity={0.7}
                        testID="start-date-input"
                      >
                        <CalendarDays size={14} color={colors.primary} />
                        <Text style={[s.dateInput, !startDateObj && { color: colors.textMuted }]}>
                          {startDateObj
                            ? startDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                            : 'Start date'}
                        </Text>
                      </TouchableOpacity>
                      <Text style={s.dateSeparator}>→</Text>
                      <TouchableOpacity
                        style={s.dateInputWrap}
                        onPress={() => setShowEndPicker(true)}
                        activeOpacity={0.7}
                        testID="end-date-input"
                      >
                        <CalendarDays size={14} color={colors.primary} />
                        <Text style={[s.dateInput, !endDateObj && { color: colors.textMuted }]}>
                          {endDateObj
                            ? endDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                            : 'End date'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={s.chipRow}>
                      {DURATION_OPTIONS.map((o) => {
                        const sel = selectedDuration === o.id;
                        return (
                          <TouchableOpacity
                            key={o.id}
                            style={[s.chip, sel && s.chipSelected]}
                            onPress={() => setSelectedDuration(sel ? null : o.id)}
                            testID={`duration-${o.id}`}
                          >
                            <Text style={[s.chipText, sel && s.chipTextSelected]}>
                              {o.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}

                  <Text style={s.adjustLabel}>Travelers</Text>
                  <View style={s.travelersRow}>
                    <View style={s.travelersInfo}>
                      <Users size={18} color={colors.textTertiary} />
                      <Text style={s.travelersLabel}>People</Text>
                    </View>
                    <View style={s.travelersCounter}>
                      <TouchableOpacity
                        style={s.counterBtn}
                        onPress={() => setTravelers(Math.max(1, travelers - 1))}
                        testID="travelers-minus"
                      >
                        <Text style={s.counterBtnText}>−</Text>
                      </TouchableOpacity>
                      <Text style={s.travelersCount}>{travelers}</Text>
                      <TouchableOpacity
                        style={s.counterBtn}
                        onPress={() => setTravelers(travelers + 1)}
                        testID="travelers-plus"
                      >
                        <Text style={s.counterBtnText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  <Text style={s.adjustLabel}>Additional preferences</Text>
                  <View style={s.preferencesInputWrap}>
                    <MessageSquare size={16} color={colors.textTertiary} style={{ marginTop: 2 }} />
                    <TextInput
                      style={s.preferencesInput}
                      placeholder="e.g. beachfront stay, halal food, hidden gems, no nightlife, scenic places, family-friendly, close to city center"
                      placeholderTextColor={colors.textMuted}
                      value={additionalPreferences}
                      onChangeText={setAdditionalPreferences}
                      multiline
                      numberOfLines={3}
                      textAlignVertical="top"
                      testID="additional-preferences-input"
                    />
                  </View>
                </View>

                <TouchableOpacity
                  style={s.generateButton}
                  onPress={handleGenerate}
                  activeOpacity={0.8}
                  testID="generate-trip-button"
                >
                  <Sparkles size={18} color="#fff" />
                  <Text style={s.generateButtonText}>Build My Trip</Text>
                  <ChevronRight size={18} color="#fff" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={s.startOverBtn}
                  onPress={() => {
                    setStep('input');
                    setInterpretation(null);
                    setManualDestination('');
                    setShowDestinationInput(false);
                    setPhotoDetections([]);
                    setSelectedDetection(null);
                  }}
                  testID="start-over-btn"
                >
                  <ArrowLeft size={14} color={colors.textTertiary} />
                  <Text style={[s.startOverText, { color: colors.textTertiary }]}>Start over</Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
      <CalendarPicker
        visible={showStartPicker}
        onClose={() => setShowStartPicker(false)}
        onSelect={(date) => {
          setStartDateObj(date);
          setStartDate(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
          if (endDateObj && date > endDateObj) {
            setEndDateObj(null);
            setEndDate('');
          }
          console.log('[CreateTrip] Start date selected:', date.toISOString());
        }}
        selectedDate={startDateObj}
        minDate={new Date()}
        title="Start Date"
        colors={colors}
        isDarkMode={isDarkMode}
      />
      <CalendarPicker
        visible={showEndPicker}
        onClose={() => setShowEndPicker(false)}
        onSelect={(date) => {
          setEndDateObj(date);
          setEndDate(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
          console.log('[CreateTrip] End date selected:', date.toISOString());
        }}
        selectedDate={endDateObj}
        minDate={startDateObj ?? new Date()}
        title="End Date"
        colors={colors}
        isDarkMode={isDarkMode}
      />
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: any, isDarkMode: boolean) => StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: isDarkMode ? colors.backgroundColor : '#F8F7F5',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  photoAnalyzingContainer: {
    alignItems: 'center',
    paddingTop: 20,
  },
  photoPreviewWrap: {
    width: 200,
    height: 200,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  photoPreview: {
    width: '100%',
    height: '100%',
  },
  photoPreviewOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanLine: {
    width: '80%',
    height: 2,
    backgroundColor: 'rgba(107, 78, 255, 0.6)',
    borderRadius: 1,
  },
  analysisStepsContainer: {
    width: '100%',
    paddingHorizontal: 8,
  },
  analysisTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.text,
    textAlign: 'center' as const,
    marginBottom: 24,
    letterSpacing: -0.3,
  },
  analysisStepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  analysisStepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: isDarkMode ? colors.surface : '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  analysisStepDotActive: {
    backgroundColor: isDarkMode ? 'rgba(139,92,246,0.2)' : '#EDE5FF',
  },
  analysisStepDotComplete: {
    backgroundColor: '#10B981',
  },
  analysisStepPulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  analysisStepText: {
    fontSize: 15,
    color: colors.textMuted,
    fontWeight: '500' as const,
  },
  analysisStepTextActive: {
    color: colors.text,
    fontWeight: '600' as const,
  },
  photoOptionsContainer: {
    paddingTop: 8,
  },
  photoOptionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  photoOptionsTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.text,
    letterSpacing: -0.3,
  },
  photoOptionsSubtitle: {
    fontSize: 14,
    color: colors.textTertiary,
    marginBottom: 20,
  },
  detectionCard: {
    flexDirection: 'row',
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: isDarkMode ? colors.border : '#E5E7EB',
    gap: 12,
  },
  detectionCardSelected: {
    borderColor: colors.primary,
    backgroundColor: isDarkMode ? 'rgba(139,92,246,0.08)' : '#F9F7FF',
  },
  detectionImage: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F0EEEC',
  },
  detectionContent: {
    flex: 1,
    justifyContent: 'center',
  },
  detectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detectionName: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: colors.text,
    letterSpacing: -0.2,
  },
  detectionCheckmark: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detectionConfidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  detectionConfBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  detectionConfText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  detectionReason: {
    fontSize: 12,
    color: colors.textTertiary,
    flex: 1,
  },
  detectionVibes: {
    flexDirection: 'row',
    gap: 4,
  },
  detectionVibePill: {
    backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F0EBFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  detectionVibeText: {
    fontSize: 10,
    fontWeight: '500' as const,
    color: colors.primary,
  },
  confirmDetectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
    marginTop: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  confirmDetectionDisabled: {
    opacity: 0.45,
  },
  confirmDetectionText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#fff',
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
    color: colors.text,
    letterSpacing: -0.3,
  },
  inputHint: {
    fontSize: 14,
    color: colors.textTertiary,
    lineHeight: 20,
    marginBottom: 20,
  },
  inspirationInput: {
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.text,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#E5E7EB',
    minHeight: 110,
    lineHeight: 22,
  },
  analyzeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
    marginTop: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  analyzeButtonDisabled: {
    backgroundColor: isDarkMode ? colors.surface : '#D1D5DB',
    shadowOpacity: 0,
    elevation: 0,
  },
  analyzeButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#fff',
  },
  interpretingStep: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 16,
  },
  interpretingPulse: {
    marginBottom: 8,
  },
  interpretingText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: colors.text,
  },
  interpretingHint: {
    fontSize: 14,
    color: colors.textMuted,
  },
  aiCard: {
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: isDarkMode ? 'rgba(139,92,246,0.15)' : '#E8E5FF',
    shadowColor: colors.primary,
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
    color: colors.primary,
  },
  aiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  aiLabel: {
    fontSize: 13,
    color: colors.textTertiary,
    width: 80,
  },
  aiValue: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: colors.text,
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
    backgroundColor: isDarkMode ? 'rgba(139,92,246,0.12)' : '#F0EBFF',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  vibePillText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: colors.primary,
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
    color: colors.textSecondary,
    fontWeight: '500' as const,
  },
  manualDestWrap: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: isDarkMode ? colors.border : '#F0F0F0',
  },
  manualDestLabel: {
    fontSize: 13,
    color: colors.textTertiary,
    marginBottom: 8,
  },
  manualDestInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#E5E7EB',
    gap: 10,
  },
  manualDestField: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  changeDest: {
    marginTop: 14,
    alignSelf: 'flex-start',
  },
  changeDestText: {
    fontSize: 13,
    fontWeight: '500' as const,
  },
  adjustSection: {
    marginTop: 24,
  },
  adjustTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: colors.text,
    marginBottom: 18,
    letterSpacing: -0.2,
  },
  adjustLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  chip: {
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: isDarkMode ? colors.border : '#E5E7EB',
  },
  chipSelected: {
    borderColor: colors.primary,
    backgroundColor: isDarkMode ? 'rgba(139,92,246,0.1)' : '#F5F3FF',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: colors.textSecondary,
  },
  chipTextSelected: {
    color: colors.primary,
    fontWeight: '600' as const,
  },
  travelersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#E5E7EB',
    marginBottom: 10,
  },
  travelersInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  travelersLabel: {
    fontSize: 14,
    color: colors.textSecondary,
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
    backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterBtnText: {
    fontSize: 20,
    fontWeight: '500' as const,
    color: colors.textSecondary,
  },
  travelersCount: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: colors.text,
    minWidth: 22,
    textAlign: 'center' as const,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
    marginTop: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#fff',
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
  },
  customBudgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#E5E7EB',
    gap: 10,
    marginBottom: 18,
  },
  customBudgetInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 0,
  },
  customBudgetCurrency: {
    fontSize: 13,
    color: colors.textTertiary,
    fontWeight: '500' as const,
  },
  dateToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  dateToggle: {
    backgroundColor: isDarkMode ? colors.surface : '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#E5E7EB',
  },
  dateToggleActive: {
    backgroundColor: isDarkMode ? 'rgba(139,92,246,0.1)' : '#F5F3FF',
    borderColor: colors.primary,
  },
  dateToggleText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: colors.textSecondary,
  },
  dateToggleTextActive: {
    color: colors.primary,
    fontWeight: '600' as const,
  },
  fixedDatesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },
  dateInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#E5E7EB',
    gap: 8,
  },
  dateInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    paddingVertical: 0,
  },
  dateSeparator: {
    fontSize: 16,
    color: colors.textTertiary,
    fontWeight: '500' as const,
  },
  preferencesInputWrap: {
    flexDirection: 'row',
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 12,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#E5E7EB',
    gap: 10,
    marginBottom: 4,
    alignItems: 'flex-start',
  },
  preferencesInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    minHeight: 60,
    lineHeight: 20,
    paddingVertical: 0,
  },
});
