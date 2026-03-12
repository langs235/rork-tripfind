import { Tabs } from "expo-router";
import { Map, PlusCircle, User } from "lucide-react-native";
import React from "react";
import { Platform, View } from "react-native";
import { useAppSettings } from "@/contexts/AppSettingsContext";

export default function TabLayout() {
  const { colors, isDarkMode } = useAppSettings();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tabIconActive,
        tabBarInactiveTintColor: colors.tabIconInactive,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopWidth: 1,
          borderTopColor: colors.tabBarBorder,
          paddingTop: 8,
          height: Platform.OS === 'ios' ? 88 : 64,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600' as const,
          marginTop: 2,
        },
        ...(Platform.OS !== 'web' && {
          swipeEnabled: false,
          animationEnabled: true,
        }),
      }}
    >
      <Tabs.Screen
        name="(trips)"
        options={{
          title: "My Trips",
          tabBarIcon: ({ color, focused }) => (
            <View style={[
              focused && { 
                backgroundColor: isDarkMode ? colors.surfaceSecondary : colors.backgroundSecondary,
                borderRadius: 12,
                padding: 6,
              }
            ]}>
              <Map size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: "Create",
          tabBarIcon: ({ color, focused }) => (
            <View style={[
              focused && { 
                backgroundColor: isDarkMode ? colors.surfaceSecondary : colors.backgroundSecondary,
                borderRadius: 12,
                padding: 6,
              }
            ]}>
              <PlusCircle size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <View style={[
              focused && { 
                backgroundColor: isDarkMode ? colors.surfaceSecondary : colors.backgroundSecondary,
                borderRadius: 12,
                padding: 6,
              }
            ]}>
              <User size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="reels"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="social"
        options={{
          href: null,
        }}
      />

    </Tabs>
  );
}
