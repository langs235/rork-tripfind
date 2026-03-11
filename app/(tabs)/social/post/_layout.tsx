import { Stack } from "expo-router";
import React from "react";

export default function PostLayout() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
      }}
    >
      <Stack.Screen name="[postId]" options={{ title: "Post" }} />
      <Stack.Screen name="create" options={{ title: "Create Post" }} />
    </Stack>
  );
}
