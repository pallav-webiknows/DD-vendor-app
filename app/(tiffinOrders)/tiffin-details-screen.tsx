import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
  Pressable,
} from "react-native";
import React, { useEffect, useMemo, useState } from "react";
import moment from "moment";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { tiffinApi } from "@/api/tiffin.api";
import { getBranch } from "@/utils/storage";
import { Colors, fontStyle, Radius, Typography } from "@/theme";

// 🎨 COLORS
const COLORS = {
  bg: "#F7FAF8",
  card: "#FFFFFF",
  primary: "#22C55E",
  dark: "#166534",
  text: "#111827",
  subText: "#6B7280",
  border: "#E5E7EB",
};

// 🔥 Animated Pressable (micro interaction)
const AnimatedCard = ({ children, style }) => {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[style, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}
    >
      {children}
    </Pressable>
  );
};

const TiffinDetailsScreen = () => {
  const { orderId } = useLocalSearchParams();

  const [deliveries, setDeliveries] = useState([]);
  const [order, setOrder] = useState(null);
  const [totalDays, setTotalDays] = useState(0);
  const [branchId, setBranchId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    (async () => {
      const branch = await getBranch();
      setBranchId(branch?.id);
    })();
  }, []);

  useEffect(() => {
    if (!orderId || !branchId) return;
    fetchData();
  }, [orderId, branchId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(false);

      const res = await tiffinApi.getTiffinOrderDeliveries({
        user_tiffin_order_id: orderId,
        branch_id: branchId,
      });

      const response = res.data;

      setDeliveries(response.data || []);
      setOrder(response.order);
      setTotalDays(response.total_days);
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  // 🔹 Helpers
  const todayItem = deliveries.find((d) =>
    moment(d.delivery_date).isSame(moment(), "day"),
  );

  const nextPendingId = useMemo(() => {
    return deliveries.find((d) => d.status === "pending")?.id;
  }, [deliveries]);

  const remaining = deliveries.filter(
    (d) => !moment(d.delivery_date).isSame(moment(), "day"),
  );

  const deliveredCount = deliveries.filter(
    (d) => d.status === "delivered",
  ).length;

  const pendingCount = deliveries.filter(
    (d) => d.status === "pending" || d.status === "not_assigned",
  ).length;

  const assignedCount = deliveries.filter(
    (d) => d.status === "assigned" || d.status === "picked_up",
  ).length;

  const progress = totalDays > 0 ? (deliveredCount / totalDays) * 100 : 0;

  const getStatusUI = (status) => {
    switch (status) {
      case "delivered":
        return {
          label: "Delivered",
          icon: "checkmark-circle",
          color: "#16A34A",
        };
      case "assigned":
        return { label: "Assigned", icon: "person", color: "#F59E0B" };
      case "picked_up":
        return { label: "On the way", icon: "bicycle", color: "#0284C7" };
      default:
        return { label: "Pending", icon: "time", color: "#9CA3AF" };
    }
  };

  const callAgent = (phone) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`);
  };

  // ⏳ Loading
  if (loading) {
    return (
      <GradientScreen>
        <CommonHeader
          title="Subscription Details"
          onBackPress={() =>
            router.push("/(tiffinOrders)/tiffin-orders-screen")
          }
        />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </GradientScreen>
    );
  }

  // ❌ Error
  if (error) {
    return (
      <GradientScreen>
        <CommonHeader title="Subscription Details" />
        <View style={styles.center}>
          <Ionicons name="alert-circle" size={50} color="red" />
          <Text>Something went wrong</Text>
        </View>
      </GradientScreen>
    );
  }

  // 📭 Empty
  if (!deliveries.length) {
    return (
      <GradientScreen>
        <CommonHeader title="Subscription Details" />
        <View style={styles.center}>
          <Ionicons name="calendar-outline" size={50} color="#999" />
          <Text>No deliveries found</Text>
        </View>
      </GradientScreen>
    );
  }

  // 🔥 Today Card
  const renderToday = () => {
    if (!todayItem) return null;

    const status = getStatusUI(todayItem.status);

    return (
      <AnimatedCard style={styles.todayCard}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.todayTitle}>Today</Text>
            <Text style={styles.todayDate}>
              {moment(todayItem.delivery_date).format("DD MMM")}
            </Text>
          </View>

          <View style={styles.statusRow}>
            <Ionicons name={status.icon} size={18} color={status.color} />
            <Text style={{ color: status.color, marginLeft: 6 }}>
              {status.label}
            </Text>
          </View>
        </View>

        {!todayItem.delivery_agent ? (
          <View style={styles.pendingBox}>
            <Ionicons name="time-outline" size={18} color="#F59E0B" />

            <Text style={styles.pendingText}>
              Delivery partner not assigned yet
            </Text>
          </View>
        ) : (
          <View style={styles.agentBox}>
            <View>
              <Text style={styles.agentName}>
                {todayItem.delivery_agent.full_name}
              </Text>
              <Text style={styles.agentPhone}>
                {todayItem.delivery_agent.mobile_no}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.callBtn}
              onPress={() => callAgent(todayItem.delivery_agent.mobile_no)}
            >
              <Ionicons name="call" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
      </AnimatedCard>
    );
  };

  // 🔹 List Item
  const renderItem = ({ item }) => {
    const status = getStatusUI(item.status);
    const isNext = item.id === nextPendingId;

    return (
      <View style={styles.timelineRow}>
        <View style={styles.timelineLeft}>
          <View
            style={[
              styles.timelineDot,
              {
                backgroundColor: status.color,
              },
            ]}
          />

          <View style={styles.timelineLine} />
        </View>

        <AnimatedCard style={[styles.card, isNext && styles.highlight]}>
          <View>
            <Text style={styles.date}>
              {moment(item.delivery_date).format("DD MMM")}
            </Text>
            <Text style={styles.sub}>
              {moment(item.delivery_date).format("dddd")}
            </Text>
          </View>

          <View style={styles.statusRow}>
            <Ionicons name={status.icon} size={16} color={status.color} />
            <Text style={{ color: status.color, marginLeft: 6 }}>
              {status.label}
            </Text>
          </View>
        </AnimatedCard>
      </View>
    );
  };
  console.log(deliveries);
  return (
    <GradientScreen>
      <CommonHeader title="Subscription Details" />

      <View style={styles.container}>
        {order && (
          <View style={styles.subscriptionCard}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.subscriptionTitle}>
                  Active Subscription
                </Text>

                <Text style={styles.subscriptionDate}>
                  {moment(order.from_date).format("DD MMM")} -{" "}
                  {moment(order.to_date).format("DD MMM")}
                </Text>
              </View>

              <View style={styles.dayBadge}>
                <Text style={styles.dayBadgeText}>{totalDays} Days</Text>
              </View>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progress}%`,
                  },
                ]}
              />
            </View>

            <Text style={styles.progressText}>
              {deliveredCount} of {totalDays} deliveries completed
            </Text>
          </View>
        )}

        {renderToday()}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{deliveredCount}</Text>
            <Text style={styles.statLabel}>Delivered</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{assignedCount}</Text>
            <Text style={styles.statLabel}>In Progress</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>

        <Text style={styles.section}>Upcoming Deliveries</Text>

        <FlatList
          data={remaining}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      </View>
    </GradientScreen>
  );
};

export default TiffinDetailsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  header: {
    backgroundColor: COLORS.card,
    padding: 14,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 3,
  },

  title: {
    fontWeight: "700",
    color: COLORS.dark,
  },

  sub: {
    color: COLORS.subText,
  },

  days: {
    color: COLORS.primary,
    marginTop: 4,
  },

  todayCard: {
    backgroundColor: Colors.textLight,
    padding: 18,
    borderRadius: 18,
    marginBottom: 16,
    elevation: 4,
  },
  pendingBox: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    padding: 12,
    borderRadius: 12,
  },

  pendingText: {
    marginLeft: 8,
    color: "#92400E",
    fontFamily: fontStyle.medium,
  },
  todayTitle: {
    fontWeight: "700",
    fontSize: 15,
  },

  todayDate: {
    color: COLORS.subText,
  },

  agentBox: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#ECFDF5",
    padding: 12,
    borderRadius: 12,
  },

  agentName: {
    fontWeight: "600",
  },

  agentPhone: {
    fontSize: 12,
    color: COLORS.subText,
  },

  callBtn: {
    backgroundColor: COLORS.primary,
    padding: 10,
    borderRadius: 50,
  },

  section: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    marginBottom: 10,
    color: Colors.darkGreen,
    marginTop: 10,
  },

  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },

  highlight: {
    borderWidth: 2,
    borderColor: Colors.primary,
    backgroundColor: "#F0FDF4",
  },

  date: {
    fontWeight: "600",
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 50,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  subscriptionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E8F5E9",
  },
  subscriptionTitle: {
    fontSize: 18,
    fontFamily: fontStyle.semiBold,
    color: Colors.darkGreen,
  },

  subscriptionDate: {
    marginTop: 4,
    color: Colors.gray600,
  },

  dayBadge: {
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",

    paddingHorizontal: 14,
    height: 40,
    borderRadius: 20,

    justifyContent: "center",
    alignItems: "center",
  },

  dayBadgeText: {
    color: Colors.darkGreen,
    fontFamily: fontStyle.semiBold,
    fontSize: 13,
  },

  progressTrack: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 10,
    marginTop: 16,
  },

  progressFill: {
    height: 8,
    backgroundColor: Colors.primary,
    borderRadius: 10,
  },

  progressText: {
    marginTop: 8,
    color: Colors.gray600,
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingVertical: 16,
    borderRadius: 18,
    marginHorizontal: 4,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },

  statNumber: {
    fontSize: 24,
    fontFamily: fontStyle.bold,
    color: Colors.darkGreen,
  },

  statLabel: {
    marginTop: 4,
    fontSize: 12,
    color: "#64748B",
    fontFamily: fontStyle.medium,
  },

  timelineRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  timelineLeft: {
    alignItems: "center",
    marginRight: 12,
  },

  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },

  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#D1FAE5",
    minHeight: 80,
    marginTop: 2,
  },

  todaySubtitle: {
    marginTop: 8,
    color: Colors.gray600,
  },
});
