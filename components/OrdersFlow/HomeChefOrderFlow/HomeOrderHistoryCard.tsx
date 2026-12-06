import React from "react";
import {
  View,
  Text,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { FontAwesome6 } from "@expo/vector-icons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Colors, fontStyle, Radius } from "@/theme";
import { fs, lh } from "@/utils/scale";

type OrderItem = {
  id?: string | number;
  image?: string;
  name?: string;
  price?: number;
  qty?: number;
  total?: number;
  type?: string;
};

type Props = {
  bookingFor?: string;
  branchId?: number;
  createdAt?: string;
  customerName?: string;
  delivery?: {
    agentId?: number | null;
    assignedAt?: string | null;
    deliveredAt?: string | null;
    pickedUpAt?: string | null;
  };
  delivery_date?: string;
  delivery_time?: string;
  formattedTime?: string;
  isAccepted?: string | null;
  items?: OrderItem[];
  meal_type?: string;
  orderId?: string | number;
  payment?: {
    mode?: string;
    paid?: boolean;
    total?: number;
    vendorAmount?: number;
  };
  preparationTime?: number;
  status?: string | null;
  vendorOrderId?: number;
};

const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    bg: string;
    text: string;
    border: string;
    icon: keyof typeof Ionicons.glyphMap;
  }
> = {
  delivered: {
    label: "Delivered",
    bg: "#ECFDF5",
    text: "#15803D",
    border: "#BBF7D0",
    icon: "checkmark-circle",
  },
  rejected: {
    label: "Rejected",
    bg: "#ffc8c5",
    text: "#eb1000",
    border: "#ff0000",
    icon: "close-circle",
  },
  cancelled: {
    label: "Cancelled",
    bg: "#FEF2F2",
    text: "#DC2626",
    border: "#FECACA",
    icon: "ban",
  },
};

const formatDate = (dateString?: string) => {
  if (!dateString) return "--";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
};

const formatDateTime = (dateString?: string) => {
  if (!dateString) return "--";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
};

const normalizeTime = (time?: string) => {
  if (!time) return "--";
  return time.replace(/–/g, " - ").trim();
};

const getResolvedStatus = (order: Props) => {
  const status = (order.status || "").toLowerCase();
  const acceptedState = (order.isAccepted || "").toLowerCase();

  if (status === "delivered") return "delivered";
  if (acceptedState === "rejected") return "rejected";
  if (status === "cancelled" || status === "canceled") return "cancelled";

  return "delivered";
};

const getItemSummary = (items?: OrderItem[]) => {
  if (!items?.length) return "No items";
  if (items.length === 1) {
    return `${items[0]?.name} x${items[0]?.qty}`;
  }
  return `${items[0]?.name} +${items.length - 1} more`;
};

const getTotalQty = (items?: OrderItem[]) => {
  if (!items?.length) return 0;
  return items.reduce((sum, item) => sum + Number(item?.qty || 0), 0);
};

const getAmount = (order: Props) => {
  if (order.payment?.total) return order.payment.total;
  return (order.items || []).reduce(
    (sum, item) => sum + Number(item?.total || 0),
    0,
  );
};

const formatPaymentMode = (mode?: string) => {
  if (!mode) return "--";
  if (mode.toLowerCase() === "cod") return "COD";
  return mode.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
};

const formatPaymentStatus = (paid?: boolean) => {
  return paid ? "Paid" : "Pending";
};

const HomeOrderHistoryCard = (order: Props) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const resolvedStatus = getResolvedStatus(order);
  const statusConfig = STATUS_CONFIG[resolvedStatus];
  const items = order.items || [];
  const totalQty = getTotalQty(items);
  const totalAmount = getAmount(order);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.leftHeader}>
          <Text style={styles.orderId}>Order #{order.orderId || "--"}</Text>
          <Text
            style={[
              styles.customerName,
              { fontSize: fs(isTablet ? 18 : 16) },
            ]}
            numberOfLines={1}
          >
            {order.customerName || "Customer"}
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
          <Ionicons
            name={statusConfig.icon}
            size={13}
            color={statusConfig.text}
          />
          <Text style={[styles.statusText, { color: statusConfig.text }]}>
            {statusConfig.label}
          </Text>
        </View>
      </View>

      <View style={styles.metaCard}>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <View style={styles.metaTextWrap}>
              <Text style={styles.metaLabel}>Delivery Date</Text>
              <Text style={styles.metaValue} numberOfLines={1}>
                {formatDate(order.delivery_date)}
              </Text>
            </View>
          </View>

          <View style={styles.metaDivider} />

          <View style={styles.metaItem}>
            <View style={styles.metaTextWrap}>
              <Text style={styles.metaLabel}>Time Slot</Text>
              <Text style={styles.metaValue} numberOfLines={1}>
                {normalizeTime(order.delivery_time)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.metaBottomRow}>
          <View style={styles.inlineMeta}>
            <Text style={styles.inlineMetaText}>
              Created {order.formattedTime || formatDateTime(order.createdAt)}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.bottomGrid}>
        <View style={styles.infoBlock}>
          <Text style={styles.label}>Meal Type</Text>
          <View style={styles.mealChip}>
            <Text style={styles.mealChipText}>{order.meal_type || "Meal"}</Text>
          </View>
        </View>

        <View style={styles.infoBlock}>
          <Text style={styles.label}>Payment</Text>
          <Text style={styles.smallValue}>
            {formatPaymentMode(order.payment?.mode)}
          </Text>
        </View>

        <View style={styles.infoBlock}>
          <Text style={styles.label}>Payment Status</Text>
          <Text
            style={[
              styles.smallValue,
              { color: order.payment?.paid ? "#15803D" : "#D97706" },
            ]}
          >
            {formatPaymentStatus(order.payment?.paid)}
          </Text>
        </View>
      </View>
      <View style={styles.middleBox}>
        <View style={styles.sectionTop}>
          <View style={styles.sectionLeft}>
            <Text style={styles.label}>Items</Text>
            <Text style={styles.value} numberOfLines={2}>
              {getItemSummary(items)}
            </Text>
          </View>

          <View style={styles.qtyPill}>
            <Text style={styles.qtyPillText}>{totalQty} pcs</Text>
          </View>
        </View>

        {!!items.length && (
          <View style={styles.itemsPreviewWrap}>
            {items.slice(0, 3).map((item, index) => (
              <View
                key={String(item.id || index)}
                style={[
                  styles.itemPreviewRow,
                  index === Math.min(items.length, 3) - 1 &&
                    styles.lastPreviewRow,
                ]}
              >
                <View style={styles.itemNameRow}>
                  {item.type === "veg" ? (
                    <MaterialCommunityIcons
                      name="square-circle"
                      size={14}
                      color="#16A34A"
                    />
                  ) : (
                    <FontAwesome6
                      name="caret-square-up"
                      size={14}
                      color="#DC2626"
                    />
                  )}
                  <Text style={styles.itemPreviewName} numberOfLines={1}>
                    {item.name}
                  </Text>
                </View>

                <Text style={styles.itemPreviewMeta}>
                  x{item.qty} • ₹{item.total}
                </Text>
              </View>
            ))}

            {items.length > 3 && (
              <Text style={styles.moreItemsText}>
                +{items.length - 3} more items
              </Text>
            )}
          </View>
        )}

        <View style={styles.divider} />
        <View style={[styles.totalBox]}>
          <Text
            style={[
              styles.label,
              { fontFamily: fontStyle.semiBold, fontSize: fs(16) },
            ]}
          >
            Grand Total
          </Text>
          <Text style={styles.totalAmount}>₹{totalAmount}</Text>
        </View>
      </View>
    </View>
  );
};

export default HomeOrderHistoryCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E8EEF5",
    ...Platform.select({
      ios: {
        shadowColor: "#0F172A",
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
      },
      android: {
        elevation: 3,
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
    fontSize: fs(12),
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  customerName: {
    marginTop: 5,
    color: "#111827",
    fontFamily: fontStyle.semiBold,
  },

  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    borderWidth: 0.7,
    maxWidth: "46%",
  },

  statusText: {
    fontSize: fs(11),
    fontFamily: fontStyle.semiBold,
  },

  metaCard: {
    marginTop: 14,
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    padding: 12,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  metaItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  metaIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },

  metaTextWrap: {
    flex: 1,
  },

  metaLabel: {
    fontSize: fs(11),
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  metaValue: {
    marginTop: 2,
    fontSize: fs(13),
    color: "#111827",
    fontFamily: fontStyle.semiBold,
  },

  metaDivider: {
    width: 1,
    alignSelf: "stretch",
    backgroundColor: "#E5E7EB",
    marginHorizontal: 10,
  },

  metaBottomRow: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },

  inlineMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  inlineMetaText: {
    fontSize: fs(12),
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  middleBox: {
    marginTop: 14,
    backgroundColor: "#FCFCFD",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },

  sectionTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },

  sectionLeft: {
    flex: 1,
  },

  label: {
    fontSize: fs(11),
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  value: {
    marginTop: 4,
    fontSize: fs(14),
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    lineHeight: lh(20),
  },

  qtyPill: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },

  qtyPillText: {
    fontSize: fs(11),
    color: "#4338CA",
    fontFamily: fontStyle.semiBold,
  },

  itemsPreviewWrap: {
    marginTop: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 6,
    borderColor: "#EEF2F7",
    paddingHorizontal: 10,
  },

  itemPreviewRow: {
    paddingVertical: 4,
    marginHorizontal: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 2,
  },

  lastPreviewRow: {
    borderBottomWidth: 0,
  },

  itemNameRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingRight: 8,
  },

  foodDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },

  itemPreviewName: {
    flex: 1,
    fontSize: fs(13),
    color: "#111827",
    fontFamily: fontStyle.medium,
  },

  itemPreviewMeta: {
    fontSize: fs(12),
    color: "#6B7280",
    fontFamily: fontStyle.semiBold,
  },

  moreItemsText: {
    paddingTop: 4,
    paddingBottom: 10,
    fontSize: fs(12),
    color: Colors.darkGreen,
    fontFamily: fontStyle.semiBold,
  },

  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 12,
  },

  bottomGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    flexWrap: "wrap",
    marginVertical: 8,
    marginHorizontal: 2,
    backgroundColor: "#FCFCFD",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },

  infoBlock: {
    flexDirection: "column",
  },

  mealChip: {
    marginTop: 6,
    alignSelf: "flex-start",
    backgroundColor: "#FFF7ED",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },

  mealChipText: {
    fontSize: fs(11),
    color: "#EA580C",
    fontFamily: fontStyle.semiBold,
  },

  smallValue: {
    marginTop: 4,
    fontSize: fs(13),
    color: "#111827",
    fontFamily: fontStyle.semiBold,
  },

  totalBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalAmount: {
    fontSize: fs(20),
    color: "#111827",
    fontFamily: fontStyle.bold,
    textAlign: "right",
  },
});
