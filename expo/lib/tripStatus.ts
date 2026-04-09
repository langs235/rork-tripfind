/**
 * Syncs user-facing trip statuses and "taken" flags to Supabase user_metadata.
 * Stored as:
 *   user_metadata.taken_trip_ids  — string[]
 *   user_metadata.trip_statuses   — Record<tripId, string>
 *
 * AsyncStorage keys are kept as local cache / offline fallback.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';

export const TAKEN_TRIPS_KEY = 'tripfind_taken_trips';
export const TRIP_STATUSES_KEY = 'tripfind_trip_statuses';

// ---------- Taken trips ----------

export async function getTakenTripIds(): Promise<Set<string>> {
  try {
    const [stored, { data: { session } }] = await Promise.all([
      AsyncStorage.getItem(TAKEN_TRIPS_KEY),
      supabase.auth.getSession(),
    ]);
    const remote = session?.user?.user_metadata?.taken_trip_ids as string[] | undefined;
    const local: string[] = stored ? JSON.parse(stored) : [];
    const ids = remote ?? local;
    return new Set(ids);
  } catch {
    return new Set();
  }
}

export async function markTripTaken(tripId: string): Promise<Set<string>> {
  try {
    const ids = await getTakenTripIds();
    ids.add(tripId);
    const arr = [...ids];
    await Promise.all([
      AsyncStorage.setItem(TAKEN_TRIPS_KEY, JSON.stringify(arr)),
      supabase.auth.updateUser({ data: { taken_trip_ids: arr } }),
    ]);
    return ids;
  } catch {
    return new Set([tripId]);
  }
}

// ---------- Trip statuses ----------

export async function getTripStatuses(): Promise<Record<string, string>> {
  try {
    const [stored, { data: { session } }] = await Promise.all([
      AsyncStorage.getItem(TRIP_STATUSES_KEY),
      supabase.auth.getSession(),
    ]);
    const remote = session?.user?.user_metadata?.trip_statuses as Record<string, string> | undefined;
    const local: Record<string, string> = stored ? JSON.parse(stored) : {};
    return remote ?? local;
  } catch {
    return {};
  }
}

export async function setTripStatus(tripId: string, status: string): Promise<void> {
  try {
    const statuses = await getTripStatuses();
    statuses[tripId] = status;
    await Promise.all([
      AsyncStorage.setItem(TRIP_STATUSES_KEY, JSON.stringify(statuses)),
      supabase.auth.updateUser({ data: { trip_statuses: statuses } }),
    ]);
  } catch {
    // best-effort
  }
}
