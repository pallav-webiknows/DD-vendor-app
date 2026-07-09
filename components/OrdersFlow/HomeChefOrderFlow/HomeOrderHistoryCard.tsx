import React from "react";
import {
  View,
  Text,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle } from "@/theme";

type OrderItem = {
  item_id: number;
  quantity: number;
  item_price: number;
  total_price: number;
  item_name: string;
  item_image?: string;
};

type Props = {
  order_id: number;
  branch_id: number;
  order_status: string;
  payment_mode: string;
  payment_status: string;
  user_name: string;
  delivery_date: string;
  delivery_time: string;
  meal_type: string;
  items: OrderItem[];
  grand_total: number;
  created_at: string;
};

const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    bg: string;
    text: string;
    icon: keyof typeof Ionicons.glyphMap;
  }
> = {
  delivered: {
    label: "Delivered",
    bg: "#ECFDF5",
    text: "#15803D",
    icon: "checkmark-circle",
  },
  cancelled: {
    label: "Cancelled",
    bg: "#FEF2F2",
    text: "#DC2626",
    icon: "close-circle",
  },
  rejected: {
    label: "Rejected",
    bg: "#FFF7ED",
    text: "#EA580C",
    icon: "ban",
  },
  ready: {
    label: "Ready",
    bg: "#EFF6FF",
    text: "#2563EB",
    icon: "restaurant",
  },
  pending: {
    label: "Pending",
    bg: "#FFFBEB",
    text: "#D97706",
    icon: "time",
  },
  on_way: {
    label: "On the Way",
    bg: "#F5F3FF",
    text: "#7C3AED",
    icon: "bicycle",
  },
};

const formatStatusLabel = (status?: string) => {
  if (!status) return "Unknown";
  return (
    STATUS_CONFIG[status]?.label ||
    status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
  );
};

const getItemSummary = (items?: OrderItem[]) => {
  if (!items?.length) return "No items";
  if (items.length === 1) {
    return `${items[0]?.item_name} x${items[0]?.quantity}`;
  }
  return `${items[0]?.item_name} +${items.length - 1} more`;
};

const HomeOrderHistoryCard = (order: Props) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const statusKey = (order.order_status || "").toLowerCase();
  const statusConfig = STATUS_CONFIG[statusKey] || STATUS_CONFIG.pending;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.leftHeader}>
          <Text style={styles.orderId}>Order #{order.order_id}</Text>
          <Text
            style={[styles.customerName, { fontSize: isTablet ? 18 : 16 }]}
            numberOfLines={1}
          >
            {order.user_name || "Customer"}
          </Text>
        </View>

        <View style={[styles.statusChip, { backgroundColor: statusConfig.bg }]}>
          <Ionicons
            name={statusConfig.icon}
            size={12}
            color={statusConfig.text}
          />
          <Text
            style={[styles.statusText, { color: statusConfig.text }]}
            numberOfLines={1}
          >
            {formatStatusLabel(order.order_status)}
          </Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons
            name="calendar-outline"
            size={14}
            color={Colors.darkGreen}
          />
          <Text style={styles.infoText} numberOfLines={1}>
            {order.delivery_date}
          </Text>
        </View>

        <View style={styles.infoItem}>
          <Ionicons name="time-outline" size={14} color={Colors.darkGreen} />
          <Text style={styles.infoText} numberOfLines={1}>
            {order.delivery_time}
          </Text>
        </View>
      </View>

      <View style={styles.middleBox}>
        <Text style={styles.label}>Items</Text>
        <Text style={styles.value} numberOfLines={2}>
          {getItemSummary(order.items)}
        </Text>

        <View style={styles.divider} />

        <View style={styles.bottomRow}>
          <View>
            <Text style={styles.label}>Meal</Text>
            <Text style={styles.smallValue} numberOfLines={1}>
              {order.meal_type || "Meal"}
            </Text>
          </View>

          <View style={styles.totalBox}>
            <Text style={styles.label}>Total</Text>
            <Text style={styles.totalAmount}>₹{order.grand_total}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default HomeOrderHistoryCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#EDF2F7",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
      },
      android: {
        elevation: 2,
      },
    }),
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },

  leftHeader: {
    flex: 1,
    paddingRight: 8,
  },

  orderId: {
    fontSize: 12,
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  customerName: {
    marginTop: 4,
    color: "#111827",
    fontFamily: fontStyle.semiBold,
  },

  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    maxWidth: "45%",
  },

  statusText: {
    fontSize: 11,
    fontFamily: fontStyle.semiBold,
  },

  infoRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 14,
  },

  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },

  infoText: {
    marginLeft: 6,
    fontSize: 12,
    color: "#374151",
    fontFamily: fontStyle.medium,
  },

  middleBox: {
    marginTop: 14,
    backgroundColor: "#FAFAFA",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },

  label: {
    fontSize: 11,
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  value: {
    marginTop: 4,
    fontSize: 14,
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    lineHeight: 20,
  },

  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 12,
  },

  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 12,
  },

  smallValue: {
    marginTop: 4,
    fontSize: 13,
    color: "#111827",
    fontFamily: fontStyle.semiBold,
  },

  totalBox: {
    alignItems: "flex-end",
  },

  totalAmount: {
    marginTop: 4,
    fontSize: 18,
    color: "#111827",
    fontFamily: fontStyle.bold,
  },
});
