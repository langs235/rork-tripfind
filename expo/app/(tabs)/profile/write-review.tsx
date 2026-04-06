import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Star } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export default function WriteReviewScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { tripRequestId, bundleId, destinationName, destinationCountry } =
    useLocalSearchParams<{
      tripRequestId: string;
      bundleId: string;
      destinationName: string;
      destinationCountry: string;
    }>();

  const [rating, setRating] = useState(0);
  const [headline, setHeadline] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = useCallback(async () => {
    if (!user) {
      Alert.alert('Not signed in', 'Please sign in to leave a review.');
      return;
    }
    if (rating === 0) {
      Alert.alert('Rating required', 'Please select a star rating.');
      return;
    }
    if (!tripRequestId || !destinationName) {
      Alert.alert('Error', 'Missing trip information.');
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from('trip_reviews').insert({
      user_id: user.id,
      trip_request_id: tripRequestId,
      bundle_id: bundleId ?? null,
      destination_name: destinationName,
      destination_country: destinationCountry ?? '',
      rating,
      headline: headline.trim() || null,
      content: content.trim() || null,
    });

    setSubmitting(false);
    if (error) {
      Alert.alert('Error', 'Could not save review. Please try again.');
      return;
    }
    Alert.alert('Review saved!', 'Your review has been posted.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  }, [user, rating, headline, content, tripRequestId, bundleId, destinationName, destinationCountry, router]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={20} color="#1A1A1A" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Write a Review</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Destination */}
          <Text style={styles.destName}>{destinationName}</Text>
          {destinationCountry ? (
            <Text style={styles.destCountry}>{destinationCountry}</Text>
          ) : null}

          {/* Star rating */}
          <Text style={styles.sectionLabel}>Your Rating</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => setRating(star)} activeOpacity={0.7}>
                <Star
                  size={36}
                  color="#F59E0B"
                  fill={star <= rating ? '#F59E0B' : 'transparent'}
                  strokeWidth={1.5}
                />
              </TouchableOpacity>
            ))}
          </View>
          {rating > 0 ? (
            <Text style={styles.ratingLabel}>
              {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][rating]}
            </Text>
          ) : null}

          {/* Headline */}
          <Text style={styles.sectionLabel}>Headline (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Summarise your experience..."
            placeholderTextColor="#BBBBBB"
            value={headline}
            onChangeText={setHeadline}
            maxLength={80}
          />

          {/* Content */}
          <Text style={styles.sectionLabel}>Your Review (optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Share details about your trip — what worked, what didn't, tips for others..."
            placeholderTextColor="#BBBBBB"
            value={content}
            onChangeText={setContent}
            multiline
            maxLength={1000}
          />

          <TouchableOpacity
            style={[styles.submitBtn, rating === 0 && styles.submitBtnDisabled]}
            onPress={() => void handleSubmit()}
            disabled={submitting || rating === 0}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitBtnText}>Post Review</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
    backgroundColor: '#fff',
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '600' as const, color: '#1A1A1A' },
  scroll: { padding: 20, gap: 8 },
  destName: { fontSize: 22, fontWeight: '700' as const, color: '#1A1A1A', marginBottom: 2 },
  destCountry: { fontSize: 14, color: '#888', marginBottom: 16 },
  sectionLabel: { fontSize: 13, fontWeight: '600' as const, color: '#555', marginTop: 16, marginBottom: 8, textTransform: 'uppercase' as const, letterSpacing: 0.5 },
  starsRow: { flexDirection: 'row', gap: 10 },
  ratingLabel: { fontSize: 14, color: '#F59E0B', fontWeight: '600' as const, marginTop: 6 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1A1A1A',
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top' as const,
  },
  submitBtn: {
    marginTop: 24,
    backgroundColor: '#6B4EFF',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitBtnDisabled: { opacity: 0.45 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' as const },
});
