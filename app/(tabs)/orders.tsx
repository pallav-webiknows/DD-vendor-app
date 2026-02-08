import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Switch,
  Image,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import Carousel from "react-native-reanimated-carousel";
import { Colors, fontStyle } from "@/theme";
import { router } from "expo-router";
import { useOrderStore } from "@/store/orderStore";
const menuItems = [
  {
    label: "Order History",
    icon: "book-outline",
    onPress: () => router.push("/(orders)/order-history"),
  },
  {
    label: "Scheduled order",
    icon: "calendar-outline",
    // onPress: () => router.push("/(stack)/price"),
  },
  {
    icon: "information-circle-outline",
    label: "Help & Support",
    // onPress: () => router.push("/(stack)/dining-request"),
  },
];

const banners = [
  {
    id: "1",
    image: require("@/assets/png/order_banner.png"),
  },
  {
    id: "2",
    image: require("@/assets/png/order_banner.png"),
  },
  {
    id: "3",
    image: require("@/assets/png/order_banner.png"),
  },
];

const Orders = () => {
  const [isOnline, setIsOnline] = useState(false);
  const [activeTab, setActiveTab] = useState<"preparing" | "ready" | "picked">(
    "preparing",
  );

  const [showBanner, setShowBanner] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const { width } = useWindowDimensions();
  const addOrder = useOrderStore((s) => s.addOrder);
  const tabs = [
    { key: "preparing", label: "Preparing", count: 0 },
    { key: "ready", label: "Ready", count: 0 },
    { key: "picked", label: "Picked Up", count: 0 },
  ];

  return (
    <GradientScreen>
      {/* Header */}
      <CommonHeader title="Orders" menuItems={menuItems as any} />

      {/* Online / Offline Toggle */}
      <View style={styles.toggleContainer}>
        <Text
          style={[styles.statusText, { color: isOnline ? "#2E7D32" : "#999" }]}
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

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, isActive && styles.activeTab]}
              onPress={() => setActiveTab(tab.key as any)}
            >
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                {tab.label} ({tab.count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {showBanner && (
        <View style={styles.carouselWrapper}>
          {/* Close Button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setShowBanner(false)}
          >
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>

          <Carousel
            width={width - 32}
            height={120}
            autoPlay={showBanner}
            autoPlayInterval={3000}
            data={banners}
            pagingEnabled
            onSnapToItem={setActiveIndex}
            renderItem={({ item }) => (
              <Image
                source={item.image}
                style={styles.bannerImage}
                resizeMode="cover"
              />
            )}
          />
          {banners.length > 1 && (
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
          )}
        </View>
      )}

      {/* Center Content */}
      <View style={styles.content}>
        <Image
          source={
            isOnline
              ? require("@/assets/png/order_store.png")
              : require("@/assets/png/order_store_black.png")
          }
          style={styles.image}
          resizeMode="contain"
        />

        <Text style={styles.statusTitle}>
          You are {isOnline ? "online" : "Offline"}
        </Text>
        <Text style={styles.statusSub}>waiting for new orders</Text>
        <TouchableOpacity
          onPress={() =>
            addOrder({
              id: Date.now(),
              total: 250,
            })
          }
        >
          <Text style={{ marginTop: 20 }}>Trigger Order</Text>
        </TouchableOpacity>
      </View>
    </GradientScreen>
  );
};

export default Orders;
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
  tabText: {
    fontSize: 14,
    color: Colors.darkGreen,
    fontFamily: fontStyle.regular,
  },
  activeTabText: {
    color: "#2E7D32",
    fontWeight: "600",
  },

  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 40,
  },
  image: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1B1B1B",
  },
  statusSub: {
    fontSize: 14,
    color: "#777",
    marginTop: 4,
  },
  carouselWrapper: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    overflow: "hidden",
  },

  bannerImage: {
    width: "100%",
    height: "100%",
    borderRadius: 16,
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
    fontSize: 14,
    fontWeight: "600",
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 12,
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: 50,
    backgroundColor: Colors.gray300,
    marginHorizontal: 6,
  },

  activeDot: {
    backgroundColor: Colors.darkGreen,
    width: 10,
  },
});
