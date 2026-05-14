import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

import { Colors, Typography, Spacing, fontStyle } from "@/theme";

import { PrimaryButton } from "../../common/primaryButton";
import { useCateringStore } from "@/store/cateringStore";

const MarkOrderReady = ({ eventId, orderId, branchId,orderData }: any) => {
  const { updateOrderStatus } = useCateringStore();
  const [loading, setLoading] = React.useState(false);
console.log(orderData)
    // delivery date from order
 const deliveryDate = orderData?.deliveryDate;

// today's local date
const today = new Date();

const todayDate = today.getDate();
const todayMonth = today.getMonth();
const todayYear = today.getFullYear();

// convert order delivery date
const orderDate = deliveryDate ? new Date(deliveryDate) : null;

const isTodayDelivery =
  orderDate &&
  orderDate.getDate() === todayDate &&
  orderDate.getMonth() === todayMonth &&
  orderDate.getFullYear() === todayYear;

  const handleDecision = async () => {
    try {
      setLoading(true);

      await updateOrderStatus({
        order_id: Number(orderId),
        branch_id: Number(branchId),
        status: "ready",
        event_id: eventId,
      });
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
<View style={styles.header}>
  <Text style={styles.subtitle}>
    {isTodayDelivery
      ? "Ready to prepare for pickup."
      : `Scheduled for ${deliveryDate}. Available on delivery day only.`}
  </Text>
</View>

      <PrimaryButton
        fullWidth
        title={!isTodayDelivery
  ? "Scheduled Order"
  : loading
  ? "Updating..."
  : "Mark Order Ready"}
        onPress={handleDecision}
        disabled={loading || !isTodayDelivery}
      />
    </View>
  );
};
export default MarkOrderReady;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: Spacing.md,
    padding: Spacing.lg,
    borderRadius: 12,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },

  /* ================= HEADER ================= */
  header: {
    marginBottom: Spacing.lg,
    textAlign: "center",
  },

  subtitle: {
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
    color: Colors.gray600,
  },

  /* ================= ACTIONS ================= */
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },

  rejectBtn: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.brandRed,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffecec",
  },

  rejectText: {
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
    color: Colors.brandRed,
  },

  pressed: {
    opacity: 0.6,
  },
});
