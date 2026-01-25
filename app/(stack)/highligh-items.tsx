import { View, StyleSheet, FlatList } from "react-native";
import React, { useState } from "react";
import { useLocalSearchParams } from "expo-router";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import SearchBar from "@/components/common/SearchBar";
import FoodCard from "@/components/common/FoodCard";
import { UnderLinedTabBar } from "@/components/ui/UnderLinedTabBar";
import { ChipFilledTabBar } from "@/components/ui/ChipLinedTabBar";

/* -------------------- Dummy Data -------------------- */

const foodList = [
  {
    id: "1",
    image: require("@/assets/png/dish.png"),
    title: "Tomato Soup",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    price: 150,
    oldPrice: 200,
    discountText: "25% OFF",
    rating: 4.5,
    ratingCount: 334,
    time: "15 mins",
    distance: "1 km",
  },
  {
    id: "2",
    image: require("@/assets/png/dish.png"),
    title: "Veg Burger",
    description: "Crispy veg patty with fresh lettuce and sauce.",
    price: 120,
    oldPrice: 160,
    discountText: "20% OFF",
    rating: 4.2,
    ratingCount: 210,
    time: "20 mins",
    distance: "1.5 km",
  },
  {
    id: "3",
    image: require("@/assets/png/dish.png"),
    title: "Paneer Tikka",
    description: "Grilled paneer cubes with Indian spices.",
    price: 220,
    oldPrice: 260,
    discountText: "15% OFF",
    rating: 4.7,
    ratingCount: 540,
    time: "25 mins",
    distance: "2 km",
  },
];

/* -------------------- Tabs -------------------- */

const underlineTabs = [
  { key: "all", title: "All Items" },
  { key: "available", title: "Available" },
  { key: "out_of_stock", title: "Out of Stock" },
];

const chipTabs = [
  { key: "veg", title: "Veg" },
  { key: "non_veg", title: "Non-Veg" },
  { key: "snacks", title: "Snacks" },
  { key: "drinks", title: "Drinks" },
];

/* -------------------- Screen -------------------- */

const EditItemDetail = () => {
  const { title } = useLocalSearchParams();

  const [activeMainTab, setActiveMainTab] = useState("all");
  const [activeChipTab, setActiveChipTab] = useState("veg");

  return (
    <GradientScreen>
      <CommonHeader title={"Highlight items"} />

      <View style={styles.container}>
        <SearchBar
          placeholder="Search items"
          value=""
          onChangeText={() => {}}
          showSearchIcon
          showMicIcon={false}
        />

        <ChipFilledTabBar
          tabs={chipTabs}
          onTabChange={(key) => setActiveChipTab(key)}
        />

        {/* 🔹 Underlined Tabs */}
        <UnderLinedTabBar
          tabs={underlineTabs}
          onTabChange={(key) => setActiveMainTab(key)}
        />

        {/* 🔹 Chip Tabs */}

        {/* 🔹 Food List */}
        <FlatList
          data={foodList}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 12, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <FoodCard
              image={item.image}
              title={item.title}
              description={item.description}
              price={item.price}
              oldPrice={item.oldPrice}
              discountText={item.discountText}
              rating={item.rating}
              ratingCount={item.ratingCount}
              time={item.time}
              distance={item.distance}
              primaryActionText="Edit"
              secondaryActionText="Delete"
              onPrimaryPress={() => console.log("Edit", item.id)}
              onSecondaryPress={() => console.log("Delete", item.id)}
            />
          )}
        />
      </View>
    </GradientScreen>
  );
};

export default EditItemDetail;
const styles = StyleSheet.create({
  container: {
    padding: 16,
    flex: 1,
  },
  list: {
    paddingVertical: 12,
  },
});
