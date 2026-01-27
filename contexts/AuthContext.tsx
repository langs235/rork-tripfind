import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { authService } from '@/services/authService';
import type { User, AuthResponse } from '@/types';

const AUTH_STORAGE_KEY = 'tripfind_auth';
const USER_STORAGE_KEY = 'tripfind_user';
const ONBOARDING_KEY = 'tripfind_onboarding_complete';
const TOKEN_STORAGE_KEY = 'tripfind_token';

interface AuthState {
  isLoggedIn: boolean;
  hasCompletedOnboarding: boolean;
  isLoading: boolean;
  user: User | null;
  token: string | null;
}

export const [AuthProvider, useAuth] = createContextHook(() => {
  const [state, setState] = useState<AuthState>({
    isLoggedIn: false,
    hasCompletedOnboarding: false,
    isLoading: true,
    user: null,
    token: null,
  });

  useEffect(() => {
    loadAuthState();
  }, []);

  const loadAuthState = async () => {
    try {
      console.log('[AuthContext] Loading auth state...');
      const [authData, onboardingData, userData, tokenData] = await Promise.all([
        AsyncStorage.getItem(AUTH_STORAGE_KEY),
        AsyncStorage.getItem(ONBOARDING_KEY),
        AsyncStorage.getItem(USER_STORAGE_KEY),
        AsyncStorage.getItem(TOKEN_STORAGE_KEY),
      ]);
      
      const user = userData ? JSON.parse(userData) : null;
      
      setState({
        isLoggedIn: authData === 'true',
        hasCompletedOnboarding: onboardingData === 'true',
        isLoading: false,
        user,
        token: tokenData,
      });
      
      console.log('[AuthContext] Auth state loaded:', { 
        isLoggedIn: authData === 'true', 
        hasUser: !!user,
        hasCompletedOnboarding: onboardingData === 'true'
      });
    } catch (error) {
      console.error('[AuthContext] Error loading auth state:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const loginWithCredentials = useCallback(async (email: string, password: string): Promise<AuthResponse> => {
    console.log('[AuthContext] Login with credentials...');
    
    const response = await authService.login(email, password);
    
    if (response.success && response.user && response.token) {
      try {
        await Promise.all([
          AsyncStorage.setItem(AUTH_STORAGE_KEY, 'true'),
          AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user)),
          AsyncStorage.setItem(TOKEN_STORAGE_KEY, response.token),
        ]);
        
        setState(prev => ({
          ...prev,
          isLoggedIn: true,
          user: response.user!,
          token: response.token!,
        }));
        
        console.log('[AuthContext] Login successful, state updated');
      } catch (error) {
        console.error('[AuthContext] Error saving auth state:', error);
      }
    }
    
    return response;
  }, []);

  const registerWithCredentials = useCallback(async (
    email: string, 
    password: string, 
    fullName?: string
  ): Promise<AuthResponse> => {
    console.log('[AuthContext] Register with credentials...');
    
    const response = await authService.register(email, password, fullName);
    
    if (response.success && response.user && response.token) {
      try {
        await Promise.all([
          AsyncStorage.setItem(AUTH_STORAGE_KEY, 'true'),
          AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user)),
          AsyncStorage.setItem(TOKEN_STORAGE_KEY, response.token),
          AsyncStorage.removeItem(ONBOARDING_KEY),
        ]);
        
        setState(prev => ({
          ...prev,
          isLoggedIn: true,
          hasCompletedOnboarding: false,
          user: response.user!,
          token: response.token!,
        }));
        
        console.log('[AuthContext] Registration successful, state updated');
      } catch (error) {
        console.error('[AuthContext] Error saving auth state:', error);
      }
    }
    
    return response;
  }, []);

  const login = useCallback(async () => {
    try {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, 'true');
      setState(prev => ({ ...prev, isLoggedIn: true }));
      console.log('[AuthContext] User logged in (legacy)');
    } catch (error) {
      console.error('[AuthContext] Error saving login state:', error);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      console.log('[AuthContext] Logging out...');
      await authService.logout();
      
      await Promise.all([
        AsyncStorage.removeItem(AUTH_STORAGE_KEY),
        AsyncStorage.removeItem(USER_STORAGE_KEY),
        AsyncStorage.removeItem(TOKEN_STORAGE_KEY),
        AsyncStorage.removeItem(ONBOARDING_KEY),
      ]);
      
      setState({
        isLoggedIn: false,
        hasCompletedOnboarding: false,
        isLoading: false,
        user: null,
        token: null,
      });
      
      console.log('[AuthContext] User logged out');
    } catch (error) {
      console.error('[AuthContext] Error clearing auth state:', error);
    }
  }, []);

  const completeOnboarding = useCallback(async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      setState(prev => ({ ...prev, hasCompletedOnboarding: true }));
      console.log('[AuthContext] Onboarding completed');
    } catch (error) {
      console.error('[AuthContext] Error saving onboarding state:', error);
    }
  }, []);

  const updateUser = useCallback(async (updates: Partial<User>) => {
    try {
      if (!state.user) return;
      
      const updatedUser = { ...state.user, ...updates };
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
      setState(prev => ({ ...prev, user: updatedUser }));
      console.log('[AuthContext] User updated:', updates);
    } catch (error) {
      console.error('[AuthContext] Error updating user:', error);
    }
  }, [state.user]);

  const resetPasswordRequest = useCallback(async (email: string) => {
    return authService.resetPassword(email);
  }, []);

  const verifyResetCode = useCallback(async (email: string, code: string) => {
    return authService.verifyResetCode(email, code);
  }, []);

  const setNewPassword = useCallback(async (email: string, code: string, newPassword: string) => {
    const response = await authService.setNewPassword(email, code, newPassword);
    
    if (response.success && response.user && response.token) {
      try {
        await Promise.all([
          AsyncStorage.setItem(AUTH_STORAGE_KEY, 'true'),
          AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user)),
          AsyncStorage.setItem(TOKEN_STORAGE_KEY, response.token),
        ]);
        
        setState(prev => ({
          ...prev,
          isLoggedIn: true,
          user: response.user!,
          token: response.token!,
        }));
      } catch (error) {
        console.error('[AuthContext] Error saving auth state after password reset:', error);
      }
    }
    
    return response;
  }, []);

  return {
    ...state,
    login,
    loginWithCredentials,
    registerWithCredentials,
    logout,
    completeOnboarding,
    updateUser,
    resetPasswordRequest,
    verifyResetCode,
    setNewPassword,
  };
});
