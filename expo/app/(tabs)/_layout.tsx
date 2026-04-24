import { Tabs } from "expo-router";
import { Map, PlusCircle, User, Bookmark } from "lucide-react-native";
import React from "react";
import { Platform, View, StyleSheet } from "react-native";
import { useAppSettings } from "@/contexts/AppSettingsContext";

export default function TabLayout() {
  const { colors } = useAppSettings();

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
        name="(trips)"
        options={{
          title: "My Trips",
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? tabStyles.iconWrapActive : undefined}>
              <Map size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: "Create",
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? tabStyles.iconWrapActive : undefined}>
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
            <View style={focused ? tabStyles.iconWrapActive : undefined}>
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
            <View style={focused ? tabStyles.iconWrapActive : undefined}>
              <User size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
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

const tabStyles = StyleSheet.create({
  iconWrapActive: {
    backgroundColor: 'rgba(107,78,255,0.1)',
    borderRadius: 12,
    padding: 6,
  },
});
