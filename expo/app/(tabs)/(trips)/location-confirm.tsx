import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MapPin, Check, ChevronRight, Edit3 } from 'lucide-react-native';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { MediaInput } from '@/types/supabase';

interface LocationOption {
  label: string;
  city: string;
  country: string;
}

function parseLocation(raw: string): LocationOption {
  // Expects "City, Country" or "Landmark, City, Country"
  const parts = raw.split(',').map((p) => p.trim());
  if (parts.length >= 2) {
    const country = parts[parts.length - 1];
    const city = parts.slice(0, parts.length - 1).join(', ');
    return { label: raw, city, country };
  }
  return { label: raw, city: raw, country: '' };
}

export default function LocationConfirmScreen() {
  const router = useRouter();
  const { colors, isDarkMode } = useAppSettings();
  const { user } = useAuth();
  const { mediaId, detectedPlace, detectionStatus, alternatives, reasoning } =
    useLocalSearchParams<{
      mediaId: string;
      detectedPlace: string;
      detectionStatus: string;
      alternatives: string;
      reasoning: string;
    }>();

  const detectedOption = parseLocation(detectedPlace ?? '');
  let alternativeOptions: LocationOption[] = [];
  try {
    const parsed: string[] = JSON.parse(alternatives ?? '[]');
    alternativeOptions = parsed.map(parseLocation);
  } catch {
    alternativeOptions = [];
  }

  const allOptions: LocationOption[] = [detectedOption, ...alternativeOptions].filter(
    (o) => o.city.trim().length > 0
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [customInput, setCustomInput] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  // Full media row fetched in background — used for richer confirmed_detections insert
  const [mediaRow, setMediaRow] = useState<MediaInput | null>(null);

  useEffect(() => {
    if (!mediaId) return;
    supabase
      .from('media_inputs')
      .select('id, source_url, place_name, city, country, confidence, signal_types, detected_place')
      .eq('id', mediaId)
      .single()
      .then(({ data }) => {
        if (data) setMediaRow(data as MediaInput);
      });
  }, [mediaId]);

  const handleConfirm = async () => {
    if (confirmed) return;
    setConfirmed(true);

    const usedCustom = showCustomInput && customInput.trim().length > 0;
    const chosen: LocationOption = usedCustom
      ? parseLocation(customInput.trim())
      : (allOptions[selectedIndex] ?? detectedOption);

    // Determine correctness: compare AI's top city/country to what user confirmed
    const aiCity = (mediaRow?.city ?? detectedOption.city).toLowerCase();
    const aiCountry = (mediaRow?.country ?? detectedOption.country).toLowerCase();
    const wasCorrect =
      aiCity === chosen.city.toLowerCase() && aiCountry === chosen.country.toLowerCase();

    // Save confirmed detection — fire-and-forget, never blocks navigation
    if (user) {
      void supabase.from('confirmed_detections').insert({
        user_id: user.id,
        media_id: mediaId ?? null,
        image_url: mediaRow?.source_url ?? null,
        claude_place_name: mediaRow?.place_name ?? mediaRow?.detected_place ?? (detectedPlace ?? null),
        claude_city: mediaRow?.city ?? detectedOption.city,
        claude_country: mediaRow?.country ?? detectedOption.country,
        claude_confidence: mediaRow?.confidence ?? null,
        claude_signal_types: (() => {
          const raw = mediaRow?.signal_types;
          if (!raw) return null;
          if (typeof raw === 'string') {
            try { return JSON.parse(raw); } catch { return null; }
          }
          return raw;
        })(),
        confirmed_place_name: chosen.label,
        confirmed_city: chosen.city,
        confirmed_country: chosen.country,
        claude_was_correct: wasCorrect,
      });
    }

    // Brief success feedback before navigating
    await new Promise<void>((resolve) => setTimeout(resolve, 700));

    router.push({
      pathname: '/(tabs)/(trips)/reality-check',
      params: {
        destination_name: chosen.label,
        destination_city: chosen.city,
        destination_country: chosen.country,
        destination_lat: '',
        destination_lng: '',
        location_confidence: String(mediaRow?.confidence ?? ''),
        media_input_id: mediaId ?? '',
      },
    });
  };

  const needsConfirmation = detectionStatus === 'needs_confirmation';

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isDarkMode
          ? ['#0E0B14', '#12101C', '#170F26']
          : ['#EBE3FF', '#E2D8FC', '#F0EAFF']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconBadge}>
              <MapPin size={28} color="#6B4EFF" strokeWidth={2} />
            </View>
            <Text style={[styles.title, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
              {needsConfirmation ? 'Confirm the location' : 'Location detected!'}
            </Text>
            <Text style={[styles.subtitle, { color: isDarkMode ? 'rgba(255,255,255,0.55)' : '#8C829E' }]}>
              {needsConfirmation
                ? 'AI wasn\'t fully certain. Pick the right destination below.'
                : 'AI detected your destination. Confirm or choose a different one.'}
            </Text>
          </View>

          {/* AI reasoning */}
          {reasoning ? (
            <View style={[styles.reasoningCard, { backgroundColor: isDarkMode ? 'rgba(107,78,255,0.12)' : '#F3F0FF', borderColor: isDarkMode ? 'rgba(107,78,255,0.3)' : '#DDD6FE' }]}>
              <Text style={[styles.reasoningText, { color: isDarkMode ? 'rgba(255,255,255,0.7)' : '#5B47B0' }]}>
                💡 {reasoning}
              </Text>
            </View>
          ) : null}

          {/* Location options */}
          <View style={styles.optionsList}>
            {allOptions.map((option, index) => {
              const isSelected = !showCustomInput && selectedIndex === index;
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.optionCard,
                    {
                      backgroundColor: isSelected
                        ? isDarkMode ? 'rgba(107,78,255,0.18)' : '#F3F0FF'
                        : isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.85)',
                      borderColor: isSelected
                        ? '#6B4EFF'
                        : isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(107,78,255,0.12)',
                    },
                  ]}
                  onPress={() => {
                    setSelectedIndex(index);
                    setShowCustomInput(false);
                  }}
                  activeOpacity={0.7}
                  disabled={confirmed}
                >
                  <View style={styles.optionLeft}>
                    <View
                      style={[
                        styles.optionDot,
                        { backgroundColor: isSelected ? '#6B4EFF' : isDarkMode ? 'rgba(255,255,255,0.15)' : '#E5E0FF' },
                      ]}
                    >
                      {isSelected && <Check size={12} color="#fff" strokeWidth={3} />}
                    </View>
                    <View style={styles.optionText}>
                      <Text style={[styles.optionCity, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
                        {option.city}
                      </Text>
                      {option.country ? (
                        <Text style={[styles.optionCountry, { color: isDarkMode ? 'rgba(255,255,255,0.5)' : '#8C829E' }]}>
                          {option.country}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                  {index === 0 && (
                    <View style={styles.aiTag}>
                      <Text style={styles.aiTagText}>AI pick</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Custom location */}
          {!showCustomInput ? (
            <TouchableOpacity
              style={[styles.customButton, { borderColor: isDarkMode ? 'rgba(255,255,255,0.12)' : '#D4D0E8' }]}
              onPress={() => { setShowCustomInput(true); setSelectedIndex(-1); }}
              activeOpacity={0.7}
              disabled={confirmed}
            >
              <Edit3 size={16} color={isDarkMode ? 'rgba(255,255,255,0.5)' : '#8C829E'} />
              <Text style={[styles.customButtonText, { color: isDarkMode ? 'rgba(255,255,255,0.5)' : '#8C829E' }]}>
                Enter a different destination
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.customInputCard, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.9)', borderColor: '#6B4EFF' }]}>
              <Text style={[styles.customInputLabel, { color: isDarkMode ? 'rgba(255,255,255,0.6)' : '#8C829E' }]}>
                Type your destination
              </Text>
              <TextInput
                style={[styles.customTextInput, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}
                placeholder="e.g. Barcelona, Spain"
                placeholderTextColor={isDarkMode ? 'rgba(255,255,255,0.3)' : '#B5ADC4'}
                value={customInput}
                onChangeText={setCustomInput}
                autoFocus
                autoCapitalize="words"
                editable={!confirmed}
              />
            </View>
          )}

          {/* Confirm button */}
          <TouchableOpacity
            style={[
              styles.confirmButton,
              { opacity: confirmed || (showCustomInput && !customInput.trim()) ? 0.7 : 1 },
              confirmed && styles.confirmButtonSaved,
            ]}
            onPress={handleConfirm}
            disabled={confirmed || (showCustomInput && !customInput.trim())}
            activeOpacity={0.85}
          >
            {confirmed ? (
              <>
                <Check size={20} color="#fff" strokeWidth={3} />
                <Text style={styles.confirmButtonText}>Saved! Taking you there…</Text>
              </>
            ) : (
              <>
                <Text style={styles.confirmButtonText}>Set destination & continue</Text>
                <ChevronRight size={20} color="#fff" />
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 48, gap: 20 },
  header: { alignItems: 'center', gap: 12, marginBottom: 4 },
  iconBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F3F0FF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  title: { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.5, textAlign: 'center' },
  subtitle: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  reasoningCard: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
  },
  reasoningText: { fontSize: 13, lineHeight: 20 },
  optionsList: { gap: 10 },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderWidth: 1.5,
  },
  optionLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  optionDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionText: { flex: 1 },
  optionCity: { fontSize: 16, fontWeight: '600' as const, letterSpacing: -0.2 },
  optionCountry: { fontSize: 13, marginTop: 2 },
  aiTag: {
    backgroundColor: 'rgba(107,78,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  aiTagText: { fontSize: 11, fontWeight: '600' as const, color: '#6B4EFF', letterSpacing: 0.3 },
  customButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed' as const,
  },
  customButtonText: { fontSize: 14, fontWeight: '500' as const },
  customInputCard: { borderRadius: 16, padding: 16, borderWidth: 1.5, gap: 8 },
  customInputLabel: { fontSize: 12, fontWeight: '600' as const, textTransform: 'uppercase' as const, letterSpacing: 0.5 },
  customTextInput: { fontSize: 17, fontWeight: '500' as const, paddingVertical: 4 },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#6B4EFF',
    borderRadius: 14,
    paddingVertical: 17,
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
    marginTop: 8,
  },
  confirmButtonSaved: {
    backgroundColor: '#22C55E',
    shadowColor: '#22C55E',
  },
  confirmButtonText: { fontSize: 16, fontWeight: '600' as const, color: '#fff' },
});
