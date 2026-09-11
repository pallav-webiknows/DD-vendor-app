import React, { useMemo, useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Text,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import SearchBar from "@/components/common/SearchBar";
import { UnderLinedTabBar } from "@/components/ui/UnderLinedTabBar";
import { ChipFilledTabBar } from "@/components/ui/ChipLinedTabBar";
import { useCateringStore } from "@/store/cateringStore";
import { Colors, fontStyle, Typography } from "@/theme";
import { useFocusEffect } from "expo-router";
import FoodCard from "@/components/common/FoodCard";
import ConfirmModal from "@/components/ui/ConfirmModel";
import Toast from "react-native-toast-message";

/* ================= BASE URL ================= */
const BASE_URL = process.env.EXPO_PUBLIC_IMAGE_API_URL;

/* ================= SCREEN ================= */

const ManageDishScreen = () => {
  const { fetchDishes, dishes, loading, deleteDish } = useCateringStore();

  const [searchText, setSearchText] = useState("");
  const [foodType, setFoodType] = useState("all");
  const [mealType, setMealType] = useState("all");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  /* ================= FILTER TABS ================= */

  const foodTabs = [
    { key: "all", title: "All" },
    { key: "veg", title: "Veg" },
    { key: "non-veg", title: "Non-Veg" },
    { key: "jain", title: "Jain" },
    { key: "vegan", title: "Vegan" },
  ];

  const mealTabs = [
    { key: "all", title: "All" },
    { key: "breakfast", title: "Breakfast" },
    { key: "lunch", title: "Lunch" },
    { key: "dinner", title: "Dinner" },
  ];

  /* ================= FETCH ================= */

  useFocusEffect(
    React.useCallback(() => {
      const params: any = {};

      if (mealType !== "all") params.type = mealType;
      if (foodType !== "all") params.food_type = foodType;

      fetchDishes(params);
    }, [mealType, foodType]),
  );

  /* ================= SEARCH ================= */

  const filteredData = useMemo(() => {
    if (!searchText.trim()) return dishes;

    return dishes.filter((item: any) =>
      item?.dish_name?.toLowerCase().includes(searchText.toLowerCase()),
    );
  }, [dishes, searchText]);

  /* ================= IMAGE FIX ================= */

  const getImageUrl = (path: string) => {
    if (!path) return undefined;
    return BASE_URL + path.replace(/\\/g, "/");
  };

  /* ================= DELETE ================= */

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      await deleteDish(deleteId);

      Toast.show({
        type: "success",
        text1: "Dish deleted",
      });

      // refetch
      fetchDishes({});
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Delete failed",
        text2: err?.message,
      });
    } finally {
      setDeleteId(null);
    }
  };
  /* ================= UI ================= */

  return (
    <GradientScreen>
      <CommonHeader title="Manage Dish" />

      <View style={styles.container}>
        <SearchBar
          showMicIcon={false}
          placeholder="Search dishes"
          value={searchText}
          onChangeText={setSearchText}
        />

        <ChipFilledTabBar
          tabs={foodTabs}
          activeKey={foodType}
          onTabChange={setFoodType}
        />

        <UnderLinedTabBar
          tabs={mealTabs}
          activeKey={mealType}
          onTabChange={setMealType}
        />

        {loading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredData}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <FoodCard
                image={
                  item.image_url
                    ? { uri: getImageUrl(item.image_url) }
                    : undefined
                }
                title={item.dish_name}
                description={`${item.food_type} • ${item.type}`}
                price={Number(item.price)}
                rating={Number(item.rating || 0)}
                primaryActionText="Edit"
                secondaryActionText="Delete"
                onPrimaryPress={() =>
                  router.push({
                    pathname: "/(stack)/catering-menus/edit-dish",
                    params: {
                      item: JSON.stringify(item),
                    },
                  })
                }
                onSecondaryPress={() => setDeleteId(item.id)}
              />
            )}
          />
        )}

        {/* 🔥 DELETE MODAL */}
        <ConfirmModal
          visible={deleteId !== null}
          title="Delete Dish?"
          description="This action cannot be undone"
          confirmText="Delete"
          cancelText="Cancel"
          confirmColor="#dc2626"
          onCancel={() => setDeleteId(null)}
          onConfirm={handleDelete}
        />
      </View>
    </GradientScreen>
  );
};

export default ManageDishScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },

  list: {
    paddingVertical: 10,
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },

  loadingText: {
    fontFamily: fontStyle.medium,
  },
});
