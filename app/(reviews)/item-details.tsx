import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import FoodCard from "@/components/Reviews/FoodItemCard";

import { ChipFilledTabBar } from "@/components/ui/ChipLinedTabBar";
import { UnderLinedTabBar } from "@/components/ui/UnderLinedTabBar";

import { Colors, fontStyle, Spacing, Typography } from "@/theme";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";

import { useCategoryManagementStore } from "@/store/catergoryManagement.store";
import { useReviewReportStore } from "@/store/reviewReport.store";
import { router } from "expo-router";

const BASE_URL = process.env.EXPO_PUBLIC_IMAGE_API_URL;
export default function MostOrderedItems() {
  const { width } = useWindowDimensions();

  /* ---------------- RESPONSIVE GRID ---------------- */

  const NUM_COLUMNS = width < 380 ? 2 : width < 768 ? 3 : 4;

  const HORIZONTAL_PADDING = 16;
  const GAP = 12;

  const ITEM_WIDTH =
    (width - HORIZONTAL_PADDING * 2 - GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS;

  /* ---------------- STORES ---------------- */

  const { categories, subCategories, fetchCategories, fetchSubCategories } =
    useCategoryManagementStore();

  const { fetchMostOrderedItems, mostOrderedItems, loading } =
    useReviewReportStore();

  /* ---------------- STATE ---------------- */

  const [activeType, setActiveType] = useState("most");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [activeSubCategory, setActiveSubCategory] = useState<string>("all");

  /* ---------------- FETCH CATEGORIES ---------------- */

  useEffect(() => {
    fetchCategories();
  }, []);

  /* ---------------- WHEN CATEGORY SELECTED ---------------- */

  useEffect(() => {
    if (activeCategory !== "all") {
      fetchSubCategories(Number(activeCategory));
    }
  }, [activeCategory]);

  /* ---------------- FETCH ITEMS ---------------- */

  useEffect(() => {
    fetchMostOrderedItems({
      branch_id: 4,
      category_id: activeCategory !== "all" ? activeCategory : undefined,
      sub_category_id:
        activeSubCategory !== "all" ? activeSubCategory : undefined,
      order_type: activeType,
    });
  }, [activeCategory, activeSubCategory, activeType]);

  /* ---------------- TABS ---------------- */

  const orderTabs = [
    { key: "most", title: "Most Ordered Items" },
    { key: "least", title: "Least Ordered Items" },
  ];

  /* ---------------- CATEGORY TABS ---------------- */

  const categoryTabs = useMemo(() => {
    const apiTabs = categories.map((c) => ({
      key: c.id.toString(),
      title: c.name,
    }));

    return [{ key: "all", title: "All Categories" }, ...apiTabs];
  }, [categories]);

  /* ---------------- SUB CATEGORY TABS ---------------- */

  const subCategoryTabs = useMemo(() => {
    const apiTabs = subCategories.map((c) => ({
      key: c.id.toString(),
      title: c.name,
    }));

    return [{ key: "all", title: "All Sub Categories" }, ...apiTabs];
  }, [subCategories]);

  /* ---------------- MAP FOOD DATA ---------------- */

  const mappedFoods = mostOrderedItems.map((item) => ({
    id: item.id,
    name: item.title,
    orderCount: Number(item.total_orders),
    rating: item.rating ?? 0,
    image: `${BASE_URL}${item.image}`,
  }));

  /* ---------------- UI ---------------- */

  return (
    <GradientScreen>
      <CommonHeader
        title="Menu Analytics"
        onBackPress={() => router.push("/(tabs)/reviews")}
      />

      {/* MOST / LEAST TABS */}

      <UnderLinedTabBar
        tabs={orderTabs}
        activeKey={activeType}
        onTabChange={setActiveType}
      />

      {/* CATEGORY CHIPS */}

      <ChipFilledTabBar
        tabs={categoryTabs}
        activeKey={activeCategory}
        onTabChange={(key) => {
          setActiveCategory(key);
          setActiveSubCategory("all");
        }}
      />

      {/* SUB CATEGORY CHIPS */}

      {activeCategory !== "all" && (
        <ChipFilledTabBar
          tabs={subCategoryTabs}
          activeKey={activeSubCategory}
          onTabChange={setActiveSubCategory}
        />
      )}

      {/* LIST */}

      {loading ? (
        <ActivityIndicator
          size="large"
          color={Colors.darkGreen}
          style={{ marginTop: 40 }}
        />
      ) : (
        <FlatList
          data={mappedFoods}
          keyExtractor={(item) => item.id.toString()}
          numColumns={NUM_COLUMNS}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          columnWrapperStyle={{
            gap: GAP,
            marginBottom: GAP,
          }}
          renderItem={({ item }) => (
            <FoodCard
              width={ITEM_WIDTH}
              name={item.name}
              orderCount={item.orderCount}
              rating={item.rating}
              image={item.image}
            />
          )}
          ListEmptyComponent={<EmptyState />}
        />
      )}
    </GradientScreen>
  );
}

/* ---------------- EMPTY ---------------- */

const EmptyState = () => (
  <View style={styles.emptyWrap}>
    <MaterialCommunityIcons
      name="food-off"
      size={56}
      color={Colors.darkGreen}
    />
    <Text style={styles.emptyTitle}>No Items Found</Text>
    <Text style={styles.emptySub}>Try changing category or order type</Text>
  </View>
);

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },

  emptyWrap: {
    marginTop: 120,
    alignItems: "center",
  },

  emptyTitle: {
    fontSize: Typography.body,
    fontFamily: fontStyle.regular,
    color: Colors.darkGreen,
    marginBottom: Spacing.md,
  },

  emptySub: {
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
    color: Colors.gray600,
  },
});
