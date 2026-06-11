import { Tabs, useRouter } from "expo-router";
import React, { useState, useEffect, useRef } from "react";
import { Platform, View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import AuthInterceptSheet from "@/components/AuthInterceptSheet";

const ACTIVE = '#6C63FF';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

function TabIcon({
  name,
  nameActive,
  color,
  focused,
  isLocked,
  badge,
}: {
  name: IoniconsName;
  nameActive: IoniconsName;
  color: string;
  focused: boolean;
  isLocked?: boolean;
  badge?: boolean;
}) {
  return (
    <View style={styles.iconCol}>
      <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
        <Ionicons name={focused ? nameActive : name} size={20} color={color} />
        {isLocked && (
          <View style={styles.lockBadge}>
            <Ionicons name="lock-closed" size={7} color="rgba(255,255,255,0.4)" />
          </View>
        )}
        {badge && !isLocked && (
          <View style={styles.unreadDot} />
        )}
      </View>
      <View style={[styles.dot, { backgroundColor: focused ? ACTIVE : 'transparent' }]} />
    </View>
  );
}

function useHubUnread(userId: string | undefined): boolean {
  const [hasUnread, setHasUnread] = useState(false);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    if (!userId) { setHasUnread(false); return; }

    const checkUnread = async () => {
      const { data: members } = await supabase
        .from('conversation_members')
        .select('conversation_id, last_read_at')
        .eq('user_id', userId);
      if (!members || members.length === 0) { setHasUnread(false); return; }

      const convIds = members.map((m) => (m as { conversation_id: string }).conversation_id);
      const memberMap: Record<string, string> = {};
      for (const m of members as { conversation_id: string; last_read_at: string }[]) {
        memberMap[m.conversation_id] = m.last_read_at;
      }

      const { data: msgs } = await supabase
        .from('messages')
        .select('conversation_id, created_at')
        .in('conversation_id', convIds)
        .neq('sender_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);

      const found = (msgs ?? []).some((m) => {
        const lastRead = memberMap[(m as { conversation_id: string }).conversation_id];
        return lastRead && new Date((m as { created_at: string }).created_at) > new Date(lastRead);
      });
      setHasUnread(found);
    };

    void checkUnread();

    const ch = supabase
      .channel(`hub-unread-${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => {
        void checkUnread();
      })
      .subscribe();

    channelRef.current = ch;
    return () => { void supabase.removeChannel(ch); };
  }, [userId]);

  return hasUnread;
}

export default function TabLayout() {
  const { theme, isDark } = useTheme();
  const { isLoggedIn, user } = useAuth();
  const router = useRouter();
  const [showIntercept, setShowIntercept] = useState(false);
  const hubUnread = useHubUnread(isLoggedIn ? user?.id : undefined);

  return (
    <>
      <Tabs
        initialRouteName="find"
        screenOptions={{
          tabBarActiveTintColor: ACTIVE,
          tabBarInactiveTintColor: theme.tabIconInactive,
          headerShown: false,
          tabBarBackground: () =>
            Platform.OS === 'ios' ? (
              <BlurView intensity={80} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            ) : (
              <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.background }]} />
            ),
          tabBarStyle: {
            backgroundColor: theme.tabBarBg,
            borderTopWidth: 1,
            borderTopColor: theme.tabBarBorder,
            height: 84,
            paddingTop: 10,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '600' as const,
            letterSpacing: 0.3,
            color: theme.tabLabelInactive,
          },
          ...(Platform.OS !== 'web' && {
            swipeEnabled: false,
            animationEnabled: true,
          }),
        }}
      >
        <Tabs.Screen
          name="find"
          options={{
            title: "Find",
            tabBarIcon: ({ color, focused }) => (
              <TabIcon name="flash-outline" nameActive="flash" color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="trips"
          options={{
            title: "Trips",
            tabBarIcon: ({ color, focused }) => (
              <TabIcon
                name="map-outline"
                nameActive="map"
                color={color}
                focused={focused}
                isLocked={!isLoggedIn}
              />
            ),
          }}
          listeners={{
            tabPress: (e) => {
              if (!isLoggedIn) {
                e.preventDefault();
                setShowIntercept(true);
              }
            },
          }}
        />
        <Tabs.Screen
          name="hub"
          options={{
            title: "Hub",
            tabBarIcon: ({ color, focused }) => (
              <TabIcon
                name="people-outline"
                nameActive="people"
                color={color}
                focused={focused}
                isLocked={!isLoggedIn}
                badge={hubUnread}
              />
            ),
          }}
          listeners={{
            tabPress: (e) => {
              if (!isLoggedIn) {
                e.preventDefault();
                setShowIntercept(true);
              }
            },
          }}
        />
        <Tabs.Screen name="index"    options={{ href: null }} />
        <Tabs.Screen name="discover" options={{ href: null }} />
        <Tabs.Screen name="create"   options={{ href: null }} />
        <Tabs.Screen name="saved"    options={{ href: null }} />
        <Tabs.Screen name="profile"  options={{ href: null }} />
        <Tabs.Screen name="(trips)"  options={{ href: null }} />
        <Tabs.Screen name="reels"    options={{ href: null }} />
        <Tabs.Screen name="map"      options={{ href: null }} />
        <Tabs.Screen name="social"   options={{ href: null }} />
      </Tabs>

      <AuthInterceptSheet
        visible={showIntercept}
        onClose={() => setShowIntercept(false)}
        onSignUp={() => {
          setShowIntercept(false);
          router.push('/(auth)/register');
        }}
        onSignIn={() => {
          setShowIntercept(false);
          router.push('/(auth)/login');
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  iconCol: { alignItems: 'center', gap: 0 },
  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconContainerActive: {
    backgroundColor: 'rgba(108,99,255,0.2)',
  },
  lockBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadDot: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6C63FF',
    borderWidth: 1.5,
    borderColor: '#07070D',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 3,
  },
});
