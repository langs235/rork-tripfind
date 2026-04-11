import AsyncStorage from '@react-native-async-storage/async-storage';

const key = (bundleId: string) => `tripfind_note_${bundleId}`;

export async function getTripNote(bundleId: string): Promise<string> {
  try { return (await AsyncStorage.getItem(key(bundleId))) ?? ''; }
  catch { return ''; }
}

export async function saveTripNote(bundleId: string, note: string): Promise<void> {
  try {
    if (note.trim()) await AsyncStorage.setItem(key(bundleId), note.trim());
    else await AsyncStorage.removeItem(key(bundleId));
  } catch {}
}
