import React from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import moment from "moment";
import { Colors, fontStyle, Typography } from "@/theme";
import { fs } from "@/utils/scale";

const STATUS_CONFIG = {
  delivered: {
    bg: "#DCFCE7",
    text: "#15803D",
    label: "Delivered",
  },

  cancelled: {
    bg: "#FEE2E2",
    text: "#DC2626",
    label: "Cancelled",
  },

  rejected: {
    bg: "#FEE2E2",
    text: "#B91C1C",
    label: "Rejected",
  },

  pending: {
    bg: "#FEF3C7",
    text: "#D97706",
    label: "Pending",
  },
};

const PAYMENT_CONFIG = {
  paid: {
    color: "#16A34A",
    label: "Paid",
  },

  advance_paid: {
    color: "#2563EB",
    label: "Advance Paid",
  },

  pending: {
    color: "#D97706",
    label: "Payment Pending",
  },
};

const CateringHistoryCard = ({
  order_id,
  order_status,
  payment_status,
  ordered_at,
  order_by,
  events,
}: any) => {
  const event = events?.[0] || {};

  const dish = event?.dishes?.[0] || {};

  const statusConfig =
    STATUS_CONFIG[order_status] ||
    STATUS_CONFIG.pending;

  const paymentConfig =
    PAYMENT_CONFIG[payment_status] ||
    PAYMENT_CONFIG.pending;

  return (
    <View style={styles.card}>
      {/* ================= HEADER ================= */}

      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.orderId}>
            Order #{order_id}
          </Text>

          <Text style={styles.orderDate}>
            {moment(ordered_at).format(
              "DD MMM YYYY • hh:mm A"
            )}
          </Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                statusConfig.bg,
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color:
                  statusConfig.text,
              },
            ]}
          >
            {statusConfig.label}
          </Text>
        </View>
      </View>

      {/* ================= CUSTOMER ================= */}

      <Text style={styles.customerName}>
        {order_by}
      </Text>

      {/* ================= DISH ================= */}

      <View style={styles.dishBox}>
        <Text style={styles.dishName}>
          {dish?.people || 0} ×{" "}
          {dish?.dish_name || "Dish"}
        </Text>

        <Text style={styles.amount}>
          ₹
          {event?.total_amount || 0}
        </Text>
      </View>

      {/* ================= DELIVERY ================= */}

      <View style={styles.infoSection}>
        <View style={styles.infoRow}>
          <Text style={styles.label}>
            Delivery Date
          </Text>

          <Text style={styles.value}>
            {event?.delivery_date ||
              "--"}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>
            Delivery Time
          </Text>

          <Text style={styles.value}>
            {event?.delivery_time ||
              "--"}
          </Text>
        </View>
      </View>

      {/* ================= PAYMENT ================= */}

      <View style={styles.paymentContainer}>
        <Text style={styles.paymentLabel}>
          Payment Status
        </Text>

        <Text
          style={[
            styles.paymentValue,
            {
              color:
                paymentConfig.color,
            },
          ]}
        >
          {paymentConfig.label}
        </Text>
      </View>

      {/* ================= TOTAL ================= */}

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>
          Total Amount
        </Text>

        <Text style={styles.totalValue}>
          ₹
          {event?.total_amount || 0}
        </Text>
      </View>
    </View>
  );
};

export default CateringHistoryCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",

    borderRadius: 20,

    padding: 18,

    marginBottom: 16,

    borderWidth: 1,

    borderColor: "#E5E7EB",

    shadowColor: "#000",

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.06,

    shadowRadius: 8,

    elevation: 3,
  },

  headerRow: {
    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "flex-start",
  },

  orderId: {
    fontSize: fs(18),

    fontWeight: "700",

    color: "#111827",
  },

  orderDate: {
    marginTop: 4,

    fontSize: fs(13),

    color: "#6B7280",
  },

  statusBadge: {
    paddingHorizontal: 12,

    paddingVertical: 6,

    borderRadius: 30,
  },

  statusText: {
    fontSize: fs(12),

    fontWeight: "700",
  },

  customerName: {
   marginTop:10,
   color:Colors.textDark,
   textTransform:"capitalize",
   fontSize:Typography.body,
   fontFamily:fontStyle.medium,
  },

  dishBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  dishName: {
    flex: 1,
   marginTop:6,
    fontSize: Typography.small,
    fontFamily:fontStyle.medium,
    color:Colors.textDark
  },

  amount: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.gray700
  },

  infoSection: {
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingTop: 16,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom:4,
  },

  label: {
    fontSize: fs(14),
    color: "#6B7280",
  },

  value: {
    fontSize: fs(14),

    color: "#111827",

    fontWeight: "600",
  },

  paymentContainer: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  paymentLabel: {
    fontSize: fs(14),

    color: "#6B7280",
  },

  paymentValue: {
    fontSize: fs(14),

    fontWeight: "700",
  },

  totalRow: {
    marginTop: 20,
   borderStyle: "dashed",
    borderTopWidth: 1,
    borderColor: Colors.gray200,
    paddingTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalLabel: {
    fontSize: fs(16),

    color: "#374151",

    fontWeight: "600",
  },

  totalValue: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.gray700
  },
});