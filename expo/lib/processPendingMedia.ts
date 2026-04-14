import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import { Router } from 'expo-router';
import { User } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { getRecentConfirmedExamples } from './imagelearning';
import type { PendingMedia } from '@/contexts/PendingMediaContext';

/**
 * Upload and process pending media after the user successfully authenticates.
 * Called from auth-wall (returning users) and onboarding/complete (new users).
 *
 * - vibe:   navigate directly to trip-filters with description
 * - image:  compress → upload → insert media_inputs → navigate to detecting
 * - tiktok: insert media_inputs → navigate to detecting
 *
 * Never throws — any upload error is surfaced via Alert so the caller stays clean.
 */
export async function processPendingMedia(
  media: PendingMedia,
  user: User,
  router: Router
): Promise<void> {
  if (media.type === 'vibe') {
    router.replace({
      pathname: '/(tabs)/(trips)/trip-filters',
      params: {
        destinationName: media.description ?? '',
        destinationCountry: '',
        source: 'vibe',
      },
    });
    return;
  }

  try {
    let sourceUrl: string;

    if (media.type === 'image' && media.localUri) {
      // Convert to JPEG (handles HEIC and other formats from iOS/Android)
      const manipulated = await ImageManipulator.manipulateAsync(
        media.localUri,
        [],
        { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG }
      );

      // Read as base64 to avoid React Native blob corruption on mobile
      const base64 = await FileSystem.readAsStringAsync(manipulated.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const binaryString = atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const fileName = `${user.id}/${Date.now()}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(fileName, bytes, { contentType: 'image/jpeg' });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from('media').getPublicUrl(fileName);
      sourceUrl = urlData.publicUrl;
    } else if (media.type === 'tiktok' && media.sourceUrl) {
      sourceUrl = media.sourceUrl;
    } else {
      return;
    }

    // Fetch reference examples for Claude context (best-effort)
    const referenceExamples = await getRecentConfirmedExamples(5);

    const { data: mediaRow, error: insertError } = await supabase
      .from('media_inputs')
      .insert({
        user_id: user.id,
        type: media.type,
        source_url: sourceUrl,
        storage_path: media.type === 'image' ? `${user.id}/${Date.now()}.jpg` : null,
        processing_status: 'pending',
        reference_examples: referenceExamples.length > 0 ? referenceExamples : null,
      })
      .select()
      .single();

    if (insertError) throw insertError;

    router.replace({
      pathname: '/(tabs)/(trips)/detecting',
      params: { mediaId: mediaRow.id },
    });
  } catch (err: unknown) {
    console.error('[processPendingMedia] Error:', err);
    const { Alert } = await import('react-native');
    Alert.alert('Upload failed', 'Could not process your media. Please try again.');
  }
}
