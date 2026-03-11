import { Stack } from "expo-router";
import React from "react";

export default function CreatorLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="earnings" />
      <Stack.Screen name="upload-trip" />
      <Stack.Screen name="analytics" />
    </Stack>
  );
}
