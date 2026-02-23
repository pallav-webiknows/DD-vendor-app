import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { Colors } from "@/theme";
import { router } from "expo-router";

const notifications = Array.from({ length: 9 }).map((_, index) => ({
  id: index.toString(),
  message:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Torem ipsum",
  time: "12:34 AM",
  date: "12 Aug 2024",
}));

const NotificationScreen = () => {
  const renderItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <View style={styles.iconWrapper}>
        <Ionicons name="notifications" size={18} color="#6CC24A" />
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.message}>{item.message}</Text>

        <View style={styles.metaRow}>
          <Text style={styles.time}>{item.time}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.date}>{item.date}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <GradientScreen>
      <SafeAreaView style={styles.safeArea}>
        <CommonHeader title="Notifications" onBackPress={()=>router.push("/(tabs)/profile")} />
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>
    </GradientScreen>
  );
};

export default NotificationScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },

  listContainer: {
    paddingTop: 10,
    paddingBottom: 20,
    paddingHorizontal: 26,
  },
  itemContainer: {
    flexDirection: "row",
    paddingVertical: 18,
    borderBottomWidth: 0.6,
    borderBottomColor: Colors.darkGreen,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.lightBackground,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  textContainer: {
    flex: 1,
  },
  message: {
    fontSize: 14,
    color: "#333",
    marginBottom: 6,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  time: {
    fontSize: 12,
    color: "#67C23A",
    fontWeight: "600",
  },
  dot: {
    marginHorizontal: 6,
    color: "#67C23A",
  },
  date: {
    fontSize: 12,
    color: "#67C23A",
  },
});
