import { useState, useEffect, useCallback, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { Colors, ThemeColors, getColors } from '@/constants/colors';

const APP_SETTINGS_KEY = 'tripfind_app_settings';
const NOTIFICATION_SETTINGS_KEY = 'tripfind_notification_settings';

export type ThemeMode = 'light' | 'dark' | 'system';
export type TextSize = 'small' | 'medium' | 'large' | 'extra-large';

export interface AppSettings {
  theme: ThemeMode;
  useSystemTheme: boolean;
  automaticSchedule: boolean;
  lightModeStartTime: string;
  darkModeStartTime: string;
  highContrast: boolean;
  trueBlack: boolean;
  textSize: TextSize;
  reducedMotion: boolean;
  boldText: boolean;
  screenReaderOptimized: boolean;
  currency: string;
}

export interface NotificationSettings {
  allNotifications: boolean;
  smartNotifications: boolean;
  pushEnabled: boolean;
  newMatches: boolean;
  messages: boolean;
  commentsLikes: boolean;
  tripReminders: boolean;
  emailEnabled: boolean;
  weeklyDigest: boolean;
  dealAlerts: boolean;
  productUpdates: boolean;
  newFollowers: boolean;
  friendRequests: boolean;
  sharedTrips: boolean;
  quietHoursFrom: string;
  quietHoursTo: string;
  frequency: 'instant' | 'hourly' | 'daily';
}

const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: 'light',
  useSystemTheme: false,
  automaticSchedule: false,
  lightModeStartTime: '6:00 AM',
  darkModeStartTime: '6:00 PM',
  highContrast: false,
  trueBlack: false,
  textSize: 'medium',
  reducedMotion: false,
  boldText: false,
  screenReaderOptimized: false,
  currency: 'EUR',
};

const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  allNotifications: true,
  smartNotifications: true,
  pushEnabled: true,
  newMatches: true,
  messages: true,
  commentsLikes: false,
  tripReminders: true,
  emailEnabled: true,
  weeklyDigest: true,
  dealAlerts: false,
  productUpdates: false,
  newFollowers: true,
  friendRequests: true,
  sharedTrips: true,
  quietHoursFrom: '10:00 PM',
  quietHoursTo: '7:00 AM',
  frequency: 'hourly',
};

interface SettingsState {
  appSettings: AppSettings;
  notificationSettings: NotificationSettings;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

export const [AppSettingsProvider, useAppSettings] = createContextHook(() => {
  const [state, setState] = useState<SettingsState>({
    appSettings: DEFAULT_APP_SETTINGS,
    notificationSettings: DEFAULT_NOTIFICATION_SETTINGS,
    isLoading: true,
    isSaving: false,
    error: null,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      console.log('[AppSettings] Loading settings from storage...');
      const [appData, notifData] = await Promise.all([
        AsyncStorage.getItem(APP_SETTINGS_KEY),
        AsyncStorage.getItem(NOTIFICATION_SETTINGS_KEY),
      ]);

      const appSettings = appData 
        ? { ...DEFAULT_APP_SETTINGS, ...JSON.parse(appData) }
        : DEFAULT_APP_SETTINGS;
      const notificationSettings = notifData 
        ? { ...DEFAULT_NOTIFICATION_SETTINGS, ...JSON.parse(notifData) }
        : DEFAULT_NOTIFICATION_SETTINGS;

      setState({
        appSettings,
        notificationSettings,
        isLoading: false,
        isSaving: false,
        error: null,
      });
      console.log('[AppSettings] Settings loaded successfully');
    } catch (error) {
      console.error('[AppSettings] Error loading settings:', error);
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: 'Failed to load settings' 
      }));
    }
  };

  const updateAppSettings = useCallback(async (updates: Partial<AppSettings>) => {
    setState(prev => ({ ...prev, isSaving: true, error: null }));
    try {
      const newSettings = { ...state.appSettings, ...updates };
      await AsyncStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(newSettings));
      setState(prev => ({
        ...prev,
        appSettings: newSettings,
        isSaving: false,
      }));
      console.log('[AppSettings] App settings updated:', updates);
    } catch (error) {
      console.error('[AppSettings] Error updating app settings:', error);
      setState(prev => ({ 
        ...prev, 
        isSaving: false, 
        error: 'Failed to save settings' 
      }));
    }
  }, [state.appSettings]);

  const updateNotificationSettings = useCallback(async (updates: Partial<NotificationSettings>) => {
    setState(prev => ({ ...prev, isSaving: true, error: null }));
    try {
      const newSettings = { ...state.notificationSettings, ...updates };
      await AsyncStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(newSettings));
      setState(prev => ({
        ...prev,
        notificationSettings: newSettings,
        isSaving: false,
      }));
      console.log('[AppSettings] Notification settings updated:', updates);
    } catch (error) {
      console.error('[AppSettings] Error updating notification settings:', error);
      setState(prev => ({ 
        ...prev, 
        isSaving: false, 
        error: 'Failed to save notification settings' 
      }));
    }
  }, [state.notificationSettings]);

  const resetAppSettings = useCallback(async () => {
    setState(prev => ({ ...prev, isSaving: true }));
    try {
      await AsyncStorage.removeItem(APP_SETTINGS_KEY);
      setState(prev => ({
        ...prev,
        appSettings: DEFAULT_APP_SETTINGS,
        isSaving: false,
      }));
      console.log('[AppSettings] App settings reset to defaults');
    } catch (error) {
      console.error('[AppSettings] Error resetting app settings:', error);
      setState(prev => ({ ...prev, isSaving: false }));
    }
  }, []);

  const resetNotificationSettings = useCallback(async () => {
    setState(prev => ({ ...prev, isSaving: true }));
    try {
      await AsyncStorage.removeItem(NOTIFICATION_SETTINGS_KEY);
      setState(prev => ({
        ...prev,
        notificationSettings: DEFAULT_NOTIFICATION_SETTINGS,
        isSaving: false,
      }));
      console.log('[AppSettings] Notification settings reset to defaults');
    } catch (error) {
      console.error('[AppSettings] Error resetting notification settings:', error);
      setState(prev => ({ ...prev, isSaving: false }));
    }
  }, []);

  const getTextSizeMultiplier = useCallback((): number => {
    switch (state.appSettings.textSize) {
      case 'small': return 0.85;
      case 'medium': return 1;
      case 'large': return 1.15;
      case 'extra-large': return 1.3;
      default: return 1;
    }
  }, [state.appSettings.textSize]);

  const systemColorScheme = useColorScheme();

  const isDarkMode = useMemo((): boolean => {
    if (state.appSettings.useSystemTheme) {
      return systemColorScheme === 'dark';
    }
    return state.appSettings.theme === 'dark';
  }, [state.appSettings.theme, state.appSettings.useSystemTheme, systemColorScheme]);

  const colors = useMemo((): ThemeColors => {
    const dark = state.appSettings.useSystemTheme 
      ? systemColorScheme === 'dark' 
      : state.appSettings.theme === 'dark';
    
    if (dark && state.appSettings.trueBlack) {
      return {
        ...Colors.dark,
        backgroundColor: '#000000',
        backgroundSecondary: '#0A0A0B',
        surface: '#0A0A0B',
        tabBar: '#000000',
      };
    }
    
    return getColors(dark);
  }, [state.appSettings.theme, state.appSettings.useSystemTheme, state.appSettings.trueBlack, systemColorScheme]);

  const toggleTheme = useCallback(async () => {
    const newTheme = state.appSettings.theme === 'light' ? 'dark' : 'light';
    await updateAppSettings({ theme: newTheme, useSystemTheme: false });
  }, [state.appSettings.theme, updateAppSettings]);

  return {
    ...state,
    updateAppSettings,
    updateNotificationSettings,
    resetAppSettings,
    resetNotificationSettings,
    getTextSizeMultiplier,
    isDarkMode,
    colors,
    toggleTheme,
  };
});
