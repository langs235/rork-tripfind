import { Stack } from "expo-router";
import React from "react";

export default function SocialLayout() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false, title: "Social" }} />
      <Stack.Screen name="reels" options={{ title: "Reels" }} />
      <Stack.Screen name="reels-feed" options={{ title: "Reels Feed" }} />
      <Stack.Screen name="reel-trip-details" options={{ title: "Trip Details" }} />
      <Stack.Screen name="destination-reels" options={{ title: "Destination Reels" }} />
      <Stack.Screen name="create-reel" options={{ title: "Create Reel" }} />
      <Stack.Screen name="share-reel" options={{ title: "Share Reel", presentation: "modal" }} />
      <Stack.Screen name="reel-comments" options={{ title: "Comments" }} />
      <Stack.Screen name="smart-suggestions" options={{ title: "Smart Suggestions" }} />
      <Stack.Screen name="reviews" options={{ title: "Reviews & Social Proof" }} />
      <Stack.Screen name="[creatorId]" options={{ title: "Creator Profile" }} />
      <Stack.Screen name="post" options={{ headerShown: false }} />
      <Stack.Screen name="messaging" options={{ title: "Messages" }} />
      <Stack.Screen name="[chatId]" options={{ title: "Chat" }} />
      <Stack.Screen name="chat-attachments" options={{ title: "Attachments" }} />
      <Stack.Screen name="group-info" options={{ title: "Group Info" }} />
    </Stack>
  );
}
