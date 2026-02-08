import { View, Text } from "react-native";

export default function OrderFooterDelivered() {
  return (
    <View style={{ marginTop: 12 }}>
      <Text style={{ color: "green" }}>✓ Customer received the order</Text>
    </View>
  );
}
