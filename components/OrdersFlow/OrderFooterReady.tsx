import { TouchableOpacity, Text, StyleSheet } from "react-native";

export default function OrderFooterReady() {
  return (
    <TouchableOpacity style={styles.btn}>
      <Text style={{ color: "#fff" }}>Order Ready</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    marginTop: 12,
    backgroundColor: "#4CAF50",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
});
