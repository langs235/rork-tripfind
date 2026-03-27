import { StyleSheet, Text, View } from "react-native";

export default function CreatorToolsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Creator Tools Screen</Text>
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
