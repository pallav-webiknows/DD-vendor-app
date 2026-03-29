import React, { use, useEffect, useMemo, useState } from "react";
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
import { getBranch, saveBranch } from "@/utils/storage";
import { Colors, fontStyle, Radius, Spacing } from "@/theme";
import { vendorOrderApi } from "@/api/orderFlow"; // adjust path if needed
import { connectVendorSocket, disconnectVendorSocket } from "@/service/socket";
import { useAuthStore } from "@/store/auth.store";
import { useCateringStore } from "@/store/cateringStore";
import TiffinOrderCard from "@/components/OrdersFlow/TiffinOrderFlow/TiffinOrderCard";
const fakeOrders = [
  {
    orderId: "68424105605",
    name: "Mini Lunch Thali",
    startDate: "1 May 2025",
    endDate: "25 May 2025",
    time: "11:30 AM to 4:00 PM",
    mealType: "Lunch",
    price: 1200,
    people: 2,
    totalAmount: 1200,
    customer: "Nupur kadam",
    days: 15,
    canPause: true,
    status: "active",

    menu: [
      {
        title: "Roti/ Paratha/ Poori",
      },
      {
        title: "Bhaji",
        items: [
          { day: "Monday", name: "Mixed Vegetable Bhaji" },
          { day: "Tuesday", name: "Spicy Potato Bhaji" },
          { day: "Wednesday", name: "Paneer Bhaji" },
          { day: "Thursday", name: "Spinach & Cheese Bhaji" },
          { day: "Friday", name: "Cauliflower Bhaji" },
          { day: "Saturday", name: "Dal Fry" },
          { day: "Sunday", name: "Veg Kolhapuri" },
        ],
      },
      {
        title: "Rice & Dal",
        items: [{ day: "Daily", name: "Jeera Rice + Dal Tadka" }],
      },
      {
        title: "Salad",
      },
    ],
  },

  {
    orderId: "68424105606",
    name: "Dinner Deluxe Plan",
    startDate: "5 May 2025",
    endDate: "30 May 2025",
    time: "7:00 PM to 10:00 PM",
    mealType: "Dinner",
    price: 1500,
    people: 2,
    totalAmount: 1500,
    customer: "Rahul Shah",
    days: 10,
    canPause: true,
    status: "paused",

    menu: [
      {
        title: "Chapati / Butter Roti",
      },
      {
        title: "Main Course",
        items: [
          { day: "Monday", name: "Paneer Butter Masala" },
          { day: "Tuesday", name: "Chole Masala" },
          { day: "Wednesday", name: "Mix Veg Curry" },
          { day: "Thursday", name: "Dal Makhani" },
          { day: "Friday", name: "Kadai Paneer" },
          { day: "Saturday", name: "Veg Handi" },
          { day: "Sunday", name: "Special Paneer Lababdar" },
        ],
      },
      {
        title: "Rice",
        items: [{ day: "Daily", name: "Steamed Rice" }],
      },
      {
        title: "Dessert",
        items: [{ day: "Alternate Days", name: "Gulab Jamun / Halwa" }],
      },
    ],
  },

  {
    orderId: "68424105607",
    name: "Healthy Breakfast Plan",
    startDate: "10 May 2025",
    endDate: "20 May 2025",
    time: "8:00 AM to 10:00 AM",
    mealType: "Breakfast",
    price: 800,
    people: 1,
    totalAmount: 800,
    customer: "Amit Patel",
    days: 5,
    canPause: false,
    status: "pending",

    menu: [
      {
        title: "Breakfast Items",
        items: [
          { day: "Monday", name: "Poha + Tea" },
          { day: "Tuesday", name: "Upma + Coffee" },
          { day: "Wednesday", name: "Aloo Paratha + Curd" },
          { day: "Thursday", name: "Idli Sambhar" },
          { day: "Friday", name: "Dosa + Chutney" },
          { day: "Saturday", name: "Sandwich + Juice" },
          { day: "Sunday", name: "Puri Bhaji" },
        ],
      },
      {
        title: "Add-ons",
        items: [{ day: "Optional", name: "Boiled Eggs / Fruit Bowl" }],
      },
    ],
  },
];
/* ================= STATUS MAP ================= */

const STATUS_MAP = {
  pending: ["pending"],
  active: ["active"],
  paused: ["paused"],
};

export default function TiffinOrdersScreen() {
  const [branch, setBranch] = useState<any>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [activeTab, setActiveTab] = useState<"pending" | "active" | "paused">(
    "active",
  );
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

  /* ================= FILTER ================= */

  const filteredOrders = useMemo(() => {
    return fakeOrders.filter((order) =>
      STATUS_MAP[activeTab].includes(order.status),
    );
  }, [activeTab]);

  /* ================= COUNTS ================= */

  const tabCounts = {
    pending: fakeOrders.filter((o) => o.status === "pending").length,
    active: fakeOrders.filter((o) => o.status === "active").length,
    paused: fakeOrders.filter((o) => o.status === "paused").length,
  };

  const tabs = [
    { key: "active", label: "On Going" },
    { key: "pending", label: "New" },
    { key: "paused", label: "Paused" },
  ];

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

  const onRefresh = async () => {
    if (!branch?.id) return;

    setRefreshing(true);

    await fetchOrders({
      type: "catering",
      branch_id: branch.id,
    });

    setRefreshing(false);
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
                {tab.label} ({tabCounts[tab.key]})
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
      {isOnline && !loading && (
        <>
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
              <TiffinOrderCard
                key={order.orderId}
                order={order}
                branchDetails={branch}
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
