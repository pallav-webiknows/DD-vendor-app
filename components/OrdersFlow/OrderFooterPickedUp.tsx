import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function OrderFooterPickedUp() {
  return (
    <View style={styles.box}>
      <Text>Boku will arrive in 3 mins</Text>

      <TouchableOpacity style={styles.callBtn}>
        <Text style={{ color: "#fff" }}>Call Rider</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: 12 },
  callBtn: {
    marginTop: 8,
    backgroundColor: "#4CAF50",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
});
