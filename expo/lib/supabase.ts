import 'react-native-url-polyfill/auto';
import { AppState, Platform, type AppStateStatus } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = 'https://tbxbmdlndvemiswbhygk.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRieGJtZGxuZHZlbWlzd2JoeWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ4NzMsImV4cCI6MjA4ODM5MDg3M30.lwTd9A5xaMeKi7ASNL3XkcXHudF-BqE2Vfu-BLaejGo';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Only run the token auto-refresh timer while the app is in the foreground.
// If the timer keeps running in the background it fires token-refresh fetches
// with no connectivity, which surface as "AuthRetryableFetchError: Network
// request failed" console errors. Starting/stopping with AppState is the
// pattern Supabase recommends for React Native.
// (Web has no meaningful AppState; the SDK manages refresh on focus there.)
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state: AppStateStatus) => {
    if (state === 'active') {
      void supabase.auth.startAutoRefresh();
    } else {
      void supabase.auth.stopAutoRefresh();
    }
  });
}
