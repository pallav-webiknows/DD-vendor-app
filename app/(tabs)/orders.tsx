import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Switch,
  Image,
  TouchableOpacity,
  useWindowDimensions,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import Carousel from "react-native-reanimated-carousel";
import OrderItemCard from "@/components/OrdersFlow/OrderItemCard";
import { getBranch, saveBranch } from "@/utils/storage";
import { Colors, fontStyle, Radius, Spacing } from "@/theme";
import { router } from "expo-router";
import { vendorOrderApi } from "@/api/orderFlow"; // adjust path if needed
import { useOrderStore } from "@/store/orderStore";
import { connectVendorSocket, disconnectVendorSocket } from "@/service/socket";
import { useAuthStore } from "@/store/auth.store";

const menuItems = [
  {
    label: "Order History",
    icon: "receipt-outline",
    onPress: () => router.push("/(orders)/order-history"),
  },
  {
    label: "Scheduled Order",
    icon: "time-outline",
    onPress: () => router.push("/(orders)/catering-orders"),
  },
  {
    label: "Subscription Orders",
    icon: "repeat-outline",
    onPress: () => router.push("/(orders)/tiffin-orders"),
  },
  {
    label: "Help & Support",
    icon: "help-circle-outline",
  },
];

const banners = [
  { id: "1", image: require("@/assets/png/order_banner.png") },
  { id: "2", image: require("@/assets/png/order_banner.png") },
  { id: "3", image: require("@/assets/png/order_banner.png") },
];

export default function Orders() {
  const [branch, setBranch] = useState<any>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "preparing" | "ready" | "picked_up"
  >("preparing");

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const { width } = useWindowDimensions();
  const orders = useOrderStore((s) => s.orders);
  const hydrateOrders = useOrderStore((s) => s.hydrateOrders);
  const { user } = useAuthStore();
  // ================================
  // FETCH ALL ORDERS (ALL STATUS)
  // ================================
  const fetchOrders = async (isRefresh = false) => {
    if (!branch?.id) return;

    try {
      if (!isRefresh) setLoading(true);

      const response = await vendorOrderApi.getVendorOrderStatus({
        branch_id: branch.id,
      });

      if (response.data.success) {
        hydrateOrders(response?.data?.data || []);
      }
    } catch (error) {
      console.log("Order fetch error", error);
    } finally {
      if (!isRefresh) setLoading(false);
      setRefreshing(false);
    }
  };
  useEffect(() => {
    const loadBranch = async () => {
      const storedBranch = await getBranch();
      if (storedBranch) {
        setBranch(storedBranch);
        setIsOnline(!!storedBranch.isOnline);
        if (storedBranch.isOnline && user?.id) {
          connectVendorSocket(String(user!.id), String(storedBranch.id));
        }
      }
    };

    loadBranch();
  }, []);

  // ================================
  // FILTER BY ACTIVE TAB
  // ================================

  const MarkOnlineStatus = async (online: boolean) => {
    if (!branch?.id) return;

    try {
      setLoading(true);

      await vendorOrderApi.setVendorOnlineStatus(online, branch.id);

      const updatedBranch = {
        ...branch,
        isOnline: online ? 1 : 0,
      };

      setBranch(updatedBranch);
      await saveBranch(updatedBranch);
      setIsOnline(online);

      if (online && user?.id) {
        console.log("🟢 Going ONLINE - Connecting socket...");
        connectVendorSocket(String(user.id), String(branch.id));
      } else {
        console.log("🔴 Going OFFLINE - Disconnecting socket...");
        disconnectVendorSocket();
      }
    } catch (error) {
      console.log("Error updating online status:", error);
    } finally {
      setLoading(false);
    }
  };
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => order.status === activeTab);
  }, [orders, activeTab]);

  // ================================
  // TAB COUNTS
  // ================================
  const preparingCount = useMemo(
    () => orders.filter((o) => o.status === "preparing").length,
    [orders],
  );

  const readyCount = useMemo(
    () => orders.filter((o) => o.status === "ready").length,
    [orders],
  );

  const pickedCount = useMemo(
    () => orders.filter((o) => o.status === "picked_up").length,
    [orders],
  );

  const tabs = [
    { key: "preparing", label: "Preparing", count: preparingCount },
    { key: "ready", label: "Ready", count: readyCount },
    { key: "picked_up", label: "Picked Up", count: pickedCount },
  ];

  useEffect(() => {
    if (!isOnline || !branch?.id) return;
    fetchOrders();
  }, [isOnline, branch?.id]);
  const onRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    await fetchOrders(true);
  };
  return (
    <GradientScreen>
      <CommonHeader title="Orders" menuItems={menuItems as any} />
      {/* ONLINE / OFFLINE TOGGLE */}
      <View style={styles.toggleContainer}>
        <Text
          style={[styles.statusText, { color: isOnline ? "#2E7D32" : "#999" }]}
        >
          {isOnline ? "Online" : "Offline"}
        </Text>

        <Switch
          value={isOnline}
          disabled={!branch}
          onValueChange={MarkOnlineStatus}
          trackColor={{ false: "#ccc", true: "#A5D6A7" }}
          thumbColor={isOnline ? "#2E7D32" : "#f4f3f4"}
        />
      </View>

      {/* TABS */}
      <View style={styles.tabsContainer}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          const isDisabled = !isOnline;
          return (
            <TouchableOpacity
              key={tab.key}
              disabled={isDisabled}
              onPress={() => setActiveTab(tab.key as any)}
              style={[
                styles.tab,
                isActive && styles.activeTab,
                isDisabled && styles.disabledTab,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  isActive && styles.activeTabText,
                  isDisabled && styles.disabledTabText,
                ]}
              >
                {tab.label} ({tab.count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* OFFLINE UI */}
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

      {/* ONLINE + LOADING */}
      {isOnline && loading && (
        <View style={styles.content}>
          <ActivityIndicator size="large" color={Colors.darkGreen} />
          <Text style={{ marginTop: 10 }}>Loading orders...</Text>
        </View>
      )}

      {/* ONLINE + ORDERS */}
      {isOnline && !loading && filteredOrders.length > 0 && (
        <>
          {/* {showBanner && (
            <View style={styles.carouselWrapper}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowBanner(false)}
              >
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>

              <Carousel
                width={width - 32}
                height={120}
                autoPlay
                autoPlayInterval={3000}
                pagingEnabled
                data={banners}
                onSnapToItem={setActiveIndex}
                renderItem={({ item }) => (
                  <Image source={item.image} style={styles.bannerImage} />
                )}
              />
              <View style={styles.pagination}>
                {banners.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.dot,
                      activeIndex === index && styles.activeDot,
                    ]}
                  />
                ))}
              </View>
            </View>
          )} */}

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              padding: 16,
              paddingBottom: 80,
              flexGrow: 1,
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
          >
            {filteredOrders.map((order) => (
              <OrderItemCard
                key={order.orderId}
                orderId={order.orderId}
                status={order.status}
                branchId={order.branchId}
                time={order.formattedTime}
                customer={order.customerName}
                items={order.items}
                instructions={order.instructions}
                paid={order.payment?.paid}
                total={order.payment?.total}
                preparationTime={order.preparationTime}
                decisionAt={order.decisionAt}
                delivery={order.deliveryAgentDetails}
              />
            ))}
          </ScrollView>
        </>
      )}

      {/* ONLINE + EMPTY */}
      {isOnline && !loading && filteredOrders.length === 0 && (
        <View style={styles.content}>
          <Image
            source={require("@/assets/png/order_store.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.statusTitle}>
            No {activeTab.replace("_", " ")} orders
          </Text>
          <Text style={styles.statusSub}>Waiting for new orders</Text>
        </View>
      )}
    </GradientScreen>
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
  statusText: {
    marginRight: 8,
    fontSize: 14,
    fontWeight: "600",
  },
  tabsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: Spacing.sm,
  },
  tab: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#E6F7E9",
  },
  disabledTab: {
    backgroundColor: "#e0e0e0",
    opacity: 0.4,
  },
  tabText: {
    fontSize: 14,
    color: Colors.darkGreen,
    fontFamily: fontStyle.regular,
  },
  activeTabText: {
    color: "#2E7D32",
    fontWeight: "600",
  },
  disabledTabText: {
    color: "#9e9e9e",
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
    fontSize: 18,
    fontWeight: "600",
  },
  statusSub: {
    fontSize: 14,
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
});
