import { Redirect } from 'expo-router';

// Ensure the tabs root always lands on Find, never on a legacy index screen.
export default function TabsIndex() {
  return <Redirect href="/(tabs)/find" />;
}
