import AsyncStorage from '@react-native-async-storage/async-storage';

const key = (userId: string) => `tripfind_saved_destinations_${userId}`;

export interface SavedDestination {
  id: string;
  name: string;
  country: string;
  image: string;
  tags: string[];
  rating: number;
  priceRange: string;
  savedAt: number;
}

export async function getSavedDestinations(userId: string): Promise<SavedDestination[]> {
  try {
    const raw = await AsyncStorage.getItem(key(userId));
    if (!raw) return [];
    return JSON.parse(raw) as SavedDestination[];
  } catch {
    return [];
  }
}

export async function saveDestination(userId: string, dest: Omit<SavedDestination, 'savedAt'>): Promise<void> {
  try {
    const existing = await getSavedDestinations(userId);
    if (existing.some(d => d.id === dest.id)) return;
    const updated = [{ ...dest, savedAt: Date.now() }, ...existing];
    await AsyncStorage.setItem(key(userId), JSON.stringify(updated));
  } catch {}
}

export async function unsaveDestination(userId: string, destId: string): Promise<void> {
  try {
    const existing = await getSavedDestinations(userId);
    const updated = existing.filter(d => d.id !== destId);
    await AsyncStorage.setItem(key(userId), JSON.stringify(updated));
  } catch {}
}

export async function isDestinationSaved(userId: string, destId: string): Promise<boolean> {
  const existing = await getSavedDestinations(userId);
  return existing.some(d => d.id === destId);
}

export async function toggleSavedDestination(userId: string, dest: Omit<SavedDestination, 'savedAt'>): Promise<boolean> {
  const saved = await isDestinationSaved(userId, dest.id);
  if (saved) {
    await unsaveDestination(userId, dest.id);
    return false;
  } else {
    await saveDestination(userId, dest);
    return true;
  }
}
