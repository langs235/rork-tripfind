import { useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

function getPlatform(): string {
  if (Platform.OS === 'ios') return 'ios';
  if (Platform.OS === 'android') return 'android';
  return 'web';
}
import createContextHook from '@nkzw/create-context-hook';
import { supabase } from '@/lib/supabase';
import { registerForPushNotifications } from '@/lib/notifications';
import type { User, AuthResponse } from '@/types';

const ONBOARDING_KEY = 'tripfind_onboarding_complete';
const HAS_EVER_LOGGED_IN_KEY = 'has_ever_logged_in';

function mapSupabaseUser(supaUser: { id: string; email?: string; created_at?: string; user_metadata?: Record<string, string> }): User {
  return {
    id: supaUser.id,
    email: supaUser.email ?? '',
    fullName: supaUser.user_metadata?.full_name ?? supaUser.user_metadata?.name ?? '',
    avatarUrl: supaUser.user_metadata?.avatar_url ?? '',
    bio: supaUser.user_metadata?.bio ?? '',
    location: supaUser.user_metadata?.location ?? '',
    createdAt: supaUser.created_at ?? '',
  };
}

export const [AuthProvider, useAuth] = createContextHook(() => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [hasEverLoggedIn, setHasEverLoggedIn] = useState(false);

  useEffect(() => {
    // Load initial session
    supabase.auth.getSession().then(async ({ data: { session }, error }) => {
      if (error?.message?.toLowerCase().includes('refresh token')) {
        // Stale/invalid token — clear everything and go to login
        await supabase.auth.signOut();
        await AsyncStorage.removeItem(ONBOARDING_KEY);
        setIsLoading(false);
        return;
      }
      if (session?.user) {
        setIsLoggedIn(true);
        setUser(mapSupabaseUser(session.user));
        setToken(session.access_token);
        // A real restored session means the user has logged in before — record it
        // so hasEverLoggedIn survives restarts. Sessions created via email-link
        // confirmation never pass through the credential login/register writers, so
        // this is the only place the flag gets set for that flow on cold start.
        await AsyncStorage.setItem(HAS_EVER_LOGGED_IN_KEY, 'true');
        setHasEverLoggedIn(true);
        // Sync onboarding from Supabase user_metadata (cross-device)
        if (session.user.user_metadata?.onboarding_completed === true) {
          await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
          setHasCompletedOnboarding(true);
          setIsLoading(false);
          return;
        }
      }
      const onboarding = await AsyncStorage.getItem(ONBOARDING_KEY);
      setHasCompletedOnboarding(onboarding === 'true');
      const everLoggedIn = await AsyncStorage.getItem(HAS_EVER_LOGGED_IN_KEY);
      setHasEverLoggedIn(everLoggedIn === 'true');
      setIsLoading(false);
    }).catch(async () => {
      // Offline / network failure while loading the initial session. Don't hang
      // on the splash — fall back to any locally cached onboarding state and let
      // the app render. onAuthStateChange will pick the session up once the
      // network returns.
      try {
        const onboarding = await AsyncStorage.getItem(ONBOARDING_KEY);
        setHasCompletedOnboarding(onboarding === 'true');
        const everLoggedIn = await AsyncStorage.getItem(HAS_EVER_LOGGED_IN_KEY);
        setHasEverLoggedIn(everLoggedIn === 'true');
      } catch {
        // AsyncStorage unavailable — nothing more we can do; still stop loading.
      }
      setIsLoading(false);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      try {
        if (event === 'SIGNED_IN' && session?.user) {
          // Register for push notifications — store in user_metadata AND push_tokens
          // table. Every network call here is best-effort: swallow failures so an
          // offline sign-in can't surface an unhandled "Network request failed".
          registerForPushNotifications().then((pushToken) => {
            if (pushToken) {
              supabase.auth.updateUser({ data: { push_token: pushToken } }).catch(() => {});
              supabase.from('push_tokens').upsert(
                { user_id: session.user.id, token: pushToken, platform: getPlatform() },
                { onConflict: 'user_id,token' },
              ).then(undefined, () => {});
            }
          }).catch(() => {});
        }
        if (event === 'TOKEN_REFRESHED' && !session) {
          // Refresh failed — clear session
          await supabase.auth.signOut();
          await AsyncStorage.removeItem(ONBOARDING_KEY);
          setIsLoggedIn(false);
          setUser(null);
          setToken(null);
          setHasCompletedOnboarding(false);
          return;
        }
        if (session?.user) {
          setIsLoggedIn(true);
          setUser(mapSupabaseUser(session.user));
          setToken(session.access_token);
          // A real session here (including one created via email-link/deep-link
          // confirmation) means the user has logged in — record it so
          // hasEverLoggedIn is correct after restart and after a later logout.
          // The null-session confirmation-required signup path does NOT reach here.
          await AsyncStorage.setItem(HAS_EVER_LOGGED_IN_KEY, 'true');
          setHasEverLoggedIn(true);
          // Sync onboarding state from Supabase user_metadata
          if (session.user.user_metadata?.onboarding_completed === true) {
            await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
            setHasCompletedOnboarding(true);
          }
        } else {
          // Batch ALL auth-state resets together so the redirect effect fires once
          setIsLoggedIn(false);
          setUser(null);
          setToken(null);
          setHasCompletedOnboarding(false);
        }
      } catch {
        // Auth-state handling hit a network/storage failure (e.g. signOut while
        // offline). Don't let it bubble up as an unhandled rejection.
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loginWithCredentials = useCallback(async (email: string, password: string): Promise<AuthResponse> => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, error: error.message };
    if (!data.user) return { success: false, error: 'Login failed. Please try again.' };
    await AsyncStorage.setItem(HAS_EVER_LOGGED_IN_KEY, 'true');
    setHasEverLoggedIn(true);
    return { success: true, user: mapSupabaseUser(data.user), token: data.session?.access_token };
  }, []);

  const registerWithCredentials = useCallback(async (
    email: string,
    password: string,
    fullName?: string,
  ): Promise<AuthResponse> => {
    const normalizedEmail = email.trim();
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: { data: { full_name: fullName ?? '' } },
    });
    if (error) return { success: false, error: error.message };
    if (!data.user) return { success: false, error: 'Registration failed. Please try again.' };

    // A real new account: clear any stale onboarding flag.
    await AsyncStorage.removeItem(ONBOARDING_KEY);
    setHasCompletedOnboarding(false);

    // With Supabase email confirmation enabled, signUp returns a user but NO
    // session until the emailed link is confirmed. Only treat this as an active
    // login when a session actually exists. Do not set logged-in state manually —
    // onAuthStateChange remains the source of truth once a session appears.
    const hasSession = !!data.session;
    if (hasSession) {
      await AsyncStorage.setItem(HAS_EVER_LOGGED_IN_KEY, 'true');
      setHasEverLoggedIn(true);
    }

    return {
      success: true,
      user: mapSupabaseUser(data.user),
      token: data.session?.access_token,
      requiresEmailConfirmation: !hasSession,
    };
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    await AsyncStorage.removeItem(ONBOARDING_KEY);
  }, []);

  const completeOnboarding = useCallback(async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    setHasCompletedOnboarding(true);
    // Persist to Supabase so onboarding isn't shown again on new devices
    await supabase.auth.updateUser({ data: { onboarding_completed: true } });
  }, []);

  const updateUser = useCallback(async (updates: Partial<User>) => {
    const metaUpdates: Record<string, string | undefined> = {};
    if (updates.fullName !== undefined) metaUpdates.full_name = updates.fullName;
    if (updates.avatarUrl !== undefined) metaUpdates.avatar_url = updates.avatarUrl;
    if (updates.bio !== undefined) metaUpdates.bio = updates.bio;
    if (updates.location !== undefined) metaUpdates.location = updates.location;

    const { data, error } = await supabase.auth.updateUser({ data: metaUpdates });
    if (!error && data.user) {
      setUser(mapSupabaseUser(data.user));
    }
  }, []);

  const resetPasswordRequest = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return { success: !error, error: error?.message };
  }, []);

  // OTP code verification is not used with Supabase email-link reset, kept for interface compat
  const verifyResetCode = useCallback(async (_email: string, _code: string) => {
    return { success: true };
  }, []);

  const setNewPassword = useCallback(async (_email: string, _code: string, newPassword: string) => {
    const { data, error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { success: false, error: error.message };
    return { success: true, user: data.user ? mapSupabaseUser(data.user) : undefined };
  }, []);

  // Legacy no-op kept for interface compat
  const login = useCallback(async () => {
    setIsLoggedIn(true);
  }, []);

  return {
    isLoggedIn,
    isLoading,
    user,
    token,
    hasCompletedOnboarding,
    hasEverLoggedIn,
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
