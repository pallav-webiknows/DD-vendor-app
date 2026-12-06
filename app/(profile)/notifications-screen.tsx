import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNotificationStore } from "@/store/notificationStore";
import { LinearGradient } from "expo-linear-gradient";
import { Colors, fontStyle, Typography } from "@/theme";
import CommonHeader from "@/components/common/stackHeader";
import { router } from "expo-router";
import GradientScreen from "@/components/layout/ScreenLayout";
import { fs } from "@/utils/scale";

/* ================= FORMAT DATE ================= */

const formatDateTime = (dateString: string) => {
  const date = new Date(dateString);

  const time = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const day = date.toLocaleDateString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return { time, date: day };
};

const NotificationScreen = () => {
  const { notifications, getNotifications, markAsRead, deleteNotification } =
    useNotificationStore();

  const [refreshing, setRefreshing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  /* ================= LOAD ================= */

  useEffect(() => {
    getNotifications();
  }, []);

  /* ================= REFRESH ================= */

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await getNotifications();
    setRefreshing(false);
  }, []);

  /* ================= ITEM ================= */

  const renderItem = ({ item }: any) => {
    const isSelected = selectedId === item.id;
    const isRead = item.is_read;
    const { time, date } = formatDateTime(item.created_at);

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.itemWrapper}
        onPress={() => setSelectedId(isSelected ? null : item.id)}
      >
        <View style={styles.row}>
          {/* ICON */}
          <View style={styles.icon}>
            <Ionicons
              name="notifications"
              size={18}
              color={isRead ? "#bbb" : "#4CAF50"}
            />
          </View>

          {/* TEXT */}
          <View style={styles.textContainer}>
            <Text style={[styles.message, !isRead && styles.bold]}>
              {item.message}
            </Text>

            <Text style={styles.description} numberOfLines={2}>
              {item.description}
            </Text>

            <Text style={styles.meta}>
              {time} • {date}
            </Text>
          </View>
        </View>

        {isSelected && (
          <View style={styles.actions}>
            {!isRead && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.readBtn]}
                onPress={() => markAsRead(item.id)}
              >
                <Ionicons
                  name="checkmark-done-outline"
                  size={16}
                  color="#fff"
                />
                <Text style={styles.actionText}> Mark as Read</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.actionBtn, styles.deleteBtn]}
              onPress={async () => {
                await deleteNotification(item.id);
                setSelectedId(null); // auto close after action
              }}
            >
              <Ionicons name="trash-outline" size={16} color="#fff" />
              <Text style={styles.actionText}> Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  /* ================= EMPTY ================= */

  const renderEmpty = () => (
    <View style={styles.empty}>
      <Ionicons name="notifications-off-outline" size={60} color="#aaa" />
      <Text style={styles.emptyText}>No notifications yet</Text>
    </View>
  );

  return (
    <GradientScreen>
      <CommonHeader
        title="Notifications"
        onBackPress={() => router.push("/(tabs)/profile")}
      />
      <View style={styles.container}>
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </GradientScreen>
  );
};

export default NotificationScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: 20,
  },

  itemWrapper: {
    paddingVertical: 12,
    borderBottomWidth: 0.8,
    borderColor: "#e1e1e1",
  },

  row: {
    flexDirection: "row",
  },

  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#e4ffdb",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  textContainer: {
    flex: 1,
  },

  message: {
    fontSize: Typography.small,
    color: Colors.darkGreen,
    fontFamily: fontStyle.semiBold,
  },

  bold: {
    fontWeight: "600",
  },

  description: {
    fontSize: fs(12),
    color: Colors.gray600,
    marginTop: 2,
  },

  meta: {
    fontSize: fs(11),
    color: Colors.darkGreen,
    marginTop: 4,
  },

  btn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },

  btnText: {
    color: "#fff",
    fontSize: fs(12),
    fontWeight: "600",
  },

  empty: {
    marginTop: 100,
    alignItems: "center",
  },

  emptyText: {
    marginTop: 10,
    color: "#666",
  },
  actions: {
    flexDirection: "row",
    marginTop: 10,
    justifyContent: "flex-end",
    gap: 10,
  },

  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },

  readBtn: {
    backgroundColor: "#4CAF50",
  },

  deleteBtn: {
    backgroundColor: "#e53935",
  },

  actionText: {
    color: "#fff",
    fontSize: fs(12),
    fontWeight: "600",
  },
});
