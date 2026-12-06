import React from "react";
import {
  View,
  Text,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from "react-native";

import { FontAwesome6 } from "@expo/vector-icons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Colors, fontStyle, Radius } from "@/theme";
import HomeChefOrderFooter from "./HomeOrderFooter";
import { fs, lh } from "@/utils/scale";

const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    bg: "#FFF7ED",
    text: "#EA580C",
    border: "#FED7AA",
  },
  confirmed: {
    label: "Confirmed",
    bg: "#ECFDF5",
    text: "#15803D",
    border: "#BBF7D0",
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
  on_way: {
    label: "On Way",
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

const formatIndianDate = (dateString?: string) => {
  if (!dateString) return "--";
  const date = new Date(dateString);

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const formatDeliveryTime = (time?: string) => {
  if (!time) return "--";
  const [start, end] = time.split("-");
  if (!start || !end) return time;

  const formatSingleTime = (value: string) => value.trim().toUpperCase();

  return `${formatSingleTime(start)} - ${formatSingleTime(end)}`;
};

const HomeChefOrderCard = ({ order, branchId }: any) => {
  const { width } = useWindowDimensions();
  const statusConfig =
    STATUS_CONFIG[order.order_status as keyof typeof STATUS_CONFIG] ||
    STATUS_CONFIG.pending;

  const isSmallDevice = width < 360;
  const isTablet = width >= 768;

  const dynamicStyles = {
    cardPadding: isTablet ? 20 : isSmallDevice ? 14 : 16,
    orderIdSize: fs(isTablet ? 14 : 13),
    customerNameSize: fs(isTablet ? 18 : isSmallDevice ? 15 : 17),
    metaSize: fs(isTablet ? 13 : 12),
    itemNameSize: fs(isTablet ? 15 : isSmallDevice ? 13 : 14),
    itemSubSize: fs(isTablet ? 13 : 12),
    itemPriceSize: fs(isTablet ? 15 : isSmallDevice ? 13 : 14),
    chipTextSize: fs(isTablet ? 12 : 11),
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
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <View style={styles.topRow}>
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
      </View>

      <View style={[styles.metaCard, { marginTop: dynamicStyles.sectionGap }]}>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Text
              style={[styles.metaLabel, { fontSize: dynamicStyles.metaSize }]}
            >
              Delivery Date
            </Text>
            <Text
              style={[
                styles.metaValue,
                { fontSize: dynamicStyles.metaSize + 1 },
              ]}
            >
              {formatIndianDate(order.delivery_date)}
            </Text>
          </View>

          <View style={styles.metaDivider} />

          <View style={styles.metaItem}>
            <Text
              style={[styles.metaLabel, { fontSize: dynamicStyles.metaSize }]}
            >
              Delivery Time
            </Text>
            <Text
              style={[
                styles.metaValue,
                { fontSize: dynamicStyles.metaSize + 1 },
              ]}
            >
              {formatDeliveryTime(order.delivery_time)}
            </Text>
          </View>
        </View>

        <View style={styles.metaBottomRow}>
          <View style={styles.infoPill}>
            <Text style={styles.infoPillText}>{order.meal_type || "Meal"}</Text>
          </View>

          <View style={styles.amountWrap}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>₹{order.grand_total}</Text>
          </View>
        </View>
      </View>

      <View
        style={[
          styles.itemsWrapper,
          {
            marginTop: dynamicStyles.sectionGap,
          },
        ]}
      >
        {order.items?.map((item: any, index: number) => {
          const ItemTypeIcon =
            Number(item.is_veg) === 1 ? (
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
            );

          return (
            <View
              key={`${item.item_id}-${index}`}
              style={[
                styles.itemRow,
                index === order.items.length - 1 && styles.lastItemRow,
              ]}
            >
              <View style={styles.itemLeft}>
                <View style={styles.itemTitleRow}>
                  <View style={styles.foodIcon}>{ItemTypeIcon}</View>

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
                  Qty {item.quantity} • ₹{item.item_price} each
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
          );
        })}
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
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#EAEFF5",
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
    marginBottom: 2,
  },

  headerLeft: {
    flex: 1,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },

  orderId: {
    color: "#6B7280",
    fontFamily: fontStyle.medium,
    letterSpacing: 0.2,
    flex: 1,
  },

  customerName: {
    color: "#111827",
    marginTop: 8,
    fontFamily: fontStyle.semiBold,
    lineHeight: lh(22),
  },

  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.sm,
    borderWidth: 0.7,
    alignSelf: "flex-start",
    alignItems: "center",
    justifyContent: "center",
  },

  statusChipText: {
    fontFamily: fontStyle.semiBold,
    letterSpacing: 0.2,
  },

  metaCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#EDF2F7",
    padding: 14,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  metaItem: {
    flex: 1,
  },

  metaDivider: {
    width: 1,
    height: 34,
    backgroundColor: "#E5E7EB",
    marginHorizontal: 12,
  },

  metaLabel: {
    color: "#6B7280",
    fontFamily: fontStyle.medium,
    marginBottom: 4,
  },

  metaValue: {
    color: "#111827",
    fontFamily: fontStyle.semiBold,
  },

  metaBottomRow: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  infoPill: {
    backgroundColor: "#FFF7ED",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },

  infoPillText: {
    color: "#EA580C",
    fontSize: fs(11),
    fontFamily: fontStyle.semiBold,
  },

  amountWrap: {
    alignItems: "flex-end",
  },

  totalLabel: {
    fontSize: fs(12),
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  totalAmount: {
    fontSize: fs(18),
    color: "#111827",
    fontFamily: fontStyle.bold,
    marginTop: 2,
  },

  itemsWrapper: {
    backgroundColor: "#FCFCFD",
    borderRadius: 18,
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

  foodIcon: {
    marginTop: 2,
    flexShrink: 0,
  },

  itemName: {
    flex: 1,
    color: "#111827",
    fontFamily: fontStyle.medium,
    lineHeight: lh(20),
  },

  itemSub: {
    color: "#6B7280",
    marginTop: 6,
    marginLeft: 24,
    fontFamily: fontStyle.medium,
  },

  itemPrice: {
    color: "#0F172A",
    fontFamily: fontStyle.semiBold,
    lineHeight: lh(20),
    textAlign: "right",
    minWidth: 64,
  },
});
