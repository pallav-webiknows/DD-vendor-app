import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Colors, Typography, Spacing, fontStyle } from "@/theme";
import { PrimaryButton } from "../../common/primaryButton";
import { useCateringStore } from "@/store/cateringStore";

const MarkOrderOutForDelivery = ({ eventId, orderId, branchId }: any) => {
  const { updateOrderStatus } = useCateringStore();
  const handleDecision = async (decision: "on_way") => {
    try {
      await updateOrderStatus({
        order_id: Number(orderId),
        branch_id: Number(branchId),
        status: decision,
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
        <Text style={styles.subtitle}>Mark this order as on the way</Text>
      </View>
      <PrimaryButton
        fullWidth
        style={{ backgroundColor: Colors.info }}
        title="Mark Order On Way"
        onPress={() => handleDecision("on_way")}
      />
    </View>
  );
};

export default MarkOrderOutForDelivery;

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
