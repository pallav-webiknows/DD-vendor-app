import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Counter from "./TimeCounter";
import AcceptTimerButton from "@/components/OrdersFlow/AcceptButton";
import { Colors, Typography, Spacing, fontStyle } from "@/theme";
import { vendorOrderApi } from "@/api/orderFlow";
import { useOrderStore } from "@/store/orderStore";

export default function OrderFooterPreparing({
  orderId,
  branchId,
  refreshPending,
}: any) {
  const [prepTime, setPrepTime] = useState(10);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = React.useRef(false);

  const handleDecision = async (decision: "accepted" | "rejected") => {
    if (isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      await vendorOrderApi.newOrderDecision({
        order_id: Number(orderId),
        branch_id: Number(branchId),
        isAccepted: decision,
        preparation_time: prepTime,
      });

      if (decision === "accepted") {
        useOrderStore.getState().updateStatus(orderId, "preparing", {
          preparationTime: prepTime,
          decisionAt: new Date().toISOString(),
        });
      } else {
        useOrderStore.getState().removeOrder(orderId);
      }

      await refreshPending?.();
    } catch (e) {
      console.log(e);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Time selector card */}
      <View style={styles.card}>
        <Text style={styles.label}>Set food preparation time</Text>

        <Counter
          min={10}
          max={30}
          step={5}
          initial={10}
          onChange={setPrepTime}
        />
      </View>

      {/* Action buttons */}
      <View style={styles.row}>
        <Pressable
          onPress={() => handleDecision("rejected")}
          disabled={isSubmitting}
          style={({ pressed }) => [styles.reject, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.rejectText}>Reject</Text>
        </Pressable>

        <AcceptTimerButton
          duration={200000} // dynamic
          onAccept={() => handleDecision("accepted")}
          disabled={isSubmitting}
        />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingBottom: Spacing.md,
  },

  card: {
    width: "100%",
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },

  label: {
    fontFamily: fontStyle.medium,
    fontSize: Typography.body,
    marginBottom: Spacing.md,
    color: Colors.gray700,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },

  reject: {
    flex: 1,
    height: 52,
    borderRadius: 8,
    backgroundColor: Colors.gray100,
    justifyContent: "center",
    alignItems: "center",
  },

  rejectText: {
    fontFamily: fontStyle.medium,
    fontSize: Typography.body,
    color: Colors.brandRed,
  },
});
