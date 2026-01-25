import { Stack } from "expo-router";
import React from "react";

export default function MapLayout() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
      }}
    >
      <Stack.Screen name="index" options={{ title: "Map", headerShown: false }} />
      <Stack.Screen name="heatmap" options={{ title: "Budget View" }} />
      <Stack.Screen 
        name="filters" 
        options={{ 
          title: "Filters",
          presentation: "transparentModal",
          headerShown: false,
          animation: "fade",
        }} 
      />
    </Stack>
  );
}
