import React, { memo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Spacing, Radius, Typography, Colors, fontStyle } from "@/theme";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import OrderStatusFooter from "./OrderStatusFooter";
import { FontAwesome6 } from "@expo/vector-icons";

// =====================================================
// Status Color Map (single source of truth)
// =====================================================

export const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: "#ffc259",
  preparing: "#ffc259",
  ready: "#009dff",
  picked_up: "#c65bff",
  delivered: Colors.green600,
  cancelled: "#ef4444",
};

type Item = {
  id: string;
  name: string;
  qty: number;
  price: number;
  total?: number;
  type: "veg" | "nonveg";
};

type Props = {
  orderId: string;
  status: string;
  branchId: number;
  time: string;
  customer: string;
  items: Item[];
  instructions?: string | null;
  paid?: boolean;
  total?: number;
  preparationTime?: number;
  decisionAt?: string | null;
  createdAt?: string | null;
  refreshPending?: () => void;
  delivery?: {
    id: number;
    name: string;
    phone: string;
    vehicle?: {
      licencePlate: string;
      model: string;
    };
  } | null;
};

const OrderItemCard = ({
  status,
  time,
  orderId,
  customer,
  items,
  instructions,
  paid,
  branchId,
  preparationTime,
  decisionAt,
  delivery,
  createdAt,
  refreshPending,
  total = 0,
}: Props) => {
  const statusColor = ORDER_STATUS_COLORS[status] || "#9ca3af";
  const displayStatus = status === "picked_up" ? "Out for Delivery" : status;

  const vendorTotal = items.reduce(
    (sum, item) => sum + (item.total ?? item.price * item.qty),
    0,
  );
  return (
    <View style={styles.card}>
      {status !== "pending" && (
        <View style={styles.orderStatus}>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: `${statusColor}30` },
            ]}
          >
            <Text style={[styles.statusText, { color: `${statusColor}` }]}>
              {displayStatus}
            </Text>
          </View>
        </View>
      )}

      {/* ================= HEADER ================= */}
      <View style={styles.orderDetails}>
        <View>
          <Text style={styles.time}>{time}</Text>
          <Text style={styles.customer}>Customer: {customer}</Text>
        </View>
        <Text style={styles.orderId}>#ID: {orderId}</Text>
      </View>
      <View style={styles.divider} />
      {/* ================= ITEMS ================= */}
      {items.map((item, index) => (
        <View key={`${item.id}-${index}`} style={styles.itemRow}>
          <View style={styles.itemLeft}>
            {item.type === "veg" ? (
              // <VegIcon width={20} height={20} style={styles.icon} />
              <MaterialCommunityIcons
                name="square-circle"
                size={16}
                color={Colors.primary}
              />
            ) : (
              <FontAwesome6
                name="caret-square-up"
                size={16}
                color={Colors.brandRed}
              />
            )}

            <Text style={styles.itemText}>
              {item.qty} x {item.name}
            </Text>
          </View>
          <Text style={styles.price}>
            ₹{item.total ?? item.price * item.qty}
          </Text>
        </View>
      ))}

      {/* ================= INSTRUCTIONS ================= */}
      {instructions && (
        <Text style={styles.instructions}>
          Food Instructions : {instructions}
        </Text>
      )}

      {/* ================= FOOTER ================= */}
      <View style={styles.cardBottom}>
        <View style={styles.totalLeft}>
          <Text style={styles.totalLabel}>Item Total</Text>

          {paid ? (
            <View style={styles.paidBadge}>
              <Text style={styles.paidText}>Paid</Text>
            </View>
          ) : (
            <View style={styles.paidBadge}>
              <Text style={styles.paidText}>COD</Text>
            </View>
          )}
        </View>

        <Text style={styles.totalPrice}>₹{vendorTotal}</Text>
      </View>
      <OrderStatusFooter
        branchId={branchId}
        status={status}
        orderId={orderId}
        preparationTime={preparationTime || 0}
        decisionAt={decisionAt}
        delivery={delivery}
        createdAt={createdAt}
        refreshPending={refreshPending}
      />
    </View>
  );
};

export default memo(OrderItemCard);

const styles = StyleSheet.create({
  card: {
    width: "100%",
    backgroundColor: Colors.textLight,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginVertical: 10,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 5,
  },

  orderStatus: {
    marginBottom: Spacing.md,
  },

  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Spacing.sm,
  },

  statusText: {
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
    textTransform: "capitalize",
  },

  orderDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  time: {
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },

  customer: {
    fontSize: 12,
    color: "#6b7280",
  },

  orderId: {
    fontSize: 14,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 10,
  },

  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 2,
  },

  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  itemText: {
    fontSize: 14,
    fontFamily: fontStyle.semiBold,
    marginLeft: Spacing.sm,
  },

  price: {
    fontFamily: fontStyle.regular,
    color: Colors.gray800,
    fontSize: 14,
    minWidth: 40,
    textAlign: "right",
  },

  instructions: {
    marginTop: 6,
    fontSize: 12,
    color: Colors.gray600,
  },

  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    borderStyle: "dashed",
    borderTopWidth: 1,
    borderColor: Colors.gray200,
    paddingTop: 10,
  },

  totalLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  totalLabel: {
    fontFamily: fontStyle.regular,
    color: Colors.textDark,
    fontSize: Typography.body,
    marginRight: Spacing.md,
  },

  paidBadge: {
    backgroundColor: Colors.green100,
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
    borderRadius: 6,
  },

  paidText: {
    fontSize: Typography.small,
    lineHeight: Typography.body,
    color: Colors.darkGreen,
    fontFamily: fontStyle.regular,
  },

  totalPrice: {
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    fontSize: Typography.body,
  },
});
