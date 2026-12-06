import React from "react";
import { View, Text, StyleSheet } from "react-native";

import { Colors, Typography, Spacing, fontStyle } from "@/theme";

import { PrimaryButton } from "../../common/primaryButton";
import { useCateringStore } from "@/store/cateringStore";
import { lh } from "@/utils/scale";

const MarkOrderReady = ({
  eventId,
  orderId,
  branchId,
  orderData,
}: any) => {
  const { updateOrderStatus } =
    useCateringStore();

  const [loading, setLoading] =
    React.useState(false);

  /* =========================
     DELIVERY DATE + TIME
  ========================= */

  const deliveryDate =
    orderData?.deliveryDate;

  const deliveryTime =
    orderData?.deliveryTime;

  const now = new Date();

  // convert date
  const orderDate = deliveryDate
    ? new Date(deliveryDate)
    : null;

  // check same date
  const isTodayDelivery =
    orderDate &&
    orderDate.getDate() === now.getDate() &&
    orderDate.getMonth() === now.getMonth() &&
    orderDate.getFullYear() ===
      now.getFullYear();

  /* =========================
     TIME CHECK
  ========================= */

  let isTimePassed = false;

  if (isTodayDelivery && deliveryTime) {
    try {
      // Example:
      // "12pm-1pm"
      // "06:30 PM - 08:00 PM"

      const startTime =
        deliveryTime.split("-")[0]?.trim();

      if (startTime) {
        const parsed = new Date(
          `${deliveryDate} ${startTime}`
        );

        isTimePassed = now > parsed;
      }
    } catch (e) {
      console.log("Time parse error", e);
    }
  }

  /* =========================
     BUTTON STATES
  ========================= */

  const isDisabled =
    !isTodayDelivery || isTimePassed;

  const subtitleMessage = !isTodayDelivery
    ? `Scheduled for ${deliveryDate}. Available only on delivery day.`
    : isTimePassed
    ? "Delivery preparation time has passed."
    : "Ready to prepare for pickup.";

  const buttonTitle = !isTodayDelivery
    ? "Scheduled Order"
    : isTimePassed
    ? "Time Passed"
    : loading
    ? "Updating..."
    : "Mark Order Ready";

  /* =========================
     UPDATE
  ========================= */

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
          {subtitleMessage}
        </Text>
      </View>

      <PrimaryButton
        fullWidth
        title={buttonTitle}
        onPress={handleDecision}
        disabled={loading || isDisabled}
      />
    </View>
  );
};

export default MarkOrderReady;

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.md,
    padding: Spacing.lg,
  },

  header: {
    marginBottom: Spacing.md,
  },

  subtitle: {
    fontSize: Typography.small,

    fontFamily: fontStyle.regular,

    color: Colors.gray600,

    lineHeight: lh(20),
  },
});