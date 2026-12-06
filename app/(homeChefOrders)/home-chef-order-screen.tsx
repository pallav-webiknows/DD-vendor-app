import React, { useEffect, useMemo, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  Switch,
  Image,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { getBranch, saveBranch } from "@/utils/storage";
import { Colors, fontStyle, Radius, Spacing } from "@/theme";
import { vendorOrderApi } from "@/api/orderFlow";
import { connectVendorSocket, disconnectSocket } from "@/service/socket";
import { useAuthStore } from "@/store/auth.store";
import { useHomeChefStore } from "@/store/homeChef.store";
import HomeChefOrderCard from "@/components/OrdersFlow/HomeChefOrderFlow/HomeOrderCard";
import { fs } from "@/utils/scale";

export default function HomeChefScreen() {
  const [branch, setBranch] = useState<any>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [activeTab, setActiveTab] = useState("newOrders");
  const [refreshing, setRefreshing] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  const { user } = useAuthStore();
  const { orders, loading, fetchOrders } = useHomeChefStore();

  /* ================= LOAD BRANCH ================= */

  useEffect(() => {
    const loadBranch = async () => {
      const storedBranch = await getBranch();

      if (storedBranch) {
        setBranch(storedBranch);

        setIsOnline(!!storedBranch.isOnline);

        if (storedBranch.isOnline && user?.id) {
          connectVendorSocket();
        }
      }
    };

    loadBranch();
  }, []);

  /* ================= ONLINE STATUS ================= */

  const MarkOnlineStatus = async (online: boolean) => {
    if (!branch?.id) return;
    try {
      setStatusLoading(true);

      await vendorOrderApi.setVendorOnlineStatus(online, branch.id);

      const updatedBranch = {
        ...branch,
        isOnline: online ? 1 : 0,
      };

      setBranch(updatedBranch);

      await saveBranch(updatedBranch);

      setIsOnline(online);

      if (online && user?.id) {
        connectVendorSocket();
      } else {
        disconnectSocket();
      }
    } catch (error) {
      console.log("Error updating online status:", error);
    } finally {
      setStatusLoading(false);
    }
  };

  /* ================= LOAD ORDERS ================= */

  const loadOrders = async () => {
    if (!branch?.id) return;

    try {
      await fetchOrders({
        branch_id: branch.id,
      });
    } catch (e) {
      console.log("loadOrders error", e);
    }
  };

  useEffect(() => {
    if (!isOnline || !branch?.id) return;

    loadOrders();
  }, [activeTab, isOnline, branch?.id]);

  const filteredOrders = useMemo(() => {
    switch (activeTab) {
      case "newOrders":
        return orders.filter((o) => o.order_status === "pending");

      case "preparing":
        return orders.filter((o) => o.order_status === "preparing");

      case "ready":
        return orders.filter((o) => o.order_status === "ready");

      case "delivery":
        return orders.filter((o) =>
          ["on_way", "picked_up"].includes(o.order_status),
        );

      default:
        return [];
    }
  }, [orders, activeTab]);

  /* ================= TABS ================= */
  const pendingCount = useMemo(
    () => orders.filter((o) => o.order_status === "pending").length,
    [orders],
  );

  const preparingCount = useMemo(
    () => orders.filter((o) => o.order_status === "preparing").length,
    [orders],
  );

  const readyCount = useMemo(
    () => orders.filter((o) => o.order_status === "ready").length,
    [orders],
  );

  const deliveryCount = useMemo(
    () =>
      orders.filter((o) => ["on_way", "picked_up"].includes(o.order_status))
        .length,
    [orders],
  );
  const tabs = [
    {
      key: "newOrders",
      label: "New Orders",
      count: pendingCount,
    },

    {
      key: "preparing",
      label: "Preparing",
      count: preparingCount,
    },

    {
      key: "ready",
      label: "Ready",
      count: readyCount,
    },

    {
      key: "delivery",
      label: "Delivery",
      count: deliveryCount,
    },
  ];

  /* ================= REFRESH ================= */

  const onRefresh = async () => {
    if (refreshing) return;

    try {
      setRefreshing(true);

      await loadOrders();
    } finally {
      setRefreshing(false);
    }
  };
  /* ================= UI ================= */

  return (
    <>
      {/* ONLINE OFFLINE */}
      <View style={styles.toggleContainer}>
        <Text
          style={[
            styles.onlineText,
            {
              color: isOnline ? "#2E7D32" : "#999",
            },
          ]}
        >
          {isOnline ? "Online" : "Offline"}
        </Text>

        <Switch
          value={isOnline}
          disabled={!branch || statusLoading}
          onValueChange={MarkOnlineStatus}
          trackColor={{
            false: "#ccc",
            true: "#A5D6A7",
          }}
          thumbColor={isOnline ? "#2E7D32" : "#f4f3f4"}
        />
      </View>

      {/* TABS */}
      <View style={{ height: 60 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContainer}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;

            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.8}
                style={[
                  styles.tab,

                  isActive && styles.activeTab,

                  tab.key === "pending" && styles.pendingTab,
                ]}
              >
                <Text
                  style={[styles.tabText, isActive && styles.activeTabText]}
                >
                  {tab.label}
                </Text>

                {tab.count > 0 && (
                  <View
                    style={[
                      styles.countPill,

                      isActive && styles.activeCountPill,
                    ]}
                  >
                    <Text style={styles.countText}>{tab.count}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* OFFLINE */}
      {!isOnline && (
        <View style={styles.content}>
          <Image
            source={require("@/assets/png/order_store_black.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.statusTitle}>You are Offline</Text>
          <Text style={styles.statusSub}>Go online to receive orders</Text>
        </View>
      )}

      {/* LOADING */}
      {isOnline && loading && (
        <View style={styles.content}>
          <ActivityIndicator size="large" color={Colors.darkGreen} />

          <Text style={{ marginTop: 10 }}>Loading orders...</Text>
        </View>
      )}
      {isOnline && !loading && (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => String(item.order_id)}
          renderItem={({ item }) => (
            <HomeChefOrderCard order={item} branchId={branch?.id} />
          )}
          ListEmptyComponent={
            <View style={styles.content}>
              <Image
                source={require("@/assets/png/order_store.png")}
                style={styles.image}
                resizeMode="contain"
              />
              <Text style={styles.statusTitle}>
                No {tabs.find((t) => t.key === activeTab)?.label}
              </Text>

              <Text style={styles.statusSub}>Pull down to refresh</Text>
            </View>
          }
          contentContainerStyle={{
            flexGrow: 1,
            padding: filteredOrders.length ? 16 : 0,
            paddingBottom: 100,
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.darkGreen]}
              tintColor={Colors.darkGreen}
            />
          }
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  toggleContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 16,
    marginTop: 12,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  statusTitle: {
    fontSize: fs(18),
    fontWeight: "600",
  },
  statusSub: {
    fontSize: fs(14),
    color: "#777",
    marginTop: 4,
  },
  carouselWrapper: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: Spacing.sm,
    borderRadius: 8,
    overflow: "hidden",
  },
  bannerImage: {
    width: "100%",
    height: "100%",
  },
  closeButton: {
    position: "absolute",
    right: 8,
    top: 8,
    zIndex: 10,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  closeText: {
    color: "#fff",
    fontWeight: "600",
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    // position: "absolute",
    // bottom: 10,
    width: "100%",
  },
  activeCountPill: {
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: Radius.round,
    backgroundColor: Colors.lightBackground,
    marginHorizontal: 4,
  },

  activeDot: {
    backgroundColor: Colors.darkGreen,
    width: 12,
    height: 12,
    borderRadius: Radius.round,
  },
  tabsContainer: {
    paddingHorizontal: 16,
    marginVertical: 8,
    alignItems: "center",
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    height: 42, // 🔥 better touch size
    paddingHorizontal: 16,

    borderRadius: 8,
    backgroundColor: "#F5F5F5",

    marginRight: 10,
  },

  activeTab: {
    backgroundColor: Colors.primary,
  },

  pendingTab: {
    backgroundColor: "#FFF1F1", // softer alert tone
  },

  disabledTab: {
    backgroundColor: "#E0E0E0",
    opacity: 0.6,
  },

  tabText: {
    fontSize: fs(14),
    color: Colors.textDark,
    fontFamily: fontStyle.medium,
  },

  activeTabText: {
    color: "#fff",
    fontFamily: fontStyle.semiBold,
  },

  disabledTabText: {
    color: "#9e9e9e",
  },

  /* 🔥 COUNT PILL (big improvement) */
  countPill: {
    marginLeft: 8,
    minWidth: 22,
    height: 22,

    borderRadius: Radius.round,
    backgroundColor: "rgba(29, 84, 7, 0.71)", // 20% opacity for softer look

    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    paddingVertical: 2,
  },

  countText: {
    color: "#ffffff",
    fontSize: fs(12),
    fontWeight: "600",
  },

  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  tabRow: {
    flexDirection: "row",
    padding: 10,
    justifyContent: "space-between",
  },

  meal: {
    fontSize: fs(12),
    fontWeight: "600",
    color: "#ff8800",
  },

  sub: {
    fontSize: fs(12),
    color: "#666",
  },

  scheduleBox: {
    marginTop: 8,
    padding: 8,
    backgroundColor: "#fff3cd",
    borderRadius: 8,
  },

  scheduleText: {
    fontSize: fs(12),
    fontWeight: "500",
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  time: {
    fontSize: fs(15),
    fontWeight: "700",
  },

  statusBadge: {
    backgroundColor: "#e6f4ea",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },

  statusText: {
    fontSize: fs(10),
    color: "#28a745",
    fontWeight: "600",
  },

  name: {
    marginTop: 6,
    fontSize: fs(15),
    fontWeight: "600",
  },

  address: {
    fontSize: fs(12),
    color: "#777",
  },

  mealBadge: {
    marginTop: 8,
    alignSelf: "flex-start",
    backgroundColor: "#fff3cd",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  mealText: {
    fontSize: fs(11),
    fontWeight: "600",
    color: "#856404",
  },

  itemsBox: {
    marginTop: 8,
    borderTopWidth: 0.5,
    borderTopColor: "#eee",
    paddingTop: 8,
  },

  item: {
    fontSize: fs(13),
    color: "#333",
  },

  more: {
    fontSize: fs(12),
    color: "#007bff",
    marginTop: 2,
  },

  footer: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  date: {
    fontSize: fs(12),
    color: "#666",
  },

  price: {
    fontSize: fs(14),
    fontWeight: "700",
  },

  paid: {
    fontSize: fs(10),
    color: "#28a745",
  },

  actions: {
    flexDirection: "row",
    gap: 8,
  },

  rejectBtn: {
    backgroundColor: "#f1f1f1",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  rejectText: {
    color: "red",
    fontSize: fs(12),
  },

  acceptBtn: {
    backgroundColor: "#28a745",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },

  acceptText: {
    color: "#fff",
    fontSize: fs(12),
    fontWeight: "600",
  },
  onlineText: {
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
  },

  badgeText: {
    fontSize: fs(11),
    color: "#2E7D32",
    fontFamily: fontStyle.semiBold,
  },
});
