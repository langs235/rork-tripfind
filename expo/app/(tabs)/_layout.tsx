import { Tabs } from "expo-router";
import React from "react";
import { Platform, View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";

const ACTIVE = '#6C63FF';
const INACTIVE = 'rgba(255,255,255,0.3)';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

function TabIcon({
  name,
  nameActive,
  color,
  focused,
}: {
  name: IoniconsName;
  nameActive: IoniconsName;
  color: string;
  focused: boolean;
}) {
  return (
    <View style={styles.iconCol}>
      <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
        <Ionicons name={focused ? nameActive : name} size={20} color={color} />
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
        tabBarBackground: () =>
          Platform.OS === 'ios' ? (
            <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: '#0A0A14' }]} />
          ),
        tabBarStyle: {
          backgroundColor: 'rgba(7,7,13,0.75)',
          borderTopWidth: 1,
          borderTopColor: 'rgba(255,255,255,0.05)',
          height: 84,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600' as const,
          letterSpacing: 0.3,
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
            <TabIcon name="map-outline" nameActive="map" color={color} focused={focused} />
          ),
        }}
      />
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
        name="hub"
        options={{
          title: "Hub",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="people-outline" nameActive="people" color={color} focused={focused} />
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
  iconCol: { alignItems: 'center', gap: 0 },
  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainerActive: {
    backgroundColor: 'rgba(108,99,255,0.2)',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 3,
  },
});
