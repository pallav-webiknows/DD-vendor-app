import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import React from "react";
import { useRouter } from "expo-router";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { Ionicons } from "@expo/vector-icons";

const categories = [
  {
    id: "main",
    title: "Main Food Categories",
  },
  {
    id: "specialized",
    title: "Specialized Categories",
  },
  {
    id: "dietary",
    title: "Dietary & Health-Based Categories",
  },
  {
    id: "international",
    title: "International Cuisine Categories",
  },
  {
    id: "custom",
    title: "Custom Categories (Vendor-Specific)",
  },
];

const AddNewItem = () => {
  const router = useRouter();

  const handlePress = (id: string, title: string) => {
    router.push({
      pathname: "/(stack)/edit-item-detail",
      params: { id, title },
    });
  };

  return (
    <GradientScreen>
      <CommonHeader title="Edit Item" />

      <View style={styles.container}>
        {categories.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => handlePress(item.id, item.title)}
          >
            <Text style={styles.text}>{item.title}</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        ))}
      </View>
    </GradientScreen>
  );
};

export default AddNewItem;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 16,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    // shadow (iOS)
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },

    // shadow (Android)
    elevation: 2,
  },
  text: {
    fontSize: 15,
    color: "#1f2937",
    fontWeight: "500",
  },
});
