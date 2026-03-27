import { Stack } from "expo-router";

export default function ReelsLayout() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false, title: "Reels" }} />
      <Stack.Screen name="create-reel" options={{ title: "Create Reel" }} />
      <Stack.Screen name="reel-comments" options={{ title: "Comments" }} />
      <Stack.Screen name="share-reel" options={{ title: "Share Reel", presentation: "modal" }} />
      <Stack.Screen name="destination-reels" options={{ title: "Destination Reels" }} />
      <Stack.Screen name="reel-trip-details" options={{ title: "Trip Details" }} />
      <Stack.Screen name="smart-suggestions" options={{ title: "Smart Suggestions" }} />
    </Stack>
  );
}
