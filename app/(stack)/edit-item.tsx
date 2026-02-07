import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import React, { useEffect } from "react";
import { useRouter } from "expo-router";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { Ionicons } from "@expo/vector-icons";
import { useCategoryManagementStore } from "@/store/catergoryManagement.store";
import { Colors, fontStyle, Radius, Spacing, Typography } from "@/theme";

const EditMenuItems = () => {
  const router = useRouter();

  const { categories, loading, fetchCategories } = useCategoryManagementStore();

  useEffect(() => {
    fetchCategories();
  }, []);

  const handlePress = (id: number, name: string) => {
    router.push({
      pathname: "/(stack)/edit-item-detail",
      params: {
        categoryId: String(id),
        categoryName: name,
      },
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
            onPress={() => handlePress(item.id, item.name)}
          >
            <Text style={styles.text}>{item.name}</Text>
            <Ionicons name="chevron-forward" size={24} color={Colors.gray600} />
          </TouchableOpacity>
        ))}

        {!loading && categories.length === 0 && (
          <View style={styles.empty}>
            <Ionicons
              name="folder-open-outline"
              size={42}
              color={Colors.gray600}
            />
            <Text style={styles.emptyText}>No items found</Text>
          </View>
        )}
      </View>
    </GradientScreen>
  );
};

export default EditMenuItems;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  card: {
    backgroundColor: Colors.textLight,
    borderRadius: Radius.sm,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 1,
  },
  text: {
    fontSize: Typography.h3,
    color: Colors.textDark,
    fontFamily: fontStyle.medium,
  },
  empty: {
    alignItems: "center",
    marginTop: 80,
  },
  emptyText: {
    marginTop: 10,
    color: Colors.gray600,
  },
});
