import { Stack } from "expo-router";
import React from "react";

export default function ProfileLayout() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false, title: "Profile" }} />
      <Stack.Screen name="my-trips" options={{ title: "My Trips" }} />
      <Stack.Screen name="reviews" options={{ title: "Reviews" }} />
      <Stack.Screen name="photos" options={{ title: "Travel Photos" }} />
      <Stack.Screen name="edit-profile" options={{ title: "Edit Profile" }} />
      <Stack.Screen name="travel-preferences" options={{ title: "Travel Preferences" }} />
      <Stack.Screen name="edit-preferences" options={{ title: "Edit Preferences" }} />
      <Stack.Screen name="settings" options={{ headerShown: false, title: "Settings" }} />
      <Stack.Screen name="account-settings" options={{ title: "Account Settings" }} />
      <Stack.Screen name="notification-preferences" options={{ title: "Notifications" }} />
      <Stack.Screen name="privacy-security" options={{ title: "Privacy & Security" }} />
      <Stack.Screen name="accessibility" options={{ title: "Accessibility & Dark Mode" }} />
      <Stack.Screen name="appearance" options={{ title: "Appearance" }} />
      <Stack.Screen name="creator" options={{ title: "Creator Dashboard" }} />
      <Stack.Screen name="achievements" options={{ headerShown: false, title: "Achievements" }} />
      <Stack.Screen name="write-review" options={{ title: "Write a Review" }} />
      <Stack.Screen name="upload-place" options={{ headerShown: false, title: "Share a Hidden Gem" }} />
    </Stack>
  );
}
