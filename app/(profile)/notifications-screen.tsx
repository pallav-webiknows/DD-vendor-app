import React, { useEffect, useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { Colors } from "@/theme";
import { router } from "expo-router";
import { useNotificationStore } from "@/store/notificationStore";

const NotificationScreen = () => {
  const { notifications, loading, getNotifications, markAsRead } =
    useNotificationStore();

  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ================= INITIAL LOAD ================= */

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setError(null);
      await getNotifications();
    } catch (e) {
      setError("Something went wrong. Please try again.");
    }
  };

  /* ================= REFRESH ================= */

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await getNotifications();
    } catch {
      setError("Failed to refresh");
    } finally {
      setRefreshing(false);
    }
  }, []);

  /* ================= RENDER ITEM ================= */

  const renderItem = ({ item }: any) => {
    const isRead = item?.is_read;

    return (
      <TouchableOpacity
        style={[styles.itemContainer, !isRead && styles.unreadItem]}
        onPress={async () => {
          if (!isRead) await markAsRead(item.id);
        }}
      >
        <View style={styles.iconWrapper}>
          <Ionicons
            name={isRead ? "notifications-outline" : "notifications"}
            size={18}
            color={isRead ? "#999" : "#6CC24A"}
          />
        </View>

        <View style={styles.textContainer}>
          <Text
            style={[styles.message, !isRead && styles.unreadText]}
            numberOfLines={2}
          >
            {item?.message || "No message"}
          </Text>

          <View style={styles.metaRow}>
            <Text style={styles.time}>{item?.time || "--:--"}</Text>
            <Text style={styles.dot}>•</Text>
            <Text style={styles.date}>{item?.date || "--"}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  /* ================= EMPTY STATE ================= */

  const renderEmpty = () => {
    if (loading) return null;

    return (
      <View style={styles.emptyContainer}>
        <Ionicons
          name="notifications-off-outline"
          size={60}
          color={Colors.darkGreen}
        />
        <Text style={styles.emptyText}>No notifications yet</Text>
      </View>
    );
  };

  /* ================= ERROR STATE ================= */

  const renderError = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="alert-circle-outline" size={60} color="red" />
      <Text style={styles.emptyText}>{error}</Text>

      <TouchableOpacity style={styles.retryBtn} onPress={fetchNotifications}>
        <Text style={styles.retryText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <GradientScreen>
      <View style={{ flex: 1 }}>
        <CommonHeader
          title="Notifications"
          onBackPress={() => router.push("/(tabs)/profile")}
        />

        {/* ================= LOADING ================= */}
        {loading && notifications.length === 0 ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : error ? (
          renderError()
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item.id?.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={renderEmpty}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[Colors.primary]}
              />
            }
          />
        )}
      </View>
    </GradientScreen>
  );
};

export default NotificationScreen;
const styles = StyleSheet.create({
  listContainer: {
    paddingTop: 10,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },

  itemContainer: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    backgroundColor: "#fff",
    elevation: 2,
  },

  unreadItem: {
    borderLeftWidth: 4,
    borderLeftColor: "#6CC24A",
    backgroundColor: "#F7FFF5",
  },

  iconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  textContainer: {
    flex: 1,
  },

  message: {
    fontSize: 14,
    color: "#444",
    marginBottom: 6,
    lineHeight: 20,
  },

  unreadText: {
    fontWeight: "600",
    color: "#000",
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  time: {
    fontSize: 12,
    color: "#6CC24A",
    fontWeight: "600",
  },

  dot: {
    marginHorizontal: 6,
    color: "#6CC24A",
  },

  date: {
    fontSize: 12,
    color: "#6CC24A",
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
  },

  emptyText: {
    marginTop: 10,
    fontSize: 14,
    color: Colors.primary,
  },

  retryBtn: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.primary,
    borderRadius: 8,
  },

  retryText: {
    color: "#fff",
    fontWeight: "600",
  },
});
