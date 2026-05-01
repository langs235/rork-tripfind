import { Tabs } from "expo-router";
import { Layers, Zap, Users } from "lucide-react-native";
import React from "react";
import { Platform, View, StyleSheet } from "react-native";
import { useAppSettings } from "@/contexts/AppSettingsContext";

export default function TabLayout() {
  const { colors } = useAppSettings();

  const iconActiveStyle = {
    backgroundColor: colors.tabIconActive + '1A',
    borderRadius: 12,
    padding: 6,
  };

  return (
    <Tabs
      initialRouteName="find"
      screenOptions={{
        tabBarActiveTintColor: colors.tabIconActive,
        tabBarInactiveTintColor: colors.tabIconInactive,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.tabBarBorder,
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
            <View style={focused ? iconActiveStyle : undefined}>
              <Layers size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="find"
        options={{
          title: "Find",
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? iconActiveStyle : undefined}>
              <Zap size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="hub"
        options={{
          title: "Hub",
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? iconActiveStyle : undefined}>
              <Users size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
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

