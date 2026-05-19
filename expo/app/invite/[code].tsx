import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export default function InviteScreen() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code: string }>();
  const { user, isLoggedIn, isLoading } = useAuth();
  const [status, setStatus] = useState<'loading' | 'done' | 'error'>('loading');

  useEffect(() => {
    if (isLoading) return;

    if (!isLoggedIn) {
      // Store the invite code and redirect to login
      router.replace({ pathname: '/(auth)/login', params: { inviteCode: code } });
      return;
    }

    if (!user?.id || !code) {
      router.replace('/(tabs)/hub');
      return;
    }

    const handleInvite = async () => {
      try {
        // Award referral credit to the referrer
        await supabase.rpc('complete_referral', {
          p_invite_code: code,
          p_referred_id: user.id,
        });
        setStatus('done');
      } catch (err) {
        console.warn('[Invite] complete_referral error:', err);
        setStatus('done'); // Navigate anyway
      } finally {
        setTimeout(() => router.replace('/(tabs)/hub'), 1500);
      }
    };

    void handleInvite();
  }, [isLoading, isLoggedIn, user?.id, code]);

  return (
    <View style={styles.root}>
      {status === 'loading' ? (
        <>
          <ActivityIndicator size="large" color="#6C63FF" />
          <Text style={styles.text}>Joining via referral…</Text>
        </>
      ) : (
        <>
          <Text style={styles.successIcon}>🎉</Text>
          <Text style={styles.successTitle}>You've joined via referral!</Text>
          <Text style={styles.successSub}>Your friend earned a free Reality Check.</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1, backgroundColor: '#07070D',
    alignItems: 'center', justifyContent: 'center',
    gap: 16, padding: 40,
  },
  text: { fontSize: 16, color: 'rgba(255,255,255,0.6)', textAlign: 'center' },
  successIcon: { fontSize: 52 },
  successTitle: { fontSize: 22, fontWeight: '700', color: '#fff', textAlign: 'center' },
  successSub: { fontSize: 15, color: 'rgba(255,255,255,0.5)', textAlign: 'center' },
});
