import React, { useState } from "react";

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import { Colors, fontStyle } from "@/theme";

import { Ionicons } from "@expo/vector-icons";

import { useHomeChefStore } from "@/store/homeChef.store";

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
  const { markOrderReady } = useHomeChefStore();

  const [loading, setLoading] = useState(false);

  const TODAY = new Date().toISOString().split("T")[0];

  const isToday = orderData?.delivery_date === TODAY;

  /* ================= DISABLE FUTURE ORDERS ================= */

  const disabled = !isToday && nextStatus === "preparing";

  /* ================= HANDLE UPDATE ================= */

  const handleUpdate = async () => {
    if (disabled) return;

    try {
      setLoading(true);

      await markOrderReady(Number(orderId));
    } catch (e) {
      console.log("updateOrderStatus error", e);
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <View style={styles.container}>
      {/* ================= HEADER ================= */}

      <View style={styles.header}>
        <View style={styles.iconBox}>
          <Ionicons
            name={
              nextStatus === "preparing"
                ? "flame-outline"
                : "checkmark-done-outline"
            }
            size={18}
            color={nextStatus === "preparing" ? "#EA580C" : "#0284C7"}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.title}>
            {nextStatus === "preparing" ? "Start Preparing" : "Order Ready"}
          </Text>

          <Text style={styles.subtitle}>
            {nextStatus === "preparing"
              ? "Begin meal preparation for this order"
              : "Notify delivery team that order is packed"}
          </Text>
        </View>
      </View>

      {/* ================= FUTURE DELIVERY INFO ================= */}

      {disabled && (
        <View style={styles.scheduleBox}>
          <Ionicons name="calendar-outline" size={16} color="#1D4ED8" />

          <View style={{ flex: 1 }}>
            <Text style={styles.scheduleTitle}>Scheduled Order</Text>

            <Text style={styles.scheduleText}>
              Preparation available on {orderData?.delivery_date}
            </Text>
          </View>
        </View>
      )}

      {/* ================= DELIVERY SLOT ================= */}

      <View style={styles.metaRow}>
        <View style={styles.metaChip}>
          <Ionicons name="time-outline" size={12} color="#374151" />

          <Text style={styles.metaText}>{orderData?.delivery_time}</Text>
        </View>

        <View style={styles.metaChip}>
          <Text style={styles.metaText}>{orderData?.meal_type}</Text>
        </View>

        <View style={styles.metaChip}>
          <Text style={styles.metaText}>₹{orderData?.grand_total}</Text>
        </View>
      </View>

      {/* ================= ACTION BUTTON ================= */}

      <Pressable
        disabled={loading || disabled}
        onPress={handleUpdate}
        style={({ pressed }) => [
          styles.button,

          nextStatus === "preparing"
            ? styles.prepareButton
            : styles.readyButton,

          disabled && styles.disabledButton,

          pressed && !disabled && styles.pressed,
        ]}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Ionicons
              name={
                nextStatus === "preparing"
                  ? "restaurant-outline"
                  : "checkmark-circle-outline"
              }
              size={18}
              color="#fff"
            />

            <Text style={styles.buttonText}>
              {disabled ? "Available on Delivery Day" : buttonText}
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
    borderTopColor: "#F3F4F6",

    paddingTop: 16,
  },

  /* ================= HEADER ================= */

  header: {
    flexDirection: "row",
    alignItems: "center",

    marginBottom: 16,
  },

  iconBox: {
    width: 42,
    height: 42,

    borderRadius: 14,

    backgroundColor: "#FFF7ED",

    alignItems: "center",
    justifyContent: "center",

    marginRight: 12,
  },

  title: {
    fontSize: 15,
    color: "#111827",

    fontFamily: fontStyle.semiBold,
  },

  subtitle: {
    marginTop: 3,

    fontSize: 12,
    color: "#6B7280",

    fontFamily: fontStyle.medium,
  },

  /* ================= SCHEDULE ================= */

  scheduleBox: {
    flexDirection: "row",
    alignItems: "flex-start",

    backgroundColor: "#EFF6FF",

    borderRadius: 14,

    padding: 14,

    marginBottom: 16,
  },

  scheduleTitle: {
    fontSize: 13,
    color: "#1D4ED8",

    fontFamily: fontStyle.semiBold,
  },

  scheduleText: {
    marginTop: 4,

    fontSize: 12,
    color: "#6B7280",

    fontFamily: fontStyle.medium,
  },

  /* ================= META ================= */

  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",

    marginBottom: 18,
  },

  metaChip: {
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: "#F3F4F6",

    paddingHorizontal: 10,
    paddingVertical: 6,

    borderRadius: 20,

    marginRight: 8,
    marginBottom: 8,
  },

  metaText: {
    marginLeft: 4,

    fontSize: 11,
    color: "#374151",

    fontFamily: fontStyle.medium,
  },

  /* ================= BUTTON ================= */

  button: {
    height: 50,

    borderRadius: 14,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  prepareButton: {
    backgroundColor: "#EA580C",
  },

  readyButton: {
    backgroundColor: "#0284C7",
  },

  disabledButton: {
    backgroundColor: "#CBD5E1",
  },

  buttonText: {
    marginLeft: 8,

    fontSize: 14,
    color: "#fff",

    fontFamily: fontStyle.semiBold,
  },

  pressed: {
    opacity: 0.85,
  },
});
