import { Tabs } from "expo-router";
import { Layers, Zap, Users } from "lucide-react-native";
import React from "react";
import { Platform, View, StyleSheet } from "react-native";
import { BlurView } from "expo-blur";

const ACTIVE = '#6C63FF';
const INACTIVE = 'rgba(255,255,255,0.38)';

const iconActiveStyle: object = {
  backgroundColor: 'rgba(108,99,255,0.18)',
  borderRadius: 12,
  padding: 6,
};

function TabIcon({ Icon, color, focused }: { Icon: typeof Zap; color: string; focused: boolean }) {
  return (
    <View style={styles.iconWrap}>
      <View style={focused ? iconActiveStyle : undefined}>
        <Icon size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
      </View>
      <View style={[styles.dot, { backgroundColor: focused ? ACTIVE : 'transparent' }]} />
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      initialRouteName="find"
      screenOptions={{
        tabBarActiveTintColor: ACTIVE,
        tabBarInactiveTintColor: INACTIVE,
        headerShown: false,
        tabBarBackground: () => (
          Platform.OS === 'ios'
            ? <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
            : <View style={[StyleSheet.absoluteFill, { backgroundColor: '#0A0A14' }]} />
        ),
        tabBarStyle: {
          backgroundColor: 'rgba(7,7,13,0.75)',
          borderTopWidth: 1,
          borderTopColor: 'rgba(255,255,255,0.05)',
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600' as const,
          letterSpacing: 0.3,
          marginTop: 2,
        },
        ...(Platform.OS !== 'web' && {
          swipeEnabled: false,
          animationEnabled: true,
        }),
      }}
    >
      <Tabs.Screen
        name="trips"
        options={{
          title: "Trips",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon Icon={Layers} color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="find"
        options={{
          title: "Find",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon Icon={Zap} color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="hub"
        options={{
          title: "Hub",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon Icon={Users} color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen name="discover" options={{ href: null }} />
      <Tabs.Screen name="create" options={{ href: null }} />
      <Tabs.Screen name="saved" options={{ href: null }} />
      <Tabs.Screen name="profile" options={{ href: null }} />
      <Tabs.Screen name="(trips)" options={{ href: null }} />
      <Tabs.Screen name="reels" options={{ href: null }} />
      <Tabs.Screen name="map" options={{ href: null }} />
      <Tabs.Screen name="social" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: { alignItems: 'center', minWidth: 46 },
  dot: { width: 4, height: 4, borderRadius: 2, marginTop: 3 },
});
