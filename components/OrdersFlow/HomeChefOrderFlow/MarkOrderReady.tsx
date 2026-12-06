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

import { Colors, fontStyle } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { useHomeChefStore } from "@/store/homeChef.store";
import { fs, lh } from "@/utils/scale";

type Props = {
  orderId?: number;
  branchId?: number;
  orderData?: any;
  buttonText?: string;
  nextStatus?: "preparing" | "ready";
};

export default function MarkOrderReady({
  orderId,
  branchId,
  orderData,
  buttonText = "Mark Ready",
  nextStatus = "ready",
}: Props) {
  const { width } = useWindowDimensions();
  const { markOrderReady } = useHomeChefStore();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const TODAY = new Date().toISOString().split("T")[0];
  const isToday = orderData?.delivery_date === TODAY;

  const disabled = !isToday && nextStatus === "preparing";

  const isSmallDevice = width < 360;
  const isTablet = width >= 768;

  const safeDeliveryDate = orderData?.delivery_date || "Not available";
  const safeDeliveryTime = orderData?.delivery_time || "Time not available";
  const safeMealType = orderData?.meal_type || "Meal not available";
  const safeTotal =
    orderData?.grand_total !== undefined && orderData?.grand_total !== null
      ? `₹${orderData?.grand_total}`
      : "₹0";

  const title = nextStatus === "preparing" ? "Start Preparing" : "Order Ready";

  const subtitle =
    nextStatus === "preparing"
      ? "Begin meal preparation for this order"
      : "Notify delivery team that the order is packed";

  const ctaLabel = disabled ? "Available on Delivery Day" : buttonText;

  const headerIconName =
    nextStatus === "preparing"
      ? "restaurant-outline"
      : "checkmark-done-outline";

  const actionIconName =
    nextStatus === "preparing" ? "leaf-outline" : "checkmark-circle-outline";

  const hasValidOrderId = useMemo(() => Number(orderId) > 0, [orderId]);

  const handleUpdate = async () => {
    if (loading || disabled) return;

    if (!hasValidOrderId) {
      setErrorMessage(
        "Unable to update this order right now. Missing order ID.",
      );
      return;
    }

    try {
      setErrorMessage("");
      setLoading(true);
      await markOrderReady(Number(orderId));
    } catch (e: any) {
      setErrorMessage(
        e?.message || "Failed to update order status. Please try again.",
      );
      console.log("updateOrderStatus error", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.iconBox}>
          <Ionicons
            name={headerIconName}
            size={isTablet ? 20 : 18}
            color={Colors.darkGreen}
          />
        </View>

        <View style={styles.headerContent}>
          <Text
            style={[
              styles.title,
              { fontSize: fs(isTablet ? 16 : isSmallDevice ? 14 : 15) },
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>

          <Text
            style={[styles.subtitle, { fontSize: fs(isTablet ? 13 : 12) }]}
            numberOfLines={2}
          >
            {subtitle}
          </Text>
        </View>
      </View>

      {/* SCHEDULE */}
      {disabled && (
        <View style={styles.scheduleBox}>
          <View style={styles.scheduleIconWrap}>
            <Ionicons
              name="calendar-outline"
              size={16}
              color={Colors.darkGreen}
            />
          </View>

          <View style={styles.scheduleContent}>
            <Text style={styles.scheduleTitle}>Scheduled Order</Text>

            <Text style={styles.scheduleText}>
              Preparation will be available on {safeDeliveryDate}
            </Text>
          </View>
        </View>
      )}

      {/* META */}
      <View style={styles.metaWrap}>
        <View style={styles.metaRow}>
          <View style={styles.metaChip}>
            <Ionicons name="time-outline" size={12} color="#166534" />
            <Text style={styles.metaText} numberOfLines={1}>
              {safeDeliveryTime}
            </Text>
          </View>

          <View style={styles.metaChip}>
            <Ionicons name="fast-food-outline" size={12} color="#166534" />
            <Text style={styles.metaText} numberOfLines={1}>
              {safeMealType}
            </Text>
          </View>

          <View style={styles.metaChip}>
            <Ionicons name="wallet-outline" size={12} color="#166534" />
            <Text style={styles.metaText} numberOfLines={1}>
              {safeTotal}
            </Text>
          </View>
        </View>
      </View>

      {/* ERROR */}
      {!!errorMessage && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle-outline" size={16} color="#B91C1C" />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      )}

      {/* ACTION BUTTON */}
      <Pressable
        disabled={loading || disabled}
        accessibilityRole="button"
        accessibilityLabel={ctaLabel}
        accessibilityState={{ disabled: loading || disabled, busy: loading }}
        onPress={handleUpdate}
        style={({ pressed }) => [
          styles.button,
          nextStatus === "preparing"
            ? styles.prepareButton
            : styles.readyButton,
          disabled && styles.disabledButton,
          pressed && !disabled && !loading && styles.pressed,
        ]}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Ionicons name={actionIconName} size={18} color="#fff" />
            <Text
              style={[styles.buttonText, { fontSize: fs(isTablet ? 15 : 14) }]}
              numberOfLines={1}
            >
              {ctaLabel}
            </Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 18,
    borderTopWidth: 1,
    borderTopColor: "#ECF0EC",
    paddingTop: 16,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#ECFDF3",
    borderWidth: 1,
    borderColor: "#CFEFDC",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  headerContent: {
    flex: 1,
    paddingRight: 4,
  },

  title: {
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    lineHeight: lh(22),
  },

  subtitle: {
    marginTop: 3,
    color: "#6B7280",
    fontFamily: fontStyle.medium,
    lineHeight: lh(18),
  },

  scheduleBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#F0FDF4",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D1FADF",
    padding: 14,
    marginBottom: 16,
  },

  scheduleIconWrap: {
    marginRight: 10,
    marginTop: 1,
  },

  scheduleContent: {
    flex: 1,
  },

  scheduleTitle: {
    fontSize: fs(13),
    color: "#166534",
    fontFamily: fontStyle.semiBold,
  },

  scheduleText: {
    marginTop: 4,
    fontSize: fs(12),
    color: "#4B5563",
    fontFamily: fontStyle.medium,
    lineHeight: lh(18),
  },

  metaWrap: {
    marginBottom: 18,
  },

  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7FBF8",
    borderWidth: 1,
    borderColor: "#E2E8E4",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    maxWidth: "100%",
  },

  metaText: {
    marginLeft: 5,
    fontSize: fs(11),
    color: "#374151",
    fontFamily: fontStyle.medium,
    flexShrink: 1,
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
    fontSize: fs(12),
    color: "#B91C1C",
    lineHeight: lh(18),
    fontFamily: fontStyle.medium,
  },

  button: {
    minHeight: 52,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },

  prepareButton: {
    backgroundColor: Colors.darkGreen,
    ...Platform.select({
      ios: {
        shadowColor: Colors.darkGreen,
        shadowOpacity: 0.16,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 5 },
      },
      android: {
        elevation: 2,
      },
    }),
  },

  readyButton: {
    backgroundColor: Colors.primary || Colors.darkGreen,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary || Colors.darkGreen,
        shadowOpacity: 0.16,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 5 },
      },
      android: {
        elevation: 2,
      },
    }),
  },

  disabledButton: {
    backgroundColor: "#A7B7AD",
    shadowOpacity: 0,
    elevation: 0,
  },

  buttonText: {
    marginLeft: 8,
    color: "#fff",
    fontFamily: fontStyle.semiBold,
  },

  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
});
