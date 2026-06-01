import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

import { Colors, Typography, Spacing, fontStyle } from "@/theme";
import { useCateringStore } from "@/store/cateringStore";
import { PrimaryButton } from "../../common/primaryButton";

export default function CateringOrderDecision({ orderId, branchId, eventId }) {
  const { cateringOrderDecision } = useCateringStore();

  const handleDecision = async (decision: "accepted" | "rejected") => {
    try {
      await cateringOrderDecision({
        order_id: Number(orderId),
        branch_id: Number(branchId),
        isAccepted: decision,
        event_id: eventId,
      });
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.subtitle}>
          Accept or reject this catering order
        </Text>
      </View>

      {/* ACTIONS */}
      <View style={styles.actions}>
        <Pressable
          onPress={() => handleDecision("rejected")}
          style={({ pressed }) => [styles.rejectBtn, pressed && styles.pressed]}
        >
          <Text style={styles.rejectText}>Reject</Text>
        </Pressable>

        <PrimaryButton
          fullWidth
          title="Accept Order"
          onPress={() => handleDecision("accepted")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginTop: Spacing.md,
    padding: Spacing.lg,
    borderRadius: 12,
    backgroundColor: "#fff",
  },

  /* ================= HEADER ================= */
  header: {
    marginBottom: Spacing.lg,
    textAlign: "center",
  },

  subtitle: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    color: Colors.gray500,
  },

  /* ================= ACTIONS ================= */
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },

  rejectBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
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
