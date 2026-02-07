import React, { useState } from "react";
import { View, Text, StyleSheet, Switch, Image } from "react-native";
import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors } from "@/theme";
import { router } from "expo-router";
const menuItems = [
  {
    label: "Order History",
    icon: "book-outline",
    onPress: () => router.push("/(orders)/order-history.tsx"),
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

const Orders = () => {
  const [isOnline, setIsOnline] = useState(false);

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
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#E6F7E9",
  },
  tabText: {
    fontSize: 13,
    color: "#666",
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
