import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';

const AUTH_STORAGE_KEY = 'tripfind_auth';
const ONBOARDING_KEY = 'tripfind_onboarding_complete';

interface AuthState {
  isLoggedIn: boolean;
  hasCompletedOnboarding: boolean;
  isLoading: boolean;
}

export const [AuthProvider, useAuth] = createContextHook(() => {
  const [state, setState] = useState<AuthState>({
    isLoggedIn: false,
    hasCompletedOnboarding: false,
    isLoading: true,
  });

  useEffect(() => {
    loadAuthState();
  }, []);

  const loadAuthState = async () => {
    try {
      const [authData, onboardingData] = await Promise.all([
        AsyncStorage.getItem(AUTH_STORAGE_KEY),
        AsyncStorage.getItem(ONBOARDING_KEY),
      ]);
      
      setState({
        isLoggedIn: authData === 'true',
        hasCompletedOnboarding: onboardingData === 'true',
        isLoading: false,
      });
    } catch (error) {
      console.log('Error loading auth state:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const login = useCallback(async () => {
    try {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, 'true');
      setState(prev => ({ ...prev, isLoggedIn: true }));
      console.log('User logged in');
    } catch (error) {
      console.log('Error saving login state:', error);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      await AsyncStorage.removeItem(ONBOARDING_KEY);
      setState({
        isLoggedIn: false,
        hasCompletedOnboarding: false,
        isLoading: false,
      });
      console.log('User logged out');
    } catch (error) {
      console.log('Error clearing auth state:', error);
    }
  }, []);

  const completeOnboarding = useCallback(async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      setState(prev => ({ ...prev, hasCompletedOnboarding: true }));
      console.log('Onboarding completed');
    } catch (error) {
      console.log('Error saving onboarding state:', error);
    }
  }, []);

  return {
    ...state,
    login,
    logout,
    completeOnboarding,
  };
});
