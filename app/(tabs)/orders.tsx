import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Switch,
  Image,
  TouchableOpacity,
  useWindowDimensions,
  ScrollView,
} from "react-native";

import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import Carousel from "react-native-reanimated-carousel";
import OrderItemCard from "@/components/OrdersFlow/OrderItemCard";

import { Colors, fontStyle, Spacing } from "@/theme";
import { router } from "expo-router";
import { dummyOrders } from "@/fakeData/orderData";

const menuItems = [
  {
    label: "Order History",
    icon: "book-outline",
    onPress: () => router.push("/(orders)/order-history"),
  },
  {
    label: "Scheduled order",
    icon: "calendar-outline",
  },
  {
    icon: "information-circle-outline",
    label: "Help & Support",
  },
];

const banners = [
  { id: "1", image: require("@/assets/png/order_banner.png") },
  { id: "2", image: require("@/assets/png/order_banner.png") },
  { id: "3", image: require("@/assets/png/order_banner.png") },
];

export default function Orders() {
  const [isOnline, setIsOnline] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "preparing" | "ready" | "picked"
  >("preparing");

  const [showBanner, setShowBanner] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const { width } = useWindowDimensions();

  const stageMap = {
    preparing: "PREPARING",
    ready: "READY",
    picked: "PICKED_UP",
  } as const;

 
  const filteredOrders = useMemo(() => {
    return dummyOrders.filter(
      (o) => o.stage === stageMap[activeTab]
    );
  }, [activeTab]);

  const hasOrders = dummyOrders.length > 0;


  const tabs = [
    {
      key: "preparing",
      label: "Preparing",
      count: dummyOrders.filter((o) => o.stage === "PREPARING").length,
    },
    {
      key: "ready",
      label: "Ready",
      count: dummyOrders.filter((o) => o.stage === "READY").length,
    },
    {
      key: "picked",
      label: "Picked Up",
      count: dummyOrders.filter((o) => o.stage === "PICKED_UP").length,
    },
  ];

  return (
    <GradientScreen>
      <CommonHeader title="Orders" menuItems={menuItems as any} />

      {/* ===============================
         Online / Offline Toggle
      =============================== */}
      <View style={styles.toggleContainer}>
        <Text
          style={[
            styles.statusText,
            { color: isOnline ? "#2E7D32" : "#999" },
          ]}
        >
          {isOnline ? "Online" : "Offline"}
        </Text>

        <Switch
          value={isOnline}
          onValueChange={setIsOnline}
          trackColor={{ false: "#ccc", true: "#A5D6A7" }}
          thumbColor={isOnline ? "#2E7D32" : "#f4f3f4"}
        />
      </View>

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

      {/* ===============================
         OFFLINE UI
      =============================== */}
      {!isOnline && (
        <View style={styles.content}>
          <Image
            source={require("@/assets/png/order_store_black.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.statusTitle}>You are Offline</Text>
          <Text style={styles.statusSub}>
            Go online to receive orders
          </Text>
        </View>
      )}

      {isOnline && hasOrders && (
        <>
          {/* Banner */}
          {showBanner && (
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
                  <Image
                    source={item.image}
                    style={styles.bannerImage}
                  />
                )}
              />
            </View>
          )}

          {/* Cards */}
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 16,paddingBottom:80, }}
            showsVerticalScrollIndicator={false}
          >
            {filteredOrders.map((order, index) => (
              <OrderItemCard key={index} {...order} />
            ))}
          </ScrollView>
        </>
      )}

      {/* ===============================
         ONLINE + EMPTY
      =============================== */}
      {isOnline && !hasOrders && (
        <View style={styles.content}>
          <Image
            source={require("@/assets/png/order_store.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.statusTitle}>You are Online</Text>
          <Text style={styles.statusSub}>
            Waiting for new orders
          </Text>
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
    marginBottom:Spacing.sm,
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
    marginBottom:Spacing.sm,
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
});
