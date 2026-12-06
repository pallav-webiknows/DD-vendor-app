import React, { memo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Spacing, Radius, Typography, Colors, fontStyle } from "@/theme";
import VegIcon from "@/assets/svg/veg.svg";
import NonVegIcon from "@/assets/svg/non-veg.svg";
import { fs } from "@/utils/scale";

export const ORDER_STATUS_COLORS: Record<string, string> = {
  delivered: Colors.green600,
  preparing: "#ffc259",
  ready: "#009dff",
  picked_up: "#c65bff",
  canceled: "#ef4444",
  cancelled: "#ef4444",
  rejected: "#ef4444",
};

type Item = {
  id: string;
  name: string;
  qty: number;
  price: number;
  total: number;
  type: "veg" | "nonveg";
};

type Props = {
  orderId: string;
  status: string;
  isAccepted?: string;
  formattedTime: string;
  customerName: string;
  items: Item[];
  payment: {
    total: number;
    vendorAmount: number;
    mode: string;
    paid: boolean;
  };
  instructions?: string | null;
};

const ItemsHistoryCard = ({
  orderId,
  status,
  isAccepted,
  formattedTime,
  customerName,
  items,
  payment,
  instructions,
}: Props) => {
  const finalStatus =
    isAccepted === "rejected" ? "rejected" : status;

  const statusColor =
    ORDER_STATUS_COLORS[finalStatus] || "#9ca3af";

  const displayStatus =
    finalStatus === "picked_up"
      ? "Out for Delivery"
      : finalStatus.charAt(0).toUpperCase() +
        finalStatus.slice(1);

  return (
    <View style={styles.card}>
      {/* ================= STATUS BADGE ================= */}
      <View
        style={[
          styles.statusBadge,
          { backgroundColor: `${statusColor}20` },
        ]}
      >
        <Text
          style={[
            styles.statusText,
            { color: statusColor },
          ]}
        >
          {displayStatus}
        </Text>
      </View>

      {/* ================= HEADER ================= */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.time}>
            {formattedTime}
          </Text>
          <Text style={styles.customer}>
            Order by {customerName}
          </Text>
        </View>

        <Text style={styles.orderId}>
           ID {orderId}
        </Text>
      </View>

      <View style={styles.divider} />

      {/* ================= ITEMS ================= */}
      {items.map((item) => (
        <View key={item.id} style={styles.itemRow}>
          <View style={styles.itemLeft}>
            {item.type === "veg" ? (
              <VegIcon width={18} height={18} />
            ) : (
              <NonVegIcon width={18} height={18} />
            )}
            <Text style={styles.itemText}>
              {item.qty} X {item.name}
            </Text>
          </View>

          <Text style={styles.price}>
            ₹{item.total}
          </Text>
        </View>
      ))}

      {/* ================= INSTRUCTIONS ================= */}
      {instructions && (
        <>
          <View style={styles.divider} />
          <Text style={styles.instructions}>
            <Text style={{ fontFamily: fontStyle.medium }}>
              Food Instructions :{" "}
            </Text>
            {instructions}
          </Text>
        </>
      )}

      <View style={styles.divider} />

      {/* ================= FOOTER ================= */}
      <View style={styles.footer}>
        <View style={styles.totalLeft}>
          <Text style={styles.totalLabel}>
            Total Item
          </Text>

          <View
            style={[
              styles.paymentBadge,
              {
                backgroundColor: payment.paid
                  ? Colors.green100
                  : "#fff4e5",
                borderColor: payment.paid
                  ? Colors.green600
                  : "#f59e0b",
              },
            ]}
          >
            <Text
              style={[
                styles.paymentText,
                {
                  color: payment.paid
                    ? Colors.green600
                    : "#f59e0b",
                },
              ]}
            >
              {payment.paid
                ? "Paid"
                : payment.mode.toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={styles.totalPrice}>
          ₹{payment.total}
        </Text>
      </View>
    </View>
  );
};

export default memo(ItemsHistoryCard);

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius:Spacing.md,
    padding: 18,
    marginBottom: 18,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 20,
    elevation: 8,
  },

  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Spacing.sm,
    marginBottom: 12,
  },

  statusText: {
    fontSize: fs(12),
    fontFamily: fontStyle.medium,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  time: {
    fontSize: fs(15),
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  customer: {
    fontSize: fs(12),
    color: Colors.gray600,
    marginTop: 2,
  },

  orderId: {
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  divider: {
    height: 1,
    backgroundColor: "#f0f0f0",
    marginVertical: 12,
  },

  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 6,
  },

  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  itemText: {
    fontSize: fs(14),
    fontFamily: fontStyle.medium,
  },

  price: {
    fontSize: fs(14),
    fontFamily: fontStyle.medium,
    color: Colors.gray800,
  },

  instructions: {
    fontSize: fs(12),
    color: Colors.gray700,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  totalLabel: {
    fontSize: fs(14),
    fontFamily: fontStyle.medium,
  },

  paymentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },

  paymentText: {
    fontSize: fs(11),
    fontFamily: fontStyle.medium,
  },

  totalPrice: {
    fontSize: fs(16),
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },
});
