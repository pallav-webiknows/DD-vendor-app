import React, { use, useEffect, useMemo, useState } from "react";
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
  // {
  //   label: "Scheduled Order",
  //   icon: "time-outline",
  //   onPress: () => router.push("/(orders)/catering-orders"),
  // },
  // {
  //   label: "Subscription Orders",
  //   icon: "repeat-outline",
  //   onPress: () => router.push("/(orders)/tiffin-orders"),
  // },
  {
    label: "Help & Support",
    icon: "help-circle-outline",
    onPress: () => router.push("/(profile)/help-support"),
  },
];
// ------------------ CONSTANTS ------------------

const TODAY = "2026-05-05";

// ------------------ DUMMY DATA ------------------

const DUMMY_ORDERS = [
  {
    id: "1",
    customerName: "Rahul Sharma",
    phone: "9876543210",
    address: "Kharghar, Navi Mumbai",
    mealType: "Breakfast",
    deliveryDate: "2026-05-06",
    deliveryTime: "08:00 AM - 09:00 AM",
    status: "upcoming",
    items: [
      { name: "Poha", qty: 2 },
      { name: "Tea", qty: 2 },
    ],
  },
  {
    id: "2",
    customerName: "Priya Mehta",
    phone: "9123456780",
    address: "Panvel",
    mealType: "Lunch",
    deliveryDate: TODAY,
    deliveryTime: "01:00 PM - 02:00 PM",
    status: "today",
    items: [{ name: "Paneer Thali", qty: 1 }],
  },
  {
    id: "3",
    customerName: "Amit Joshi",
    phone: "9988776655",
    address: "Vashi",
    mealType: "Dinner",
    deliveryDate: TODAY,
    deliveryTime: "08:00 PM - 09:00 PM",
    status: "preparing",
    items: [{ name: "Dal Khichdi", qty: 2 }],
  },
  {
    id: "4",
    customerName: "Sneha Patil",
    phone: "9090909090",
    address: "Belapur",
    mealType: "Lunch",
    deliveryDate: "2026-05-04",
    deliveryTime: "01:00 PM - 02:00 PM",
    status: "delivered",
    items: [{ name: "Veg Biryani", qty: 1 }],
  },
];

export default function RestaurantOrderScreen() {
  const [branch, setBranch] = useState<any>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [orders] = useState(DUMMY_ORDERS);
  const [activeTab, setActiveTab] = useState("today");

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { user } = useAuthStore();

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

        if (online && user?.id && branch?.id) {
          connectVendorSocket(String(user.id), String(branch.id));
        }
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

  // ------------------ COUNTS ------------------

  const counts = useMemo(() => {
    const map: any = {
      upcoming: 0,
      today: 0,
      preparing: 0,
      delivered: 0,
    };

    for (const o of orders) {
      if (o.deliveryDate === TODAY) map.today++;
      if (map[o.status] !== undefined) map[o.status]++;
    }

    return map;
  }, [orders]);

  // ------------------ FILTER ------------------

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (activeTab === "today") return o.deliveryDate === TODAY;
      return o.status === activeTab;
    });
  }, [orders, activeTab]);

  // ------------------ TABS ------------------

  const tabs = [
    { key: "upcoming", label: "Upcoming", count: counts.upcoming },
    { key: "today", label: "Today", count: counts.today },
    { key: "preparing", label: "Preparing", count: counts.preparing },
    { key: "delivered", label: "Delivered", count: counts.delivered },
  ];

  useEffect(() => {
    if (!isOnline || !branch?.id) return;
  }, [isOnline, branch?.id]);
  const onRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
  };
  return (
    <>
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
      <View style={{ height: 60 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContainer}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            const isDisabled = !isOnline;
            const isPending = tab.key === "upcoming";

            return (
              <TouchableOpacity
                key={tab.key}
                disabled={isDisabled}
                onPress={() => setActiveTab(tab.key as any)}
                activeOpacity={0.8}
                style={[
                  styles.tab,
                  isActive && styles.activeTab,
                  isDisabled && styles.disabledTab,
                  isPending && tab.count > 0 && styles.pendingTab,
                ]}
              >
                {/* Label */}
                <Text
                  style={[
                    styles.tabText,
                    isActive && styles.activeTabText,
                    isDisabled && styles.disabledTabText,
                  ]}
                >
                  {tab.label}
                </Text>

                {/* Count */}
                {tab.count > 0 && (
                  <View style={styles.countPill}>
                    <Text style={styles.countText}>{tab.count}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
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
          <FlatList
            data={filteredOrders}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <HomeChefOrderCard order={item} />}
            contentContainerStyle={{
              padding: 16,
              paddingBottom: 80,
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
    </>
  );
}

const HomeChefOrderCard = ({ order }: any) => {
  return (
    <View style={styles.card}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.time}>{order.deliveryTime}</Text>

        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{order.status.toUpperCase()}</Text>
        </View>
      </View>

      {/* CUSTOMER */}
      <Text style={styles.name}>{order.customerName}</Text>
      <Text style={styles.address}>📍 {order.address}</Text>

      {/* MEAL TYPE */}
      <View style={styles.mealBadge}>
        <Text style={styles.mealText}>{order.mealType}</Text>
      </View>

      {/* ITEMS */}
      <View style={styles.itemsBox}>
        {order.items.slice(0, 2).map((item: any) => (
          <Text key={item.name} style={styles.item}>
            • {item.name} x{item.qty}
          </Text>
        ))}

        {order.items.length > 2 && (
          <Text style={styles.more}>+{order.items.length - 2} more items</Text>
        )}
      </View>

      {/* FOOTER */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.date}>📅 {order.deliveryDate}</Text>
          <Text style={styles.price}>
            ₹{order.total} <Text style={styles.paid}>Paid</Text>
          </Text>
        </View>

        {/* ACTIONS */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.rejectBtn}>
            <Text style={styles.rejectText}>Reject</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.acceptBtn}>
            <Text style={styles.acceptText}>Accept</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};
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
    fontSize: 14,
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
    fontSize: 12,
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
    fontSize: 12,
    fontWeight: "600",
    color: "#ff8800",
  },

  sub: {
    fontSize: 12,
    color: "#666",
  },

  scheduleBox: {
    marginTop: 8,
    padding: 8,
    backgroundColor: "#fff3cd",
    borderRadius: 8,
  },

  scheduleText: {
    fontSize: 12,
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
    fontSize: 15,
    fontWeight: "700",
  },

  statusBadge: {
    backgroundColor: "#e6f4ea",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },

  statusText: {
    fontSize: 10,
    color: "#28a745",
    fontWeight: "600",
  },

  name: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: "600",
  },

  address: {
    fontSize: 12,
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
    fontSize: 11,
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
    fontSize: 13,
    color: "#333",
  },

  more: {
    fontSize: 12,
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
    fontSize: 12,
    color: "#666",
  },

  price: {
    fontSize: 14,
    fontWeight: "700",
  },

  paid: {
    fontSize: 10,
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
    fontSize: 12,
  },

  acceptBtn: {
    backgroundColor: "#28a745",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },

  acceptText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
});
