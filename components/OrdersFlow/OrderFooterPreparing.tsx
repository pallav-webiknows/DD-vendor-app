import AcceptTimerButton from "@/components/OrdersFlow/AcceptButton";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";

export default function OrderFooterPreparing({ onAccept, onReject }: any) {
  return (
    <View style={styles.row}>
      <TouchableOpacity style={styles.reject}>
        <Text style={{ color: "red" }}>Reject</Text>
      </TouchableOpacity>

      <AcceptTimerButton duration={30000} onAccept={onAccept} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 10, marginTop: 12 },
  reject: {
    flex: 1,
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
});
