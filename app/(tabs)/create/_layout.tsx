import { Stack } from "expo-router";
import React from "react";

export default function CreateLayout() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false, title: "Create" }} />
    </Stack>
  );
}
