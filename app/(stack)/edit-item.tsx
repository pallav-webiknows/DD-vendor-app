import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from "react-native";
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

  /* ---------------- RENDER ITEM ---------------- */

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => handlePress(item.id, item.name)}
    >
      <Text style={styles.text}>{item.name}</Text>
      <Ionicons name="chevron-forward" size={22} color={Colors.gray600} />
    </TouchableOpacity>
  );

  /* ---------------- EMPTY ---------------- */

  const EmptyState = () => (
    <View style={styles.empty}>
      <Ionicons name="fast-food-outline" size={42} color={Colors.gray600} />
      <Text style={styles.emptyText}>No items found</Text>
    </View>
  );

  /* ---------------- UI ---------------- */

  return (
    <GradientScreen>
      <CommonHeader title="Edit Item" />

      <FlatList
        data={categories}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        /* spacing */
        contentContainerStyle={styles.container}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
        /* empty */
        ListEmptyComponent={!loading ? <EmptyState /> : null}
        /* loading */
        ListFooterComponent={
          loading ? (
            <ActivityIndicator
              style={{ marginTop: 20 }}
              color={Colors.darkGreen}
            />
          ) : null
        }
        /* performance */
        initialNumToRender={10}
        windowSize={7}
        removeClippedSubviews
      />
    </GradientScreen>
  );
};

export default EditMenuItems;

/* ---------------------------------- */
/* Styles */
/* ---------------------------------- */

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },

  card: {
    backgroundColor: Colors.textLight,
    borderRadius: Radius.sm,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },

  text: {
    fontSize: Typography.h3,
    color: Colors.textDark,
    fontFamily: fontStyle.medium,
  },

  empty: {
    flex: 1,
    marginTop: 160,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyText: {
    marginTop: 10,
    color: Colors.gray600,
  },
});
