import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
  Platform,
} from "react-native";
import { Colors, Spacing, fontStyle } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { useHomeChefStore } from "@/store/homeChef.store";

type Props = {
  orderId?: number;
  branchId?: number;
  orderData?: any;
};

export default function HomeOrderDecision({
  orderId,
  branchId,
  orderData,
}: Props) {
  const { width } = useWindowDimensions();
  const { orderDecision } = useHomeChefStore();

  const [actionLoading, setActionLoading] = useState<
    "accepted" | "rejected" | null
  >(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const TODAY = new Date().toISOString().split("T")[0];
  const isToday = orderData?.delivery_date === TODAY;

  const isSmallDevice = width < 360;
  const isTablet = width >= 768;
  const isLoading = !!actionLoading;

  const hasValidIds = useMemo(() => {
    return Number(orderId) > 0 && Number(branchId) > 0;
  }, [orderId, branchId]);

  const paymentMode = orderData?.payment_mode === "online";
  const paymentLabel = paymentMode ? "Paid Online" : "Cash on Delivery";

  const deliveryDate = orderData?.delivery_date || "Date not available";
  const deliveryTime = orderData?.delivery_time || "Time not available";
  const mealType = orderData?.meal_type || "Meal not available";
  const grandTotal =
    orderData?.grand_total !== undefined && orderData?.grand_total !== null
      ? `₹${orderData?.grand_total}`
      : "₹0";

  const acceptLabel = isToday ? "Accept" : "Accept Schedule";

  const handleDecision = async (decision: "accepted" | "rejected") => {
    if (isLoading) return;

    if (!hasValidIds) {
      setErrorMessage(
        "Unable to process this order right now. Missing order details.",
      );
      return;
    }

    try {
      setErrorMessage("");
      setActionLoading(decision);

      await orderDecision({
        order_id: Number(orderId),
        branch_id: Number(branchId),
        preparation_time: "10",
        isAccepted: decision,
      });
    } catch (e: any) {
      const fallbackMessage =
        decision === "accepted"
          ? "Failed to accept the order. Please try again."
          : "Failed to reject the order. Please try again.";

      setErrorMessage(e?.message || fallbackMessage);
      console.log(e);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.iconBox}>
          <Ionicons
            name="restaurant-outline"
            size={isTablet ? 20 : 18}
            color={Colors.darkGreen}
          />
        </View>

        <View style={styles.headerTextWrap}>
          <Text
            style={[
              styles.title,
              { fontSize: isTablet ? 16 : isSmallDevice ? 14 : 15 },
            ]}
            numberOfLines={1}
          >
            New Home Chef Order
          </Text>

          <Text
            style={[styles.subtitle, { fontSize: isTablet ? 13 : 12 }]}
            numberOfLines={2}
          >
            Accept this scheduled meal order
          </Text>
        </View>
      </View>

      {/* META */}
      <View style={styles.metaRow}>
        <View style={styles.metaChip}>
          <Ionicons name="calendar-outline" size={12} color="#374151" />
          <Text style={styles.metaText} numberOfLines={1}>
            {deliveryDate}
          </Text>
        </View>

        <View style={styles.metaChip}>
          <Ionicons name="time-outline" size={12} color="#374151" />
          <Text style={styles.metaText} numberOfLines={1}>
            {deliveryTime}
          </Text>
        </View>

        <View style={styles.metaChip}>
          <Ionicons name="fast-food-outline" size={12} color="#374151" />
          <Text style={styles.metaText} numberOfLines={1}>
            {mealType}
          </Text>
        </View>
      </View>

      {/* PAYMENT + TOTAL */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.paymentLabel}>Payment</Text>

          <View
            style={[
              styles.paymentBadge,
              {
                backgroundColor: paymentMode ? "#ECFDF5" : "#FEF3C7",
                borderColor: paymentMode ? "#BBF7D0" : "#FDE68A",
              },
            ]}
          >
            <Text
              style={[
                styles.paymentText,
                {
                  color: paymentMode ? "#15803D" : "#B45309",
                },
              ]}
              numberOfLines={1}
            >
              {paymentLabel}
            </Text>
          </View>
        </View>

        <View style={[styles.summaryRow, styles.summaryRowLast]}>
          <Text style={styles.totalLabel}>Order Total</Text>
          <Text
            style={[
              styles.totalValue,
              { fontSize: isTablet ? 22 : isSmallDevice ? 18 : 20 },
            ]}
            numberOfLines={1}
          >
            {grandTotal}
          </Text>
        </View>
      </View>

      {/* SCHEDULE NOTE */}
      {!isToday && (
        <View style={styles.scheduleBox}>
          <View style={styles.scheduleIconWrap}>
            <Ionicons
              name="information-circle-outline"
              size={16}
              color="#1D4ED8"
            />
          </View>

          <Text style={styles.scheduleText}>
            This is a scheduled order. Preparation starts on the delivery day.
          </Text>
        </View>
      )}

      {/* ERROR */}
      {!!errorMessage && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle-outline" size={16} color="#B91C1C" />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      )}

      {/* ACTIONS */}
      <View style={[styles.actions, isSmallDevice && styles.actionsStacked]}>
        <Pressable
          disabled={isLoading}
          accessibilityRole="button"
          accessibilityLabel="Reject order"
          accessibilityState={{
            disabled: isLoading,
            busy: actionLoading === "rejected",
          }}
          onPress={() => handleDecision("rejected")}
          style={({ pressed }) => [
            styles.rejectBtn,
            isSmallDevice && styles.stackedButton,
            pressed && !isLoading && styles.rejectPressed,
            isLoading && styles.disabledBtn,
          ]}
        >
          {actionLoading === "rejected" ? (
            <ActivityIndicator color="#DC2626" />
          ) : (
            <>
              <Ionicons name="close" size={16} color="#DC2626" />
              <Text style={styles.rejectText}>Reject</Text>
            </>
          )}
        </Pressable>

        <Pressable
          disabled={isLoading}
          accessibilityRole="button"
          accessibilityLabel={acceptLabel}
          accessibilityState={{
            disabled: isLoading,
            busy: actionLoading === "accepted",
          }}
          onPress={() => handleDecision("accepted")}
          style={({ pressed }) => [
            styles.acceptBtn,
            isSmallDevice && styles.stackedButton,
            pressed && !isLoading && styles.acceptPressed,
            isLoading && styles.disabledBtn,
          ]}
        >
          {actionLoading === "accepted" ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark" size={16} color="#fff" />
              <Text style={styles.acceptText} numberOfLines={1}>
                {acceptLabel}
              </Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 18,
    borderTopWidth: 1,
    borderTopColor: "#EEF2F7",
    paddingTop: 16,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },

  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#D1FAE5",
  },

  headerTextWrap: {
    flex: 1,
    paddingRight: 4,
  },

  title: {
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    lineHeight: 22,
  },

  subtitle: {
    marginTop: 3,
    color: "#6B7280",
    fontFamily: fontStyle.medium,
    lineHeight: 18,
  },

  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 14,
    gap: 8,
  },

  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    maxWidth: "100%",
  },

  metaText: {
    marginLeft: 5,
    fontSize: 11,
    color: "#374151",
    fontFamily: fontStyle.medium,
    flexShrink: 1,
  },

  summaryCard: {
    backgroundColor: "#FCFCFD",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
  },

  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
    gap: 12,
  },

  summaryRowLast: {
    marginTop: 2,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 12,
  },

  paymentLabel: {
    fontSize: 12,
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  paymentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: "60%",
  },

  paymentText: {
    fontSize: 11,
    fontFamily: fontStyle.semiBold,
  },

  totalLabel: {
    fontSize: 13,
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  totalValue: {
    color: "#111827",
    fontFamily: fontStyle.bold,
  },

  scheduleBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#EFF6FF",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#DBEAFE",
    marginBottom: 16,
  },

  scheduleIconWrap: {
    marginTop: 1,
    marginRight: 8,
  },

  scheduleText: {
    flex: 1,
    fontSize: 12,
    color: "#1D4ED8",
    fontFamily: fontStyle.medium,
    lineHeight: 18,
  },

  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },

  errorText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 12,
    lineHeight: 18,
    color: "#B91C1C",
    fontFamily: fontStyle.medium,
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  actionsStacked: {
    flexDirection: "column-reverse",
  },

  stackedButton: {
    width: "100%",
  },

  rejectBtn: {
    flex: 1,
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    paddingHorizontal: 14,
  },

  rejectText: {
    marginLeft: 6,
    fontSize: 13,
    color: "#DC2626",
    fontFamily: fontStyle.semiBold,
  },

  acceptBtn: {
    flex: 1,
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOpacity: 0.18,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
      },
      android: {
        elevation: 2,
      },
    }),
  },

  acceptText: {
    marginLeft: 6,
    fontSize: 14,
    color: "#fff",
    fontFamily: fontStyle.semiBold,
  },

  rejectPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },

  acceptPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },

  disabledBtn: {
    opacity: 0.7,
  },
});
