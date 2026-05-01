import { Tabs } from "expo-router";
import { Compass, PlusCircle, User, Bookmark } from "lucide-react-native";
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
      initialRouteName="create"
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
        name="discover"
        options={{
          title: "Discover",
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? iconActiveStyle : undefined}>
              <Compass size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: "Create",
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? iconActiveStyle : undefined}>
              <PlusCircle size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: "Saved",
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? iconActiveStyle : undefined}>
              <Bookmark size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? iconActiveStyle : undefined}>
              <User size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
          ),
        }}
      />
      <Tabs.Screen name="(trips)" options={{ href: null }} />
      <Tabs.Screen name="reels" options={{ href: null }} />
      <Tabs.Screen name="map" options={{ href: null }} />
      <Tabs.Screen name="social" options={{ href: null }} />
    </Tabs>
  );
}

