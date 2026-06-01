import { Colors, fontStyle, Typography } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { View, Text } from "react-native";

export default function OrderFooterDelivered() {
  return (
    <View
      style={{ marginTop: 12, alignItems: "center", justifyContent: "center" }}
    >
      <Text
        style={{
          color: Colors.darkGreen,
          fontFamily: fontStyle.semiBold,
          fontSize: Typography.body,
        }}
      >
        <Ionicons name="checkmark-circle" size={20} color={Colors.darkGreen} />{" "}
        Order Deliver soon!
      </Text>
    </View>
  );
}
