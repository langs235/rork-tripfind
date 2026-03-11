import { useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';

const PREFERENCES_STORAGE_KEY = 'tripfind_user_preferences';
const USER_ACTIONS_KEY = 'tripfind_user_actions';

export interface TravelPreferences {
  travelStyles: string[];
  budget: number;
  budgetTier: 'budget' | 'moderate' | 'premium' | 'luxury';
  duration: string;
  tripType: 'solo' | 'couple' | 'friends' | 'family' | null;
  travelBio: string;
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
  }, []);

  const loadPreferences = async () => {
    try {
      console.log('[UserPreferences] Loading preferences from storage...');
      const [prefsData, actionsData] = await Promise.all([
        AsyncStorage.getItem(PREFERENCES_STORAGE_KEY),
        AsyncStorage.getItem(USER_ACTIONS_KEY),
      ]);

      const preferences = prefsData ? JSON.parse(prefsData) : DEFAULT_PREFERENCES;
      const userActions = actionsData ? JSON.parse(actionsData) : [];

      setState({
        preferences,
        userActions,
        isLoading: false,
        lastUpdated: Date.now(),
      });
      console.log('[UserPreferences] Preferences loaded:', preferences);
    } catch (error) {
      console.error('[UserPreferences] Error loading preferences:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const updatePreferences = useCallback(async (updates: Partial<TravelPreferences>) => {
    try {
      const newPreferences = { ...state.preferences, ...updates };
      await AsyncStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(newPreferences));
      setState(prev => ({
        ...prev,
        preferences: newPreferences,
        lastUpdated: Date.now(),
      }));
      console.log('[UserPreferences] Preferences updated:', updates);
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
