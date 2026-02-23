import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import FoodCard from "@/components/Reviews/FoodItemCard";

import { ChipFilledTabBar } from "@/components/ui/ChipLinedTabBar";
import { UnderLinedTabBar } from "@/components/ui/UnderLinedTabBar";
import { Colors, fontStyle, Spacing, Typography } from "@/theme";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import React, { useMemo, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
} from "react-native";

/* ---------------- FAKE DATA ---------------- */

const FOOD_ITEMS = [
  {
    id: "1",
    name: "Burger King",
    date: "12 Feb 2025",
    orderCount: 212,
    rating: 4.5,
    category: "main",
  },
  {
    id: "2",
    name: "Samosa",
    date: "12 Feb 2025",
    orderCount: 95,
    rating: 4.2,
    category: "starter",
  },
  {
    id: "3",
    name: "Fish Masala",
    date: "12 Feb 2025",
    orderCount: 178,
    rating: 4.6,
    category: "main",
  },
  {
    id: "4",
    name: "Paneer Tikka",
    date: "10 Feb 2025",
    orderCount: 60,
    rating: 4.1,
    category: "special",
  },
  {
    id: "5",
    name: "Veg Biryani",
    date: "09 Feb 2025",
    orderCount: 140,
    rating: 4.4,
    category: "main",
  },
  {
    id: "6",
    name: "French Fries",
    date: "08 Feb 2025",
    orderCount: 40,
    rating: 4.0,
    category: "starter",
  },
];

/* ---------------- SCREEN ---------------- */

export default function AllReviews() {
  const { width } = useWindowDimensions();

  /* ---------------- RESPONSIVE GRID ---------------- */

  const NUM_COLUMNS =
    width < 380 ? 2 :
    width < 768 ? 3 : 4;

  const HORIZONTAL_PADDING = 16;
  const GAP = 12;

  const ITEM_WIDTH =
    (width - HORIZONTAL_PADDING * 2 - GAP * (NUM_COLUMNS - 1)) /
    NUM_COLUMNS;

  const [activeType, setActiveType] = useState("most");
  const [activeCategory, setActiveCategory] = useState("all");

  /* ---------------- TABS ---------------- */

  const topTabs = [
    { key: "most", title: "Most Ordered Items" },
    { key: "least", title: "Least Ordered Items" },
  ];

  const categoryTabs = [
    { key: "all", title: "Main Food Categories" },
    { key: "special", title: "Specialized Categories" },
    { key: "starter", title: "Appetizers & Starters" },
    { key: "main", title: "Main Course" },
  ];

  /* ---------------- FILTER LOGIC ---------------- */

  const filteredData = useMemo(() => {
    let data = [...FOOD_ITEMS];

    // Sort by most / least ordered
    data.sort((a, b) =>
      activeType === "most"
        ? b.orderCount - a.orderCount
        : a.orderCount - b.orderCount
    );

    // Category filter
    if (activeCategory !== "all") {
      data = data.filter((item) => item.category === activeCategory);
    }

    return data;
  }, [activeType, activeCategory]);

  /* ---------------- RENDER ---------------- */

  return (
    <GradientScreen>
      <CommonHeader title="Menu" />

      <UnderLinedTabBar
        tabs={topTabs}
        activeKey={activeType}
        onTabChange={setActiveType}
      />

      <ChipFilledTabBar
        tabs={categoryTabs}
        activeKey={activeCategory}
        onTabChange={setActiveCategory}
      />

      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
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
            date={item.date}
            orderCount={item.orderCount}
            rating={item.rating}
            image="https://images.unsplash.com/photo-1594007654729-407eedc4be65"
          />
        )}
        ListEmptyComponent={<EmptyState />}
      />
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
    <Text style={styles.emptySub}>
      Try changing category or order type
    </Text>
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