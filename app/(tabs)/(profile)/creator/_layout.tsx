import { Stack } from "expo-router";
import React from "react";

export default function CreatorLayout() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
      }}
    >
      <Stack.Screen name="index" options={{ title: "Creator Dashboard" }} />
      <Stack.Screen name="earnings" options={{ title: "Earnings" }} />
      <Stack.Screen name="upload-trip" options={{ title: "Upload Trip" }} />
      <Stack.Screen name="analytics" options={{ title: "Analytics" }} />
    </Stack>
  );
}
