import { Stack } from 'expo-router';

export default function HubLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index"         options={{ headerShown: false }} />
      <Stack.Screen name="profile"       options={{ headerShown: false }} />
      <Stack.Screen name="edit-profile"  options={{ headerShown: false }} />
      <Stack.Screen name="notifications" options={{ headerShown: false }} />
      <Stack.Screen name="subscription"  options={{ headerShown: false }} />
      <Stack.Screen name="privacy"       options={{ headerShown: false }} />
      <Stack.Screen name="support"       options={{ headerShown: false }} />
      <Stack.Screen name="friends"       options={{ headerShown: false }} />
      <Stack.Screen name="messages"      options={{ headerShown: false }} />
      <Stack.Screen name="conversation"  options={{ headerShown: false }} />
      <Stack.Screen name="create-group"  options={{ headerShown: false }} />
    </Stack>
  );
}
