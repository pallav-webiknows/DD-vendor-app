import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Text,
  ActivityIndicator,
  Alert,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import SearchBar from "@/components/common/SearchBar";
import FoodCard from "@/components/common/FoodCard";
import { UnderLinedTabBar } from "@/components/ui/UnderLinedTabBar";
import { ChipFilledTabBar } from "@/components/ui/ChipLinedTabBar";
import { useMenuFlowStore } from "@/store/menuFlow.store";
import { useCategoryManagementStore } from "@/store/catergoryManagement.store";
import { Colors, fontStyle, Typography } from "@/theme";
import Toast from "react-native-toast-message";
import ConfirmModal from "@/components/ui/ConfirmModel";
import { useFocusEffect } from "expo-router";
import { useOnboardingStore } from "@/store/onboarding.store";
import { getVendorServiceType } from "@/constants/vendorService";
import { fs } from "@/utils/scale";
const BASE_URL = process.env.EXPO_PUBLIC_IMAGE_API_URL;
/* -------------------- Screen -------------------- */

const EditItemDetail = () => {
  const { categoryId, categoryName } = useLocalSearchParams<{
    categoryId: string;
    categoryName: string;
  }>();

  const { fetchMenuItems, items, loading, deleteMenuItem } = useMenuFlowStore();
  const activeModeId = useOnboardingStore((s) => s.activeModeId);
  const vendorServiceType = getVendorServiceType(activeModeId);

  const {
    subCategories,
    dishTypes,
    loading: categoryLoading,
    fetchSubCategories,
    fetchDishTypes,
  } = useCategoryManagementStore();

  /* -------------------- Local State -------------------- */
  const [searchText, setSearchText] = useState("");

  // ✅ Controlled tab states
  const [activeSubCategoryKey, setActiveSubCategoryKey] = useState("all");
  const [activeDishTypeKey, setActiveDishTypeKey] = useState("all");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const selectedSubCategory =
    activeSubCategoryKey === "all" ? null : Number(activeSubCategoryKey);

  const selectedDishType =
    activeDishTypeKey === "all" ? null : Number(activeDishTypeKey);

  /* -------------------- Fetch Categories -------------------- */
  useEffect(() => {
    if (!categoryId) return;

    fetchSubCategories(Number(categoryId));
    fetchDishTypes(Number(categoryId));
  }, [categoryId]);

  /* -------------------- Fetch Items -------------------- */

  useEffect(() => {
    if (!categoryId) return;
    const category = Number(categoryId);
    if (!Number.isFinite(category)) return;
    const params: {
      category: number;
      vendor_service_type?: string;
      sub_category?: number;
      dish_type?: number;
    } = {
      category,
    };

    if (selectedSubCategory !== null) {
      params.sub_category = selectedSubCategory;
    }

    if (selectedDishType !== null) {
      params.dish_type = selectedDishType;
    }

    if (vendorServiceType) {
      params.vendor_service_type = vendorServiceType;
    }

    fetchMenuItems(params);
  }, [categoryId, selectedSubCategory, selectedDishType, vendorServiceType]);

  /* -------------------- Tabs -------------------- */
  const subCategoryTabs = useMemo(
    () => [
      { key: "all", title: "All" },
      ...subCategories.map((item) => ({
        key: String(item.id),
        title: item.name,
      })),
    ],
    [subCategories],
  );

  const dishTypeTabs = useMemo(
    () => [
      { key: "all", title: "All Items" },
      ...dishTypes.map((item) => ({
        key: String(item.id),
        title: item.name,
      })),
    ],
    [dishTypes],
  );

  /* -------------------- Search Filter -------------------- */
  const filteredItems = useMemo(() => {
    const query = searchText?.trim() ?? "";

    if (!query) return items;

    return items.filter(
      (item) =>
        item?.title && item.title.toLowerCase().includes(query.toLowerCase()),
    );
  }, [items, searchText]);

  /* -------------------- Render -------------------- */
  return (
    <GradientScreen>
      <CommonHeader title={String(categoryName)} />

      <View style={styles.container}>
        {/* 🔍 Search */}
        <SearchBar
          placeholder="Search items"
          value={searchText}
          onChangeText={setSearchText}
          showSearchIcon
          showMicIcon={false}
        />

        {/* 🧩 Sub Categories (CONTROLLED) */}
        <ChipFilledTabBar
          tabs={subCategoryTabs}
          activeKey={activeSubCategoryKey}
          onTabChange={setActiveSubCategoryKey}
        />

        {/* 📌 Dish Types (CONTROLLED) */}
        <UnderLinedTabBar
          tabs={dishTypeTabs}
          activeKey={activeDishTypeKey}
          onTabChange={setActiveDishTypeKey}
        />

        {loading || categoryLoading ? (
          <View style={styles.LoaderContainer}>
            <ActivityIndicator size="large" color={Colors.darkGreen} />
            <Text style={styles.label}>Loading Items...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredItems}
            keyExtractor={(item) => String(item.id)}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listContent,
              filteredItems.length === 0 && styles.centerContent,
            ]}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons
                  name="fast-food-outline"
                  size={56}
                  color={Colors.darkGreen}
                />
                <Text style={styles.emptyTitle}>No items found</Text>
                <Text style={styles.emptyText}>
                  {searchText
                    ? "Try searching with a different keyword"
                    : "No items available in this category"}
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const imageUrl =
                item.product_image && BASE_URL
                  ? `${BASE_URL}${item.product_image.replace(/\\/g, "/")}`
                  : undefined;

              return (
                <FoodCard
                  image={imageUrl ? { uri: imageUrl } : undefined}
                  title={item.title}
                  description={item.description}
                  price={Number(item.sale_price ?? item.price)}
                  oldPrice={item.sale_price ? Number(item.price) : undefined}
                  discountText={
                    item.discount ? `${item.discount}% OFF` : undefined
                  }
                  rating={item.rating ?? 0}
                  ratingCount={item.review ?? 0}
                  primaryActionText="Edit"
                  secondaryActionText="Delete"
                  onPrimaryPress={() =>
                    router.push({
                      pathname: "/edit-item-form",
                      params: {
                        item: JSON.stringify(item),
                      },
                    })
                  }
                  onSecondaryPress={() => setDeleteId(item.id)}
                />
              );
            }}
          />
        )}
        <ConfirmModal
          visible={deleteId !== null}
          title="Delete Item?"
          description="This action cannot be undone."
          image={require("@/assets/png/delete_popup.png")}
          confirmText="Delete"
          cancelText="Cancel"
          confirmColor="#dc2626"
          onCancel={() => setDeleteId(null)}
          onConfirm={async () => {
            if (!deleteId) return;

            try {
              await deleteMenuItem(deleteId);
              Toast.show({
                type: "success",
                text1: "Item deleted",
              });
            } catch (error: any) {
              Toast.show({
                type: "error",
                text1: "Delete failed",
                text2: error?.message || "Something went wrong",
              });
            } finally {
              setDeleteId(null);
            }
          }}
        />
      </View>
    </GradientScreen>
  );
};

export default EditItemDetail;

/* -------------------- Styles -------------------- */

const styles = StyleSheet.create({
  container: {
    padding: 16,
    flex: 1,
  },
  listContent: {
    paddingVertical: 12,
    flexGrow: 1,
  },
  centerContent: {
    justifyContent: "center",
  },
  LoaderContainer: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    flex: 1,
  },
  label: {
    marginTop: 8,
    fontSize: Typography.h3,
    color: Colors.darkGreen,
    fontFamily: fontStyle.semiBold,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
  },
  emptyContainer: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  listWrapper: {
    flex: 1,
    marginTop: 8,
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: Typography.h2,
    fontWeight: "600",
    color: Colors.darkGreen,
  },
  emptyText: {
    marginTop: 6,
    fontSize: fs(14),
    color: Colors.darkGreen,
    textAlign: "center",
  },
});
