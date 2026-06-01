import React, { use, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Switch,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { getBranch, saveBranch } from "@/utils/storage";
import { Colors, fontStyle, Radius, Spacing } from "@/theme";
import { vendorOrderApi } from "@/api/orderFlow"; // adjust path if needed
import { connectVendorSocket, disconnectVendorSocket } from "@/service/socket";
import { useAuthStore } from "@/store/auth.store";
import TiffinOrderCard from "@/components/OrdersFlow/TiffinOrderFlow/TiffinOrderCard";
import { useTiffinStore } from "@/store/tiffinStore";

const capitalize = (str) => str?.charAt(0).toUpperCase() + str?.slice(1);

const formatOrderForCard = (item) => {
  const start = new Date(item.from_date);
  const end = new Date(item.to_date);
  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const formatTime = (time) => {
    if (!time) return "";
    const [h, m] = time.split(":");
    const hour = Number(h);
    const suffix = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${m} ${suffix}`;
  };

  const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));

  return {
    id: item.order_id,
    orderId: item.tiffin_order_id,

    name: capitalize(item.tiffin_name),
    customer: item.customer_name,

    startDate: formatDate(item.from_date),
    endDate: formatDate(item.to_date),

    time: `${formatTime(item.time_slot_start)} - ${formatTime(
      item.time_slot_end,
    )}`,

    price: Number(item.tiffin_price),
    people: item.people,
    totalAmount: Number(item.total_payment),

    status: item.subscription_status,
    paymentStatus: item.payment_status,

    mealType: capitalize(item.tiffin_type),
    isVeg: item.is_veg === 1,

    days: item.is_subscription_order ? days : null,

    menu: formatMenu(item),
  };
};

const formatMenu = (item) => {
  const sections = [];

  // ✅ Static Items (no need for "Varies/Daily")
  if (item.tiffin_items?.length) {
    sections.push({
      title: "Items",
      items: item.tiffin_items.map((i) => ({
        name: i.item_name,
      })),
    });
  }

  // ✅ Day-wise items (main UI part)
  if (item.tiffin_item_types?.length) {
    sections.push({
      title: "Weekly Menu",
      items: item.tiffin_item_types.map((i) => ({
        name: i.item_name,
        day: capitalize(i.day),
      })),
    });
  }

  return sections;
};
/* ================= STATUS MAP ================= */

const STATUS_MAP = {
  active: ["active", "pending"],
  paused: ["paused"],
  closed: ["closed", "cancelled"],
};

export default function TiffinOrdersScreen() {
  const [branch, setBranch] = useState<any>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [activeTab, setActiveTab] = useState<"closed" | "active" | "paused">(
    "active",
  );

  const [refreshing, setRefreshing] = useState(false);

  const { user } = useAuthStore();
  const { fetchHistory, history, loading } = useTiffinStore();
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

  useEffect(() => {
    fetchHistory();
  }, [activeTab, fetchHistory]);

  /* ================= FILTER ================= */
  const filteredOrders = useMemo(() => {
    if (!history) return [];

    const allowed = STATUS_MAP[activeTab] || [];

    return history.filter((o) => allowed.includes(o.subscription_status));
  }, [history, activeTab]);

  const formattedOrders = useMemo(() => {
    return filteredOrders.map(formatOrderForCard);
  }, [filteredOrders]);
  /* ================= COUNTS ================= */

  const tabCounts = useMemo(() => {
    return {
      active:
        history?.filter((o) =>
          STATUS_MAP.active.includes(o.subscription_status),
        ).length || 0,

      paused:
        history?.filter((o) =>
          STATUS_MAP.paused.includes(o.subscription_status),
        ).length || 0,

      closed:
        history?.filter((o) =>
          STATUS_MAP.closed.includes(o.subscription_status),
        ).length || 0,
    };
  }, [history]);

  const tabs = [
    { key: "active", label: "Ongoing" },
    { key: "paused", label: "Paused" },
    { key: "closed", label: "Closed" },
  ];

  const MarkOnlineStatus = async (online: boolean) => {
    if (!branch?.id) return;

    try {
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
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);

    await fetchHistory();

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
      {isOnline && !loading && filteredOrders.length > 0 && (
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
            {formattedOrders.map((order) => (
              <TiffinOrderCard
                key={`${order.id}-${order.orderId}`}
                order={order}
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
