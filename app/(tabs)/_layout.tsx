import { Tabs } from "expo-router";
import { Compass, Map, User } from "lucide-react-native";
import React, { useRef, useState, useCallback } from "react";
import { Platform, View, Dimensions, Animated, PanResponder } from "react-native";
import { useAppSettings } from "@/contexts/AppSettingsContext";

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;
const SWIPE_VELOCITY_THRESHOLD = 0.5;

export default function TabLayout() {
  const { colors, isDarkMode } = useAppSettings();
  const [currentTabIndex, setCurrentTabIndex] = useState(0);
  const tabNames = ['(discover)', '(trips)', '(profile)'];
  
  const translateX = useRef(new Animated.Value(0)).current;
  const swipeEnabled = useRef(true);

  const animateToTab = useCallback((index: number) => {
    Animated.spring(translateX, {
      toValue: -index * SCREEN_WIDTH,
      useNativeDriver: true,
      friction: 25,
      tension: 150,
    }).start();
  }, [translateX]);

  

  const handleTabPress = useCallback((index: number) => {
    setCurrentTabIndex(index);
    animateToTab(index);
  }, [animateToTab]);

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
        name="(discover)"
        options={{
          title: "Discover",
          tabBarIcon: ({ color, focused }) => (
            <View style={[
              focused && { 
                backgroundColor: isDarkMode ? colors.surfaceSecondary : colors.backgroundSecondary,
                borderRadius: 12,
                padding: 6,
              }
            ]}>
              <Compass size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
            </View>
          ),
        }}
        listeners={{
          tabPress: () => handleTabPress(0),
        }}
      />
      <Tabs.Screen
        name="(trips)"
        options={{
          title: "Trips",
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
        listeners={{
          tabPress: () => handleTabPress(1),
        }}
      />
      <Tabs.Screen
        name="(profile)"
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
        listeners={{
          tabPress: () => handleTabPress(2),
        }}
      />
      <Tabs.Screen
        name="(reels)"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="(map)"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="(social)"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
