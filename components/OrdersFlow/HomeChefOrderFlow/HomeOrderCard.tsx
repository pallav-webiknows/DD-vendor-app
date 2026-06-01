import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  TouchableOpacity,
} from "react-native";
import VegIcon from "@/assets/svg/veg.svg";
import NonVegIcon from "@/assets/svg/non-veg.svg";
import CateringOrderStatusFooter from "./CateringOrderFooter";
import { Colors, fontStyle, Typography } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { useHomeChefStore } from "@/store/homeChef.store";
import HomeChefOrderFooter from "./HomeOrderFooter";

const STATUS_CONFIG = {
  confirmed: {
    label: "Pending",
    bg: "#FFF4E5",
    text: "#E65100",
  },

  preparing: {
    label: "Preparing",
    bg: "#FEF3C7",
    text: "#D97706",
  },

  ready: {
    label: "Ready",
    bg: "#E0F2FE",
    text: "#0284C7",
  },

  picked_up: {
    label: "Out for Delivery",
    bg: "#F3E8FF",
    text: "#7C3AED",
  },

  delivered: {
    label: "Delivered",
    bg: "#ECFDF5",
    text: "#16A34A",
  },

  cancelled: {
    label: "Cancelled",
    bg: "#FEE2E2",
    text: "#DC2626",
  },
};
const HomeChefOrderCard = ({ order, branchId }: any) => {
  const { orderDecision, markOrderReady } = useHomeChefStore();

  const statusConfig =
    STATUS_CONFIG[order.order_status] || STATUS_CONFIG.confirmed;

  const isPending = order.order_status === "confirmed";

  const isPreparing = order.order_status === "preparing";

  const isPaid = order.payment_mode === "online";

  return (
    <View style={styles.card}>
      {/* TOP HEADER */}
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.orderId}>Order #{order.order_id}</Text>

          <Text style={styles.customerName}>{order.user_name}</Text>
        </View>

        <View
          style={[
            styles.statusChip,
            {
              backgroundColor: statusConfig.bg,
            },
          ]}
        >
          <Text
            style={[
              styles.statusChipText,
              {
                color: statusConfig.text,
              },
            ]}
          >
            {statusConfig.label}
          </Text>
        </View>
      </View>

      {/* DELIVERY BOX */}
      {/* <View style={styles.deliveryBox}>
        <View style={styles.deliveryRow}>
          <Text style={styles.label}>Delivery</Text>

          <Text style={styles.value}>{order.delivery_date}</Text>
        </View>

        <View style={styles.deliveryRow}>
          <Text style={styles.label}>Time Slot</Text>

          <Text style={styles.value}>{order.delivery_time}</Text>
        </View>

        <View style={styles.deliveryRow}>
          <Text style={styles.label}>Meal</Text>

          <View style={styles.mealChip}>
            <Text style={styles.mealText}>{order.meal_type}</Text>
          </View>
        </View>
      </View> */}

      {/* ITEMS */}
      <View style={styles.itemsWrapper}>
        {order.items?.map((item: any) => (
          <View key={item.item_id} style={styles.itemRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.item_name}</Text>

              <Text style={styles.itemSub}>Qty {item.quantity}</Text>
            </View>

            <Text style={styles.itemPrice}>₹{item.total_price}</Text>
          </View>
        ))}
      </View>

      {/* PAYMENT */}
      {/* <View style={styles.paymentBox}>
        <View style={styles.paymentLeft}>
          <Text style={styles.label}>Payment</Text>

          <View
            style={[
              styles.paymentChip,
              {
                backgroundColor: isPaid ? "#ECFDF5" : "#FEF3C7",
              },
            ]}
          >
            <Text
              style={[
                styles.paymentText,
                {
                  color: isPaid ? "#15803D" : "#B45309",
                },
              ]}
            >
              {isPaid ? "Paid Online" : "Cash on Delivery"}
            </Text>
          </View>
        </View>

        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.totalLabel}>Total</Text>

          <Text style={styles.totalAmount}>₹{order.grand_total}</Text>
        </View>
      </View> */}

      <HomeChefOrderFooter
        status={order.order_status}
        orderId={order.order_id}
        branchId={branchId}
        orderData={order}
      />
    </View>
  );
};
export default HomeChefOrderCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,

    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,

    elevation: 3,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  orderId: {
    fontSize: 13,
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  customerName: {
    fontSize: 17,
    color: "#111827",
    marginTop: 4,
    fontFamily: fontStyle.semiBold,
  },

  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 30,
  },

  statusChipText: {
    fontSize: 11,
    fontFamily: fontStyle.semiBold,
  },

  deliveryBox: {
    marginTop: 14,

    backgroundColor: "#F9FAFB",

    borderRadius: 14,

    padding: 14,
  },

  deliveryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    marginBottom: 10,
  },

  label: {
    fontSize: 12,
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  value: {
    fontSize: 13,
    color: "#111827",
    fontFamily: fontStyle.semiBold,
  },

  mealChip: {
    backgroundColor: "#FFF7ED",

    paddingHorizontal: 10,
    paddingVertical: 4,

    borderRadius: 30,
  },

  mealText: {
    fontSize: 11,
    color: "#EA580C",
    fontFamily: fontStyle.semiBold,
  },

  itemsWrapper: {
    marginTop: 14,
  },

  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",

    paddingVertical: 10,

    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },

  itemName: {
    fontSize: 14,
    color: "#111827",
    fontFamily: fontStyle.medium,
  },

  itemSub: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 3,
  },

  itemPrice: {
    fontSize: 14,
    color: "#111827",
    fontFamily: fontStyle.semiBold,
  },

  paymentBox: {
    marginTop: 16,

    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  paymentLeft: {
    flex: 1,
  },

  paymentChip: {
    marginTop: 6,

    alignSelf: "flex-start",

    paddingHorizontal: 10,
    paddingVertical: 5,

    borderRadius: 30,
  },

  paymentText: {
    fontSize: 11,
    fontFamily: fontStyle.semiBold,
  },

  totalLabel: {
    fontSize: 12,
    color: "#6B7280",
  },

  totalAmount: {
    fontSize: 20,
    color: "#111827",
    fontFamily: fontStyle.bold,
  },

  actionRow: {
    flexDirection: "row",
    marginTop: 18,
  },

  rejectBtn: {
    flex: 1,

    backgroundColor: "#F3F4F6",

    paddingVertical: 12,

    borderRadius: 12,

    alignItems: "center",

    marginRight: 10,
  },

  rejectText: {
    color: "#DC2626",
    fontSize: 13,
    fontFamily: fontStyle.semiBold,
  },

  acceptBtn: {
    flex: 1,

    backgroundColor: Colors.darkGreen,

    paddingVertical: 12,

    borderRadius: 12,

    alignItems: "center",
  },

  acceptText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: fontStyle.semiBold,
  },

  readyBtn: {
    marginTop: 18,

    backgroundColor: "#0284C7",

    paddingVertical: 13,

    borderRadius: 12,

    alignItems: "center",
  },

  readyText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: fontStyle.semiBold,
  },
});
