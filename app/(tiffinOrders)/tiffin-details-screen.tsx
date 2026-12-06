import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
  Pressable,
  RefreshControl,
  useWindowDimensions,
} from "react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import moment from "moment";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { tiffinApi } from "@/api/tiffin.api";
import { getBranch } from "@/utils/storage";
import { Colors, fontStyle, Typography } from "@/theme";
import { fs, lh } from "@/utils/scale";

const UI = {
  primary: "#22C55E",
  primaryDark: "#166534",
  primarySoft: "#ECFDF3",
  bg: "#F4F8F4",
  card: "#FFFFFF",
  text: "#111827",
  textSoft: "#6B7280",
  border: "#E5ECE7",
  line: "#D6F5DF",
  warning: "#F59E0B",
  warningSoft: "#FFF7E8",
  info: "#0284C7",
  infoSoft: "#EAF6FF",
  success: "#16A34A",
  successSoft: "#ECFDF3",
  muted: "#9CA3AF",
  mutedSoft: "#F3F4F6",
  danger: "#EF4444",
};

const CARD_RADIUS = 14;
const SMALL_RADIUS = 10;

const AnimatedCard = ({ children, style, onPress, disabled = false }) => {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        style,
        {
          transform: [{ scale: pressed ? 0.985 : 1 }],
          opacity: pressed ? 0.96 : 1,
        },
      ]}
    >
      {children}
    </Pressable>
  );
};

const TiffinDetailsScreen = () => {
  const { orderId } = useLocalSearchParams();
  const { width } = useWindowDimensions();
  const isSmallDevice = width < 380;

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
      setBranchId(branch?.id || null);
    })();
  }, []);

  const fetchData = useCallback(async () => {
    if (!orderId || !branchId) return;

    try {
      setLoading(true);
      setError(false);

      const res = await tiffinApi.getTiffinOrderDeliveries({
        user_tiffin_order_id: orderId,
        branch_id: branchId,
      });

      const response = res?.data || {};

      setDeliveries(Array.isArray(response?.data) ? response.data : []);
      setOrder(response?.order || null);
      setTotalDays(Number(response?.total_days || 0));
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [branchId, orderId]);

  useEffect(() => {
    if (!orderId || !branchId) return;
    fetchData();
  }, [orderId, branchId, fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const today = moment();

  const todayItem = useMemo(() => {
    return deliveries.find((d) => moment(d.delivery_date).isSame(today, "day"));
  }, [deliveries]);

  const nextPendingId = useMemo(() => {
    return deliveries.find(
      (d) => d.status === "pending" || d.status === "not_assigned",
    )?.id;
  }, [deliveries]);

  const remaining = useMemo(() => {
    return deliveries.filter(
      (d) => !moment(d.delivery_date).isSame(today, "day"),
    );
  }, [deliveries]);

  const deliveredCount = useMemo(() => {
    return deliveries.filter((d) => d.status === "delivered").length;
  }, [deliveries]);

  const pendingCount = useMemo(() => {
    return deliveries.filter(
      (d) => d.status === "pending" || d.status === "not_assigned",
    ).length;
  }, [deliveries]);

  const assignedCount = useMemo(() => {
    return deliveries.filter(
      (d) => d.status === "assigned" || d.status === "picked_up",
    ).length;
  }, [deliveries]);

  const progress = useMemo(() => {
    return totalDays > 0
      ? Math.min((deliveredCount / totalDays) * 100, 100)
      : 0;
  }, [deliveredCount, totalDays]);

  const getStatusUI = (status) => {
    switch (status) {
      case "delivered":
        return {
          label: "Delivered",
          icon: "checkmark-circle",
          color: UI.success,
          soft: UI.successSoft,
        };
      case "assigned":
        return {
          label: "Assigned",
          icon: "person-circle",
          color: UI.warning,
          soft: UI.warningSoft,
        };
      case "picked_up":
        return {
          label: "On the way",
          icon: "bicycle",
          color: UI.info,
          soft: UI.infoSoft,
        };
      case "not_assigned":
        return {
          label: "Not assigned",
          icon: "hourglass-outline",
          color: UI.muted,
          soft: UI.mutedSoft,
        };
      default:
        return {
          label: "Pending",
          icon: "time-outline",
          color: UI.muted,
          soft: UI.mutedSoft,
        };
    }
  };

  const callAgent = async (phone) => {
    if (!phone) return;
    const url = `tel:${phone}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      Linking.openURL(url);
    }
  };

  const renderHeader = () => {
    return (
      <>
        {order && (
          <View style={styles.heroCard}>
            <View style={styles.heroTopRow}>
              <View style={styles.heroTitleWrap}>
                <View style={styles.heroIconBox}>
                  <Ionicons
                    name="calendar-clear-outline"
                    size={18}
                    color={UI.primaryDark}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.heroTitle}>Subscription Overview</Text>
                  <Text style={styles.heroDate}>
                    {moment(order.from_date).format("DD MMM")} -{" "}
                    {moment(order.to_date).format("DD MMM")}
                  </Text>
                </View>
              </View>

              <View style={styles.daysBadge}>
                <Text style={styles.daysBadgeNumber}>{totalDays}</Text>
                <Text style={styles.daysBadgeLabel}>Days</Text>
              </View>
            </View>

            <View style={styles.progressWrap}>
              <View style={styles.progressTrack}>
                <View
                  style={[styles.progressFill, { width: `${progress}%` }]}
                />
              </View>
              <Text style={styles.progressText}>
                {deliveredCount} of {totalDays} deliveries completed
              </Text>
            </View>
          </View>
        )}

        {todayItem && (
          <View style={styles.todayWrapper}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Today’s Delivery</Text>
              <Text style={styles.sectionHint}>
                {moment(todayItem.delivery_date).format("dddd, DD MMM")}
              </Text>
            </View>

            <AnimatedCard style={styles.todayCard}>
              <View style={styles.todayTopRow}>
                <View>
                  <Text style={styles.todayLabel}>Current status</Text>
                  <Text style={styles.todayValue}>
                    {getStatusUI(todayItem.status).label}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusChip,
                    { backgroundColor: getStatusUI(todayItem.status).soft },
                  ]}
                >
                  <Ionicons
                    name={getStatusUI(todayItem.status).icon}
                    size={14}
                    color={getStatusUI(todayItem.status).color}
                  />
                  <Text
                    style={[
                      styles.statusChipText,
                      { color: getStatusUI(todayItem.status).color },
                    ]}
                  >
                    {getStatusUI(todayItem.status).label}
                  </Text>
                </View>
              </View>

              {!todayItem.delivery_agent ? (
                <View style={styles.pendingPanel}>
                  <View style={styles.inlineIconBadge}>
                    <Ionicons
                      name="time-outline"
                      size={16}
                      color={UI.warning}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.panelTitle}>Waiting for agent</Text>
                    <Text style={styles.panelSubText}>
                      Delivery partner has not been assigned yet.
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={styles.agentPanel}>
                  <View style={styles.agentAvatar}>
                    <Ionicons
                      name="person-outline"
                      size={18}
                      color={UI.primaryDark}
                    />
                  </View>

                  <View style={styles.agentContent}>
                    <Text style={styles.agentLabel}>
                      Assigned delivery partner
                    </Text>
                    <Text style={styles.agentName}>
                      {todayItem.delivery_agent.full_name}
                    </Text>
                    <Text style={styles.agentPhone}>
                      {todayItem.delivery_agent.mobile_no}
                    </Text>
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.9}
                    style={styles.callBtn}
                    onPress={() =>
                      callAgent(todayItem.delivery_agent.mobile_no)
                    }
                  >
                    <Ionicons name="call-outline" size={18} color="#fff" />
                  </TouchableOpacity>
                </View>
              )}
            </AnimatedCard>
          </View>
        )}

        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Delivery Snapshot</Text>
        </View>

        <View style={[styles.statsRow, isSmallDevice && styles.statsRowSmall]}>
          <View
            style={[styles.statCard, isSmallDevice && styles.statCardSmall]}
          >
            <View
              style={[styles.statIconWrap, { backgroundColor: UI.successSoft }]}
            >
              <Ionicons
                name="checkmark-done-outline"
                size={16}
                color={UI.success}
              />
            </View>
            <Text style={styles.statNumber}>{deliveredCount}</Text>
            <Text style={styles.statLabel}>Delivered</Text>
          </View>

          <View
            style={[styles.statCard, isSmallDevice && styles.statCardSmall]}
          >
            <View
              style={[styles.statIconWrap, { backgroundColor: UI.infoSoft }]}
            >
              <Ionicons name="bicycle-outline" size={16} color={UI.info} />
            </View>
            <Text style={styles.statNumber}>{assignedCount}</Text>
            <Text style={styles.statLabel}>In Progress</Text>
          </View>

          <View
            style={[styles.statCard, isSmallDevice && styles.statCardSmall]}
          >
            <View
              style={[styles.statIconWrap, { backgroundColor: UI.warningSoft }]}
            >
              <Ionicons name="time-outline" size={16} color={UI.warning} />
            </View>
            <Text style={styles.statNumber}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>

        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Upcoming Deliveries</Text>
          <Text style={styles.sectionHint}>{remaining.length} entries</Text>
        </View>

        {!remaining.length && (
          <View style={styles.emptyTimelineCard}>
            <Ionicons
              name="checkmark-circle-outline"
              size={20}
              color={UI.success}
            />
            <Text style={styles.emptyTimelineText}>
              No upcoming deliveries remaining.
            </Text>
          </View>
        )}
      </>
    );
  };

  const renderItem = ({ item, index }) => {
    const status = getStatusUI(item.status);
    const isNext = item.id === nextPendingId;
    const isLast = index === remaining.length - 1;

    return (
      <View style={styles.timelineRow}>
        <View style={styles.timelineRail}>
          <View
            style={[
              styles.timelineDot,
              {
                backgroundColor: Colors.primary,
                borderColor: Colors.lightBackground,
              },
            ]}
          />
          {!isLast && <View style={styles.timelineLine} />}
        </View>

        <AnimatedCard style={[styles.deliveryCard, isNext && styles.nextCard]}>
          <View style={styles.deliveryTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.deliveryDate}>
                {moment(item.delivery_date).format("DD MMM")}
              </Text>
              <Text style={styles.deliveryDay}>
                {moment(item.delivery_date).format("dddd")}
              </Text>
            </View>

            <View style={[styles.statusChip, { backgroundColor: status.soft }]}>
              <Ionicons name={status.icon} size={14} color={status.color} />
              <Text style={[styles.statusChipText, { color: status.color }]}>
                {status.label}
              </Text>
            </View>
          </View>

          {isNext && (
            <View style={styles.nextBadgeRow}>
              <View style={styles.nextBadge}>
                <Ionicons
                  name="sparkles-outline"
                  size={12}
                  color={UI.primaryDark}
                />
                <Text style={styles.nextBadgeText}>
                  Next actionable delivery
                </Text>
              </View>
            </View>
          )}
        </AnimatedCard>
      </View>
    );
  };

  if (loading) {
    return (
      <GradientScreen>
        <CommonHeader
          title="Subscription Details"
          onBackPress={() => router.replace("/(tabs)/orders")}
        />
        <View style={styles.center}>
          <View style={styles.loaderCard}>
            <ActivityIndicator size="large" color={UI.primary} />
            <Text style={styles.loaderText}>Loading delivery details...</Text>
          </View>
        </View>
      </GradientScreen>
    );
  }

  if (error) {
    return (
      <GradientScreen>
        <CommonHeader
          title="Subscription Details"
          onBackPress={() =>
            router.push("/(tiffinOrders)/tiffin-orders-screen")
          }
        />
        <View style={styles.center}>
          <View style={styles.stateCard}>
            <Ionicons name="alert-circle-outline" size={42} color={UI.danger} />
            <Text style={styles.stateTitle}>Something went wrong</Text>
            <Text style={styles.stateSub}>
              We could not load the delivery status right now.
            </Text>
            <TouchableOpacity style={styles.retryBtn} onPress={fetchData}>
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </View>
      </GradientScreen>
    );
  }

  if (!deliveries.length) {
    return (
      <GradientScreen>
        <CommonHeader
          title="Subscription Details"
          onBackPress={() =>
            router.push("/(tiffinOrders)/tiffin-orders-screen")
          }
        />
        <View style={styles.center}>
          <View style={styles.stateCard}>
            <Ionicons name="calendar-outline" size={42} color={UI.muted} />
            <Text style={styles.stateTitle}>No deliveries found</Text>
            <Text style={styles.stateSub}>
              This subscription does not have delivery entries yet.
            </Text>
          </View>
        </View>
      </GradientScreen>
    );
  }

  return (
    <GradientScreen>
      <CommonHeader
        title="Subscription Details"
        onBackPress={() => router.push("/(tiffinOrders)/tiffin-orders-screen")}
      />

      <FlatList
        data={remaining}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={UI.primary}
            colors={[UI.primary]}
          />
        }
        removeClippedSubviews
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={10}
      />
    </GradientScreen>
  );
};

export default TiffinDetailsScreen;

const styles = StyleSheet.create({
  listContent: {
    padding: 16,
    paddingBottom: 28,
    flexGrow: 1,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  loaderCard: {
    backgroundColor: UI.card,
    paddingVertical: 22,
    paddingHorizontal: 24,
    borderRadius: CARD_RADIUS,
    alignItems: "center",
    borderWidth: 1,
    borderColor: UI.border,
    minWidth: 220,
  },

  loaderText: {
    marginTop: 12,
    color: UI.textSoft,
    fontSize: fs(13),
    fontFamily: fontStyle.medium,
  },

  stateCard: {
    width: "100%",
    maxWidth: 320,
    backgroundColor: UI.card,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: UI.border,
    padding: 22,
    alignItems: "center",
  },

  stateTitle: {
    marginTop: 12,
    fontSize: fs(18),
    color: UI.text,
    fontFamily: fontStyle.semiBold,
    textAlign: "center",
  },

  stateSub: {
    marginTop: 6,
    color: UI.textSoft,
    textAlign: "center",
    lineHeight: lh(20),
    fontFamily: fontStyle.medium,
  },

  retryBtn: {
    marginTop: 16,
    backgroundColor: UI.primary,
    paddingHorizontal: 18,
    height: 42,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  retryBtnText: {
    color: "#fff",
    fontFamily: fontStyle.semiBold,
    fontSize: fs(14),
  },

  heroCard: {
    backgroundColor: UI.card,
    borderRadius: CARD_RADIUS,
    padding: 16,
    borderWidth: 1,
    borderColor: "#DFF3E5",
    marginBottom: 14,
  },

  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  heroTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    paddingRight: 12,
  },

  heroIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: UI.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  heroTitle: {
    color: UI.text,
    fontSize: fs(17),
    fontFamily: fontStyle.semiBold,
  },

  heroDate: {
    marginTop: 4,
    color: UI.textSoft,
    fontSize: fs(13),
    fontFamily: fontStyle.medium,
  },

  daysBadge: {
    minWidth: 64,
    height: 58,
    borderRadius: 12,
    backgroundColor: UI.primarySoft,
    borderWidth: 1,
    borderColor: "#CCF1D7",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },

  daysBadgeNumber: {
    color: UI.primaryDark,
    fontSize: fs(18),
    fontFamily: fontStyle.bold,
  },

  daysBadgeLabel: {
    color: UI.primaryDark,
    fontSize: fs(11),
    fontFamily: fontStyle.medium,
    marginTop: 1,
  },

  progressWrap: {
    marginTop: 16,
  },

  progressTrack: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 999,
    overflow: "hidden",
  },

  progressFill: {
    height: 8,
    backgroundColor: UI.primary,
    borderRadius: 999,
  },

  progressText: {
    marginTop: 8,
    color: UI.textSoft,
    fontSize: fs(12.5),
    fontFamily: fontStyle.medium,
  },

  todayWrapper: {
    marginBottom: 14,
  },

  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 4,
  },

  sectionTitle: {
    color: UI.primaryDark,
    fontSize: fs(16),
    fontFamily: fontStyle.semiBold,
  },

  sectionHint: {
    color: UI.textSoft,
    fontSize: fs(12),
    fontFamily: fontStyle.medium,
  },

  todayCard: {
    backgroundColor: UI.card,
    borderRadius: CARD_RADIUS,
    padding: 16,
    borderWidth: 1,
    borderColor: UI.border,
  },

  todayTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  todayLabel: {
    color: UI.textSoft,
    fontSize: fs(12),
    fontFamily: fontStyle.medium,
  },

  todayValue: {
    marginTop: 4,
    color: UI.text,
    fontSize: fs(18),
    fontFamily: fontStyle.semiBold,
  },

  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },

  statusChipText: {
    marginLeft: 6,
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
  },

  pendingPanel: {
    marginTop: 16,
    borderRadius: SMALL_RADIUS,
    padding: 12,
    backgroundColor: UI.warningSoft,
    borderWidth: 1,
    borderColor: "#F7E2B1",
    flexDirection: "row",
    alignItems: "center",
  },

  inlineIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#FFF1CC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  panelTitle: {
    color: "#8A5A00",
    fontSize: fs(13.5),
    fontFamily: fontStyle.semiBold,
  },

  panelSubText: {
    marginTop: 2,
    color: "#9A6A0A",
    fontSize: fs(12),
    fontFamily: fontStyle.medium,
  },

  agentPanel: {
    marginTop: 16,
    borderRadius: SMALL_RADIUS,
    padding: 12,
    backgroundColor: UI.primarySoft,
    borderWidth: 1,
    borderColor: "#D7F2E0",
    flexDirection: "row",
    alignItems: "center",
  },

  agentAvatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#DDF8E7",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  agentContent: {
    flex: 1,
    paddingRight: 10,
  },

  agentLabel: {
    color: UI.textSoft,
    fontSize: fs(11.5),
    fontFamily: fontStyle.medium,
  },

  agentName: {
    marginTop: 2,
    color: UI.text,
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
  },

  agentPhone: {
    marginTop: 2,
    color: UI.textSoft,
    fontSize: fs(12),
    fontFamily: fontStyle.medium,
  },

  callBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: UI.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  statsRow: {
    flexDirection: "row",
    marginBottom: 14,
    marginHorizontal: -4,
  },

  statsRowSmall: {
    marginHorizontal: -3,
  },

  statCard: {
    flex: 1,
    backgroundColor: UI.card,
    borderRadius: CARD_RADIUS,
    paddingVertical: 14,
    paddingHorizontal: 10,
    marginHorizontal: 4,
    alignItems: "center",
    borderWidth: 1,
    borderColor: UI.border,
  },

  statCardSmall: {
    marginHorizontal: 3,
    paddingHorizontal: 8,
  },

  statIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  statNumber: {
    fontSize: fs(22),
    color: UI.primaryDark,
    fontFamily: fontStyle.bold,
  },

  statLabel: {
    marginTop: 4,
    fontSize: fs(11.5),
    color: UI.textSoft,
    textAlign: "center",
    fontFamily: fontStyle.medium,
  },

  emptyTimelineCard: {
    backgroundColor: UI.card,
    borderWidth: 1,
    borderColor: UI.border,
    borderRadius: CARD_RADIUS,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  emptyTimelineText: {
    marginLeft: 10,
    color: UI.textSoft,
    fontSize: fs(13),
    fontFamily: fontStyle.medium,
  },

  timelineRow: {
    flexDirection: "row",
    alignItems: "stretch",
  },

  timelineRail: {
    width: 24,
    alignItems: "center",
    paddingTop: 10,
  },

  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 999,
    borderWidth: 3,
    zIndex: 2,
  },

  timelineLine: {
    width: 4,
    flex: 1,
    backgroundColor: Colors.green200,
    marginTop: 4,
    minHeight: 72,
  },

  deliveryCard: {
    flex: 1,
    backgroundColor: UI.card,
    borderRadius: CARD_RADIUS,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: UI.border,
  },

  nextCard: {
    borderColor: "#B9EBC8",
    backgroundColor: "#FBFFFC",
  },

  deliveryTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  deliveryDate: {
    color: UI.text,
    fontSize: fs(15),
    fontFamily: fontStyle.semiBold,
  },

  deliveryDay: {
    marginTop: 3,
    color: UI.textSoft,
    fontSize: fs(12),
    fontFamily: fontStyle.medium,
  },

  nextBadgeRow: {
    marginTop: 12,
  },

  nextBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: UI.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  nextBadgeText: {
    marginLeft: 5,
    color: UI.primaryDark,
    fontSize: fs(11.5),
    fontFamily: fontStyle.semiBold,
  },
});
