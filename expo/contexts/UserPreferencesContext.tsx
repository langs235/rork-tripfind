import { useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { supabase } from '@/lib/supabase';

const PREFERENCES_STORAGE_KEY = 'tripfind_user_preferences';
const USER_ACTIONS_KEY = 'tripfind_user_actions';

export type Mobility = 'walker' | 'standard' | 'limited';

export interface TravelPreferences {
  travelStyles: string[];
  budget: number;
  budgetTier: 'budget' | 'moderate' | 'premium' | 'luxury';
  duration: string;
  tripType: 'solo' | 'couple' | 'friends' | 'family' | null;
  travelBio: string;
  activities: string[];
  accommodations: string[];
  travelStyle: string;
  smartMatching: boolean;
  /** Walking tolerance — default 'standard' */
  mobility: Mobility;
  /** false → reject red-eye / overnight flights */
  overnightOk: boolean;
}

export interface UserAction {
  type: 'swipe_right' | 'swipe_left' | 'save' | 'book' | 'view';
  destinationId: string;
  destinationTags: string[];
  timestamp: number;
}

interface PreferencesState {
  preferences: TravelPreferences;
  userActions: UserAction[];
  isLoading: boolean;
  lastUpdated: number | null;
}

const DEFAULT_PREFERENCES: TravelPreferences = {
  travelStyles: [],
  budget: 1500,
  budgetTier: 'moderate',
  duration: '7',
  tripType: null,
  travelBio: '',
  activities: [],
  accommodations: [],
  travelStyle: '',
  smartMatching: true,
  mobility: 'standard',
  overnightOk: true,
};

export const [UserPreferencesProvider, useUserPreferences] = createContextHook(() => {
  const [state, setState] = useState<PreferencesState>({
    preferences: DEFAULT_PREFERENCES,
    userActions: [],
    isLoading: true,
    lastUpdated: null,
  });

  useEffect(() => {
    loadPreferences();

    // Re-sync from Supabase whenever auth state changes (e.g. login on new device)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        loadPreferences();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadPreferences = async () => {
    try {
      console.log('[UserPreferences] Loading preferences...');

      // Run local and remote fetches in parallel
      const [prefsData, actionsData, { data: { session } }] = await Promise.all([
        AsyncStorage.getItem(PREFERENCES_STORAGE_KEY),
        AsyncStorage.getItem(USER_ACTIONS_KEY),
        supabase.auth.getSession(),
      ]);

      // Supabase user_metadata is the cross-device source of truth
      const remotePrefs = session?.user?.user_metadata?.travel_preferences as TravelPreferences | undefined;
      const localPrefs: TravelPreferences | null = prefsData ? JSON.parse(prefsData) : null;

      let preferences: TravelPreferences;
      if (remotePrefs) {
        // Remote wins — sync back to local storage
        preferences = { ...DEFAULT_PREFERENCES, ...remotePrefs };
        await AsyncStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
        console.log('[UserPreferences] Loaded from Supabase');
      } else if (localPrefs) {
        preferences = localPrefs;
        console.log('[UserPreferences] Loaded from AsyncStorage');
      } else {
        preferences = DEFAULT_PREFERENCES;
        console.log('[UserPreferences] Using defaults');
      }

      const userActions = actionsData ? JSON.parse(actionsData) : [];

      setState({
        preferences,
        userActions,
        isLoading: false,
        lastUpdated: Date.now(),
      });
    } catch (error) {
      console.error('[UserPreferences] Error loading preferences:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const updatePreferences = useCallback(async (updates: Partial<TravelPreferences>) => {
    try {
      const newPreferences = { ...state.preferences, ...updates };
      // Write locally and push to Supabase auth metadata in parallel
      await Promise.all([
        AsyncStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(newPreferences)),
        supabase.auth.updateUser({ data: { travel_preferences: newPreferences } }),
      ]);

      // Mirror orchestration-relevant fields into the user_profiles table so the
      // Edge Function can read them without parsing auth.user_metadata.
      const touchesProfile =
        'mobility' in updates ||
        'overnightOk' in updates ||
        'travelBio' in updates;
      if (touchesProfile) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user?.id) {
          const { error } = await supabase.from('user_profiles').upsert({
            user_id: session.user.id,
            mobility: newPreferences.mobility,
            overnight_ok: newPreferences.overnightOk,
            travel_bio: newPreferences.travelBio || null,
            updated_at: new Date().toISOString(),
          });
          if (error) {
            console.warn('[UserPreferences] user_profiles upsert failed:', error.message);
          }
        }
      }

      setState(prev => ({
        ...prev,
        preferences: newPreferences,
        lastUpdated: Date.now(),
      }));
      console.log('[UserPreferences] Preferences updated and synced:', updates);
    } catch (error) {
      console.error('[UserPreferences] Error updating preferences:', error);
    }
  }, [state.preferences]);

  const recordUserAction = useCallback(async (action: Omit<UserAction, 'timestamp'>) => {
    try {
      const newAction: UserAction = {
        ...action,
        timestamp: Date.now(),
      };
      const updatedActions = [...state.userActions, newAction].slice(-100);
      await AsyncStorage.setItem(USER_ACTIONS_KEY, JSON.stringify(updatedActions));
      setState(prev => ({
        ...prev,
        userActions: updatedActions,
      }));
      console.log('[UserPreferences] User action recorded:', action.type, action.destinationId);
    } catch (error) {
      console.error('[UserPreferences] Error recording action:', error);
    }
  }, [state.userActions]);

  const getLikedTags = useMemo((): string[] => {
    if (!state.userActions || state.userActions.length === 0) {
      return [];
    }
    
    const tagCounts: Record<string, number> = {};
    
    state.userActions
      .filter(a => a.type === 'swipe_right' || a.type === 'save' || a.type === 'book')
      .forEach(action => {
        action.destinationTags.forEach(tag => {
          tagCounts[tag] = (tagCounts[tag] || 0) + (action.type === 'book' ? 3 : action.type === 'save' ? 2 : 1);
        });
      });

    return Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([tag]) => tag);
  }, [state.userActions])

  const getDislikedTags = useMemo((): string[] => {
    if (!state.userActions || state.userActions.length === 0) {
      return [];
    }
    
    const tagCounts: Record<string, number> = {};
    
    state.userActions
      .filter(a => a.type === 'swipe_left')
      .forEach(action => {
        action.destinationTags.forEach(tag => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
      });

    return Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([tag]) => tag);
  }, [state.userActions])

  const clearActions = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(USER_ACTIONS_KEY);
      setState(prev => ({ ...prev, userActions: [] }));
      console.log('[UserPreferences] User actions cleared');
    } catch (error) {
      console.error('[UserPreferences] Error clearing actions:', error);
    }
  }, []);

  const resetPreferences = useCallback(async () => {
    try {
      await Promise.all([
        AsyncStorage.removeItem(PREFERENCES_STORAGE_KEY),
        AsyncStorage.removeItem(USER_ACTIONS_KEY),
        supabase.auth.updateUser({ data: { travel_preferences: null } }),
      ]);
      setState({
        preferences: DEFAULT_PREFERENCES,
        userActions: [],
        isLoading: false,
        lastUpdated: Date.now(),
      });
      console.log('[UserPreferences] Preferences reset to defaults');
    } catch (error) {
      console.error('[UserPreferences] Error resetting preferences:', error);
    }
  }, []);

  return {
    ...state,
    updatePreferences,
    recordUserAction,
    getLikedTags,
    getDislikedTags,
    clearActions,
    resetPreferences,
  };
});
