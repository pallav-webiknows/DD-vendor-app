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

  const handleDecision = async (decision: "accepted" | "rejected") => {
    try {
      if (decision === "accepted") {
        useOrderStore.getState().updateStatus(orderId, "preparing", {
          preparationTime: prepTime,
          decisionAt: new Date().toISOString(),
        });
      }

      if (decision === "rejected") {
        useOrderStore.getState().removeOrder(orderId);
      }

      await vendorOrderApi.newOrderDecision({
        order_id: Number(orderId),
        branch_id: Number(branchId),
        isAccepted: decision,
        preparation_time: prepTime,
      });
      await refreshPending();
    } catch (e) {
      console.log(e);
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
          style={({ pressed }) => [styles.reject, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.rejectText}>Reject</Text>
        </Pressable>

        <AcceptTimerButton
          duration={200000} // dynamic
          onAccept={() => handleDecision("accepted")}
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
