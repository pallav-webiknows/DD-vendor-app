import React, { useState } from "react";

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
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
  const { orderDecision } = useHomeChefStore();

  const [actionLoading, setActionLoading] = useState<
    "accepted" | "rejected" | null
  >(null);

  const TODAY = new Date().toISOString().split("T")[0];

  const isToday = orderData?.delivery_date === TODAY;

  /* ================= HANDLE DECISION ================= */

  const handleDecision = async (decision: "accepted" | "rejected") => {
    try {
      setActionLoading(decision);
      console.log(orderId, branchId, decision);
      await orderDecision({
        order_id: Number(orderId),
        branch_id: Number(branchId),
        preparation_time: "10",
        isAccepted: decision,
      });
    } catch (e) {
      console.log(e);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <View style={styles.container}>
      {/* ================= HEADER ================= */}

      <View style={styles.header}>
        <View style={styles.iconBox}>
          <Ionicons
            name="restaurant-outline"
            size={18}
            color={Colors.darkGreen}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.title}>New Home Chef Order</Text>

          <Text style={styles.subtitle}>Accept this scheduled meal order</Text>
        </View>
      </View>

      {/* ================= DELIVERY INFO ================= */}

      <View style={styles.metaRow}>
        <View style={styles.metaChip}>
          <Ionicons name="calendar-outline" size={12} color="#374151" />

          <Text style={styles.metaText}>{orderData?.delivery_date}</Text>
        </View>

        <View style={styles.metaChip}>
          <Ionicons name="time-outline" size={12} color="#374151" />

          <Text style={styles.metaText}>{orderData?.delivery_time}</Text>
        </View>

        <View style={styles.metaChip}>
          <Text style={styles.metaText}>{orderData?.meal_type}</Text>
        </View>
      </View>

      {/* ================= PAYMENT ================= */}

      <View style={styles.paymentRow}>
        <Text style={styles.paymentLabel}>Payment</Text>

        <View
          style={[
            styles.paymentBadge,

            {
              backgroundColor:
                orderData?.payment_mode === "online" ? "#ECFDF5" : "#FEF3C7",
            },
          ]}
        >
          <Text
            style={[
              styles.paymentText,

              {
                color:
                  orderData?.payment_mode === "online" ? "#15803D" : "#B45309",
              },
            ]}
          >
            {orderData?.payment_mode === "online"
              ? "Paid Online"
              : "Cash on Delivery"}
          </Text>
        </View>
      </View>

      {/* ================= TOTAL ================= */}

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Order Total</Text>

        <Text style={styles.totalValue}>₹{orderData?.grand_total}</Text>
      </View>

      {/* ================= FUTURE ORDER NOTE ================= */}

      {!isToday && (
        <View style={styles.scheduleBox}>
          <Ionicons
            name="information-circle-outline"
            size={16}
            color="#1D4ED8"
          />

          <Text style={styles.scheduleText}>
            Preparation starts on delivery day
          </Text>
        </View>
      )}

      {/* ================= ACTIONS ================= */}

      <View style={styles.actions}>
        {/* REJECT */}

        <Pressable
          disabled={!!actionLoading}
          onPress={() => handleDecision("rejected")}
          style={({ pressed }) => [styles.rejectBtn, pressed && styles.pressed]}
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

        {/* ACCEPT */}

        <Pressable
          disabled={!!actionLoading}
          onPress={() => handleDecision("accepted")}
          style={({ pressed }) => [styles.acceptBtn, pressed && styles.pressed]}
        >
          {actionLoading === "accepted" ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark" size={16} color="#fff" />

              <Text style={styles.acceptText}>
                {isToday ? "Accept" : "Accept Schedule"}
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
    borderTopColor: "#F3F4F6",

    paddingTop: 16,
  },

  /* ================= HEADER ================= */

  header: {
    flexDirection: "row",
    alignItems: "center",

    marginBottom: 14,
  },

  iconBox: {
    width: 42,
    height: 42,

    borderRadius: 14,

    backgroundColor: "#ECFDF5",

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

  /* ================= META ================= */

  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",

    marginBottom: 14,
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

  /* ================= PAYMENT ================= */

  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    marginBottom: 14,
  },

  paymentLabel: {
    fontSize: 12,
    color: "#6B7280",

    fontFamily: fontStyle.medium,
  },

  paymentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,

    borderRadius: 20,
  },

  paymentText: {
    fontSize: 11,

    fontFamily: fontStyle.semiBold,
  },

  /* ================= TOTAL ================= */

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    marginBottom: 16,
  },

  totalLabel: {
    fontSize: 13,
    color: "#6B7280",

    fontFamily: fontStyle.medium,
  },

  totalValue: {
    fontSize: 20,
    color: "#111827",

    fontFamily: fontStyle.bold,
  },

  /* ================= SCHEDULE ================= */

  scheduleBox: {
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: "#EFF6FF",

    padding: 12,

    borderRadius: 14,

    marginBottom: 18,
  },

  scheduleText: {
    marginLeft: 8,

    fontSize: 12,
    color: "#1D4ED8",

    fontFamily: fontStyle.medium,
  },

  /* ================= ACTIONS ================= */

  actions: {
    flexDirection: "row",
    alignItems: "center",
  },

  rejectBtn: {
    flex: 1,

    height: 50,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    borderRadius: 14,

    backgroundColor: "#FEF2F2",

    marginRight: 10,
  },

  rejectText: {
    marginLeft: 6,

    fontSize: 13,
    color: "#DC2626",

    fontFamily: fontStyle.semiBold,
  },

  acceptBtn: {
    flex: 1,

    height: 50,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    borderRadius: 14,

    backgroundColor: Colors.primary,
  },

  acceptText: {
    marginLeft: 6,

    fontSize: 14,
    color: "#fff",

    fontFamily: fontStyle.semiBold,
  },

  pressed: {
    opacity: 0.85,
  },
});
