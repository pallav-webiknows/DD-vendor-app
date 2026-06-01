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
import CateringOrderCard from "@/components/OrdersFlow/CateringOrderFlow/CateringOrderCard";
import { useCateringStore } from "@/store/cateringStore";

const STATUS_MAP = {
  pending: ["pending"],
  active: ["preparing"],
  delivery: ["ready", "on_way"],
};

const mapOrders = (orders) => {
  return orders.map((order) => {
    const event = order.events?.[0];

    return {
      /* ================= ORDER ================= */
      orderId: order.order_id,
      status: order.order_status,
      paymentStatus: order.payment_status,
      time: new Date(order.ordered_at).toLocaleString(),
      customer: order.order_by,
      contactNo:order?.mobile_number,

      /* ================= EVENT ================= */
      eventId: event?.event_id,
      branchId: event?.branch_id,
      eventName: event?.event_name,
      deliveryDate: event?.delivery_date,
      deliveryTime: event?.delivery_time,
      eventFullAddress:event?.event_address_detail?.full_address,
      totalAmount: event?.total_amount || 0,

      note: event?.note,
      billImage: event?.catering_bill_image,

      /* ================= PAYMENT ================= */
      advance: {
        percentage: event?.advance_percentage || 0,
        paid: event?.is_advance_paid === 1,
        amount: event?.advance_amount || 0,
      },

      afterDelivery: event?.after_delivery_amount || 0,

      /* ================= DISHES ================= */
      dishes:
        event?.dishes?.map((dish) => ({
          id: dish.dish_id,
          name: dish.dish_name,

          qty: dish.people,
          price: dish.total_price,
          pricePerPlate: dish.price_per_plate,

          type: dish.food_type === "veg" ? "veg" : "nonveg",

          extraTotal: dish.extra_total,

          wantSample: dish.want_food_sample === 0,
          instruction: dish.cooking_instruction,

          /* ================= ITEMS (EXTRAS) ================= */
          items:
            dish.items?.map((item) => ({
              id: item.id,
              name: item.item_name,
              qty: item.people,
              price: item.price,
              total: item.total_price,
              isExtra: item.is_extra_item === 1,
            })) || [],
        })) || [],
    };
  });
};
export default function CateringOrderScreen() {
  const [branch, setBranch] = useState<any>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [activeTab, setActiveTab] = useState<"pending" | "active" | "delivery">(
    "pending",
  );
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { orders, fetchOrders } = useCateringStore();
  const { width } = useWindowDimensions();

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
  useEffect(() => {
    if (!isOnline || !branch?.id) return;

    fetchOrders({
      type: "catering",
      branch_id: branch.id,
    });
  }, [activeTab, branch?.id, isOnline]);
  /* ================= MAP DATA ================= */
  const mappedOrders = useMemo(() => {
    return mapOrders(orders);
  }, [orders]);
  /* ================= FILTER ================= */
  const filteredOrders = useMemo(() => {
    return mappedOrders.filter((order) =>
      STATUS_MAP[activeTab].includes(order.status),
    );
  }, [mappedOrders, activeTab]);

  const tabs = [
    { key: "pending", label: "New" }, // instead of Pending
    { key: "active", label: "Active" }, // instead of Active Orders
    { key: "delivery", label: "Delivery" }, // instead of Out for Delivery
  ];

  const tabCounts = {
    pending: mappedOrders.filter((o) => STATUS_MAP.pending.includes(o.status))
      .length,

    active: mappedOrders.filter((o) => STATUS_MAP.active.includes(o.status))
      .length,

    delivery: mappedOrders.filter((o) => STATUS_MAP.delivery.includes(o.status))
      .length,
  };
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
      {isOnline && !loading && filteredOrders.length > 0 && (
        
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
              <CateringOrderCard
                key={order.orderId}
                order={order}
                branchDetails={branch}
              />
            ))}
          </ScrollView>
        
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
