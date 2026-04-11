import AsyncStorage from '@react-native-async-storage/async-storage';

export type AchievementCategory = 'planning' | 'travel' | 'exploration' | 'social';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  category: AchievementCategory;
  unlocked: boolean;
  unlockedAt?: string;
}

const DEFS: Omit<Achievement, 'unlocked' | 'unlockedAt'>[] = [
  { id: 'first_trip',          title: 'First Steps',       description: 'Plan your first trip',            emoji: '🗺️', category: 'planning' },
  { id: 'three_trips',         title: 'Trip Enthusiast',   description: 'Plan 3 trips',                    emoji: '✈️', category: 'planning' },
  { id: 'ten_trips',           title: 'Frequent Planner',  description: 'Plan 10 trips',                   emoji: '🛫', category: 'planning' },
  { id: 'compare_bundles',     title: 'Smart Shopper',     description: 'Compare trip bundles',            emoji: '🔍', category: 'planning' },
  { id: 'first_save',          title: 'Dream Builder',     description: 'Save a destination to wishlist',  emoji: '💾', category: 'planning' },
  { id: 'five_saves',          title: 'Bucket Lister',     description: 'Save 5 destinations',             emoji: '📋', category: 'planning' },
  { id: 'first_taken',         title: 'World Explorer',    description: 'Mark your first trip as taken',   emoji: '🌍', category: 'travel' },
  { id: 'five_taken',          title: 'Globetrotter',      description: 'Take 5 trips',                    emoji: '🌐', category: 'travel' },
  { id: 'packing_list',        title: 'Prepared',          description: 'Complete a packing list',         emoji: '🎒', category: 'travel' },
  { id: 'three_countries',     title: 'Passport Stamper',  description: 'Visit 3 different countries',     emoji: '🛂', category: 'exploration' },
  { id: 'five_countries',      title: 'World Citizen',     description: 'Visit 5 different countries',     emoji: '🌎', category: 'exploration' },
  { id: 'ten_countries',       title: 'World Traveller',   description: 'Visit 10 different countries',    emoji: '🗺️', category: 'exploration' },
  { id: 'first_review',        title: 'Critic',            description: 'Write your first review',         emoji: '⭐', category: 'social' },
  { id: 'five_reviews',        title: 'Reviewer',          description: 'Write 5 reviews',                 emoji: '📝', category: 'social' },
];

const KEY = 'tripfind_achievements_v1';

async function getUnlocked(): Promise<Record<string, string>> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

export async function getAchievements(): Promise<Achievement[]> {
  const unlocked = await getUnlocked();
  return DEFS.map(def => ({
    ...def,
    unlocked: !!unlocked[def.id],
    unlockedAt: unlocked[def.id],
  }));
}

/** Returns true if this is a newly unlocked achievement */
export async function unlockAchievement(id: string): Promise<boolean> {
  try {
    const unlocked = await getUnlocked();
    if (unlocked[id]) return false;
    unlocked[id] = new Date().toISOString();
    await AsyncStorage.setItem(KEY, JSON.stringify(unlocked));
    return true;
  } catch { return false; }
}

export interface AchievementContext {
  tripsPlanned?: number;
  tripsTaken?: number;
  countriesVisited?: number;
  savedDestinations?: number;
  reviewsWritten?: number;
  /** One-off action keys: 'compare_bundles' | 'packing_list_complete' */
  action?: string;
}

/** Returns any newly unlocked achievements */
export async function checkAndUnlock(ctx: AchievementContext): Promise<Achievement[]> {
  const newly: Achievement[] = [];

  const tryUnlock = async (id: string, condition: boolean) => {
    if (!condition) return;
    const isNew = await unlockAchievement(id);
    if (isNew) {
      const def = DEFS.find(d => d.id === id);
      if (def) newly.push({ ...def, unlocked: true, unlockedAt: new Date().toISOString() });
    }
  };

  const { tripsPlanned = 0, tripsTaken = 0, countriesVisited = 0, savedDestinations = 0, reviewsWritten = 0, action } = ctx;

  await tryUnlock('first_trip',      tripsPlanned >= 1);
  await tryUnlock('three_trips',     tripsPlanned >= 3);
  await tryUnlock('ten_trips',       tripsPlanned >= 10);
  await tryUnlock('first_taken',     tripsTaken >= 1);
  await tryUnlock('five_taken',      tripsTaken >= 5);
  await tryUnlock('three_countries', countriesVisited >= 3);
  await tryUnlock('five_countries',  countriesVisited >= 5);
  await tryUnlock('ten_countries',   countriesVisited >= 10);
  await tryUnlock('first_save',      savedDestinations >= 1);
  await tryUnlock('five_saves',      savedDestinations >= 5);
  await tryUnlock('first_review',    reviewsWritten >= 1);
  await tryUnlock('five_reviews',    reviewsWritten >= 5);
  if (action === 'compare_bundles')       await tryUnlock('compare_bundles', true);
  if (action === 'packing_list_complete') await tryUnlock('packing_list', true);

  return newly;
}
