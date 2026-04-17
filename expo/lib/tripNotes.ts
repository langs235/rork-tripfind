import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

const localKey = (bundleId: string) => `tripfind_note_${bundleId}`;

export async function getTripNote(bundleId: string): Promise<string> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from('trip_bundles')
        .select('user_note')
        .eq('id', bundleId)
        .single();
      return data?.user_note ?? '';
    }
  } catch {}
  try { return (await AsyncStorage.getItem(localKey(bundleId))) ?? ''; }
  catch { return ''; }
}

export async function saveTripNote(bundleId: string, note: string): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from('trip_bundles')
        .update({ user_note: note.trim() || null })
        .eq('id', bundleId);
      return;
    }
  } catch {}
  try {
    if (note.trim()) await AsyncStorage.setItem(localKey(bundleId), note.trim());
    else await AsyncStorage.removeItem(localKey(bundleId));
  } catch {}
}
