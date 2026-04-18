import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="travel-style" options={{ title: "Travel Style" }} />
      <Stack.Screen name="budget-duration" options={{ title: "Budget & Duration" }} />
      <Stack.Screen name="trip-type" options={{ title: "Trip Type" }} />
      <Stack.Screen name="mobility" options={{ title: "Mobility" }} />
      <Stack.Screen name="overnight" options={{ title: "Overnight Travel" }} />
      <Stack.Screen name="complete" options={{ title: "Complete" }} />
    </Stack>
  );
}
