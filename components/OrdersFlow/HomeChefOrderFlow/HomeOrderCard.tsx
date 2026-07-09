import React from "react";
import {
  View,
  Text,
  StyleSheet,
  useWindowDimensions,
  Platform,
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
    bg: "#FFF7ED",
    text: "#EA580C",
    border: "#FED7AA",
  },

  preparing: {
    label: "Preparing",
    bg: "#FFFBEB",
    text: "#D97706",
    border: "#FDE68A",
  },

  ready: {
    label: "Ready",
    bg: "#EFF6FF",
    text: "#0284C7",
    border: "#BFDBFE",
  },

  picked_up: {
    label: "Out for Delivery",
    bg: "#F5F3FF",
    text: "#7C3AED",
    border: "#DDD6FE",
  },

  delivered: {
    label: "Delivered",
    bg: "#ECFDF5",
    text: "#16A34A",
    border: "#BBF7D0",
  },

  cancelled: {
    label: "Cancelled",
    bg: "#FEF2F2",
    text: "#DC2626",
    border: "#FECACA",
  },
};

const HomeChefOrderCard = ({ order, branchId }: any) => {
  const { width } = useWindowDimensions();
  const { orderDecision, markOrderReady } = useHomeChefStore();

  const statusConfig =
    STATUS_CONFIG[order.order_status] || STATUS_CONFIG.confirmed;

  const isPending = order.order_status === "confirmed";
  const isPreparing = order.order_status === "preparing";
  const isPaid = order.payment_mode === "online";

  const isSmallDevice = width < 360;
  const isTablet = width >= 768;

  const dynamicStyles = {
    cardPadding: isTablet ? 20 : isSmallDevice ? 14 : 16,
    orderIdSize: isTablet ? 14 : 13,
    customerNameSize: isTablet ? 18 : isSmallDevice ? 15 : 17,
    itemNameSize: isTablet ? 15 : isSmallDevice ? 13 : 14,
    itemSubSize: isTablet ? 13 : 12,
    itemPriceSize: isTablet ? 15 : isSmallDevice ? 13 : 14,
    chipTextSize: isTablet ? 12 : 11,
    sectionGap: isTablet ? 16 : 14,
  };

  return (
    <View
      style={[
        styles.card,
        {
          padding: dynamicStyles.cardPadding,
        },
      ]}
    >
      {/* TOP HEADER */}
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <Text
            style={[
              styles.orderId,
              {
                fontSize: dynamicStyles.orderIdSize,
              },
            ]}
            numberOfLines={1}
          >
            Order #{order.order_id}
          </Text>

          <Text
            style={[
              styles.customerName,
              {
                fontSize: dynamicStyles.customerNameSize,
              },
            ]}
            numberOfLines={1}
          >
            {order.user_name}
          </Text>
        </View>

        <View
          style={[
            styles.statusChip,
            {
              backgroundColor: statusConfig.bg,
              borderColor: statusConfig.border,
            },
          ]}
        >
          <Text
            style={[
              styles.statusChipText,
              {
                color: statusConfig.text,
                fontSize: dynamicStyles.chipTextSize,
              },
            ]}
            numberOfLines={1}
          >
            {statusConfig.label}
          </Text>
        </View>
      </View>

      {/* ITEMS */}
      <View
        style={[
          styles.itemsWrapper,
          {
            marginTop: dynamicStyles.sectionGap,
          },
        ]}
      >
        {order.items?.map((item: any, index: number) => (
          <View
            key={item.item_id}
            style={[
              styles.itemRow,
              index === order.items.length - 1 && styles.lastItemRow,
            ]}
          >
            <View style={styles.itemLeft}>
              <View style={styles.itemTitleRow}>
                <View style={styles.qtyDot} />

                <Text
                  style={[
                    styles.itemName,
                    {
                      fontSize: dynamicStyles.itemNameSize,
                    },
                  ]}
                  numberOfLines={2}
                >
                  {item.item_name}
                </Text>
              </View>

              <Text
                style={[
                  styles.itemSub,
                  {
                    fontSize: dynamicStyles.itemSubSize,
                  },
                ]}
              >
                Qty {item.quantity}
              </Text>
            </View>

            <Text
              style={[
                styles.itemPrice,
                {
                  fontSize: dynamicStyles.itemPriceSize,
                },
              ]}
              numberOfLines={1}
            >
              ₹{item.total_price}
            </Text>
          </View>
        ))}
      </View>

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
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#0F172A",
        shadowOpacity: 0.08,
        shadowRadius: 18,
        shadowOffset: {
          width: 0,
          height: 8,
        },
      },
      android: {
        elevation: 4,
      },
    }),
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },

  headerLeft: {
    flex: 1,
    paddingRight: 8,
  },

  orderId: {
    color: "#6B7280",
    fontFamily: fontStyle.medium,
    letterSpacing: 0.2,
  },

  customerName: {
    color: "#111827",
    marginTop: 6,
    fontFamily: fontStyle.semiBold,
    lineHeight: 22,
  },

  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "flex-start",
    minWidth: 88,
    alignItems: "center",
    justifyContent: "center",
  },

  statusChipText: {
    fontFamily: fontStyle.semiBold,
    letterSpacing: 0.2,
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
    backgroundColor: "#FCFCFD",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    paddingHorizontal: 12,
  },

  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    gap: 12,
  },

  lastItemRow: {
    borderBottomWidth: 0,
  },

  itemLeft: {
    flex: 1,
    paddingRight: 8,
  },

  itemTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },

  qtyDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: Colors.darkGreen || "#15803D",
    marginTop: 6,
    flexShrink: 0,
  },

  itemName: {
    flex: 1,
    color: "#111827",
    fontFamily: fontStyle.medium,
    lineHeight: 20,
  },

  itemSub: {
    color: "#6B7280",
    marginTop: 6,
    marginLeft: 16,
    fontFamily: fontStyle.medium,
  },

  itemPrice: {
    color: "#0F172A",
    fontFamily: fontStyle.semiBold,
    lineHeight: 20,
    textAlign: "right",
    minWidth: 64,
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
