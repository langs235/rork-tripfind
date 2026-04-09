import AsyncStorage from '@react-native-async-storage/async-storage';

const key = (userId: string) => `tripfind_saved_trips_${userId}`;

export async function getSavedTripIds(userId: string): Promise<Set<string>> {
  try {
    const raw = await AsyncStorage.getItem(key(userId));
    if (!raw) return new Set();
    return new Set<string>(JSON.parse(raw));
  } catch {
    return new Set();
  }
}

export async function toggleSavedTrip(userId: string, tripRequestId: string): Promise<boolean> {
  try {
    const ids = await getSavedTripIds(userId);
    if (ids.has(tripRequestId)) {
      ids.delete(tripRequestId);
    } else {
      ids.add(tripRequestId);
    }
    await AsyncStorage.setItem(key(userId), JSON.stringify([...ids]));
    return ids.has(tripRequestId);
  } catch {
    return false;
  }
}

export async function isTripSaved(userId: string, tripRequestId: string): Promise<boolean> {
  const ids = await getSavedTripIds(userId);
  return ids.has(tripRequestId);
}
