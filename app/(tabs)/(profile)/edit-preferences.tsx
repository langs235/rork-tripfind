import { StyleSheet, Text, View } from "react-native";

export default function EditPreferencesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Edit Preferences Screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
});
