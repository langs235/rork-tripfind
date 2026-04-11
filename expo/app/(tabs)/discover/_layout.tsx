import { Stack } from "expo-router";
import React from "react";

export default function DiscoverLayout() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false, title: "Discover" }} />
      <Stack.Screen name="match-explanation" options={{ title: "Match Explanation" }} />
      <Stack.Screen name="filters" options={{ title: "Filters" }} />
      <Stack.Screen name="[destinationId]" options={{ title: "Destination" }} />
      <Stack.Screen name="swipe-mode" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
      <Stack.Screen name="wishlist" options={{ title: "Saved Destinations" }} />
      <Stack.Screen name="swipe-history" options={{ title: "Swipe History" }} />
    </Stack>
  );
}
