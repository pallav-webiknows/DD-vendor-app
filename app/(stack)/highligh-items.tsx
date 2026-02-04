import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Text,
  ActivityIndicator,
  Pressable,
  TouchableOpacity,
} from "react-native";
import { router } from "expo-router";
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

const formatDate = (date: string) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString();
};
const formatTime = (time: string) =>
  new Date(`1970-01-01T${time}`).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
const HighLightItems = () => {
  const {
    fetchMenuItems,
    fetchHighlightItems,
    items,
    highlightItems,
    loading,
    clearHighlightItem,
  } = useMenuFlowStore();

  const {
    categories,
    subCategories,
    dishTypes,
    loading: categoryLoading,
    fetchCategories,
    fetchSubCategories,
    fetchDishTypes,
  } = useCategoryManagementStore();

  /* -------------------- Local State -------------------- */

  const [searchText, setSearchText] = useState("");

  // 🔁 Page mode
  const [viewMode, setViewMode] = useState<"all" | "highlighted">(
    "highlighted",
  );

  // 🔖 Tabs
  const [activeCategoryKey, setActiveCategoryKey] = useState("all");
  const [activeSubCategoryKey, setActiveSubCategoryKey] = useState("all");
  const [activeDishTypeKey, setActiveDishTypeKey] = useState("all");

  const selectedCategory =
    activeCategoryKey === "all" ? null : Number(activeCategoryKey);
  const selectedSubCategory =
    activeSubCategoryKey === "all" ? null : Number(activeSubCategoryKey);
  const selectedDishType =
    activeDishTypeKey === "all" ? null : Number(activeDishTypeKey);

  /* -------------------- Initial Fetch -------------------- */

  useEffect(() => {
    fetchCategories();
    fetchHighlightItems();
  }, []);

  /* -------------------- When Category Changes -------------------- */

  useEffect(() => {
    if (!selectedCategory) return;

    setActiveSubCategoryKey("all");
    setActiveDishTypeKey("all");

    fetchSubCategories(selectedCategory);
    fetchDishTypes(selectedCategory);
  }, [selectedCategory]);

  /* -------------------- Fetch Menu Items -------------------- */

  useEffect(() => {
    fetchMenuItems({
      category: selectedCategory ?? undefined,
      sub_category: selectedSubCategory ?? undefined,
      dish_type: selectedDishType ?? undefined,
    });
  }, [selectedCategory, selectedSubCategory, selectedDishType]);

  /* -------------------- Tabs -------------------- */

  const categoryTabs = useMemo(
    () => [
      { key: "all", title: "All Categories" },
      ...categories.map((c) => ({
        key: String(c.id),
        title: c.name,
      })),
    ],
    [categories],
  );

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

  /* -------------------- Data Switch -------------------- */

  const listData = useMemo(() => {
    const source = viewMode === "all" ? items : highlightItems;

    if (!searchText.trim()) return source;

    return source.filter((item) =>
      (item.title || item.menu_item_name)
        ?.toLowerCase()
        .includes(searchText.toLowerCase()),
    );
  }, [items, highlightItems, searchText, viewMode]);

  /* -------------------- Render -------------------- */

  const BASE_URL = "https://deardabba.webiknows.cloud/";

  return (
    <GradientScreen>
      <CommonHeader title="Highlight Items" />

      <View style={styles.container}>
        {/* 🔍 Search */}
        {viewMode === "all" && (
          <>
            {/* 🔍 Search */}
            <SearchBar
              placeholder="Search items"
              value={searchText}
              onChangeText={setSearchText}
              showSearchIcon
              showMicIcon={false}
            />

            {/* 🟢 Categories */}
            <ChipFilledTabBar
              tabs={categoryTabs}
              activeKey={activeCategoryKey}
              onTabChange={setActiveCategoryKey}
            />

            {/* 🧩 Sub Categories */}
            <ChipFilledTabBar
              tabs={subCategoryTabs}
              activeKey={activeSubCategoryKey}
              onTabChange={setActiveSubCategoryKey}
            />

            {/* 📌 Dish Types */}
            <UnderLinedTabBar
              tabs={dishTypeTabs}
              activeKey={activeDishTypeKey}
              onTabChange={setActiveDishTypeKey}
            />
          </>
        )}

        {/* 🔁 MODE SWITCH */}
        <View style={styles.switchContainer}>
          <Pressable
            style={[
              styles.switchTab,
              viewMode === "highlighted" && styles.activeTab,
            ]}
            onPress={() => setViewMode("highlighted")}
          >
            <Text
              style={[
                styles.switchText,
                viewMode === "highlighted" && styles.activeText,
              ]}
            >
              Highlighted Items
            </Text>
          </Pressable>
          <Pressable
            style={[styles.switchTab, viewMode === "all" && styles.activeTab]}
            onPress={() => setViewMode("all")}
          >
            <Text
              style={[
                styles.switchText,
                viewMode === "all" && styles.activeText,
              ]}
            >
              All Items
            </Text>
          </Pressable>
        </View>

        {/* 📃 LIST */}
        {loading || categoryLoading ? (
          <View style={styles.LoaderContainer}>
            <ActivityIndicator size="large" />
            <Text>Loading...</Text>
          </View>
        ) : viewMode === "all" ? (
          /* ================= ALL ITEMS ================= */
          <FlatList
            data={listData} // items
            keyExtractor={(item) => String(item.id)}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <FoodCard
                image={
                  item.product_image
                    ? {
                        uri: `${BASE_URL}${item.product_image.replace(/\\/g, "/")}`,
                      }
                    : undefined
                }
                title={item.title}
                description={item.description}
                price={Number(item.sale_price ?? item.price)}
                primaryActionText="Highlight Item"
                onPrimaryPress={() =>
                  router.push({
                    pathname: "/highlight-item-form",
                    params: { item: JSON.stringify(item) },
                  })
                }
              />
            )}
          />
        ) : (
          /* ================= HIGHLIGHTED ITEMS ================= */
          <FlatList
            data={highlightItems}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <HighlightCard
                item={item}
                onClear={async (id: number) => {
                  await clearHighlightItem(id);
                }}
              />
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No highlighted items found</Text>
            }
          />
        )}
      </View>
    </GradientScreen>
  );
};

export default HighLightItems;
const HighlightCard = ({ item, onClear }: any) => {
  return (
    <View style={styles.card}>
      {/* ---------- HEADER ---------- */}
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Ionicons name="star" size={16} color="#facc15" />
          <Text style={styles.title} numberOfLines={1}>
            {item.menu_item_name}
          </Text>
        </View>

        <View style={styles.tagBadge}>
          <Text style={styles.tagText}>
            {item.tag.replace("_", " ").toUpperCase()}
          </Text>
        </View>
      </View>

      {/* ---------- DATE RANGE ---------- */}
      <View style={styles.dateRow}>
        <Ionicons name="calendar-outline" size={14} color="#6b7280" />
        <Text style={styles.date}>
          Active: {formatDate(item.start_date)} – {formatDate(item.end_date)}
        </Text>
      </View>

      {/* ---------- AVAILABILITY ---------- */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Availability</Text>

        {!item.days || item.days.length === 0 ? (
          /* ---------------- ALL TIME ---------------- */
          <View style={styles.allTimeRow}>
            <Ionicons name="time-outline" size={14} color="#6b7280" />
            <Text style={styles.allTimeText}>All Days • All Time</Text>
          </View>
        ) : (
          /* ---------------- DAY WISE ---------------- */
          item.days.map((day: any) => (
            <View key={day.day_of_week} style={styles.dayBlock}>
              <Text style={styles.dayTitle}>{day.day_of_week}</Text>

              {day.slots?.length ? (
                day.slots.map((slot: any, index: number) => (
                  <View key={index} style={styles.slotRow}>
                    <Ionicons name="time-outline" size={12} color="#6b7280" />
                    <Text style={styles.slotText}>
                      {formatTime(slot.start_time)} –{" "}
                      {formatTime(slot.end_time)}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.allDayText}>All Day</Text>
              )}
            </View>
          ))
        )}
      </View>

      {/* ---------- ACTION ---------- */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.clearBtn}
          onPress={() => onClear(item.id)}
        >
          <Ionicons name="trash-outline" size={14} color="#ef4444" />
          <Text style={styles.clearText}>Remove Highlight</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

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
    fontSize: Typography.h3,
    color: Colors.darkGreen,
    fontFamily: fontStyle.semiBold,
  },
  emptyContainer: {
    alignItems: "center",
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: Typography.h2,
    fontWeight: "600",
    color: Colors.darkGreen,
  },
  emptyText: {
    marginTop: 6,
    fontSize: 14,
    color: Colors.darkGreen,
    textAlign: "center",
  },

  switchContainer: {
    flexDirection: "row",
    backgroundColor: "#e5e7eb",
    borderRadius: 10,
    marginVertical: 12,
  },
  switchTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  switchText: {
    fontSize: 14,
    color: "#555",
  },
  allTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
  },

  allTimeText: {
    color: "#6b7280",
    fontSize: 13,
    fontWeight: "500",
  },

  allDayText: {
    color: "#9ca3af",
    fontSize: 12,
    marginTop: 4,
  },

  activeTab: {
    backgroundColor: "#16a34a",
    borderRadius: 10,
  },
  activeText: {
    color: "#fff",
    fontWeight: "600",
  },

  list: {
    paddingBottom: 40,
  },
  card: {
    backgroundColor: Colors.lightBackground,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },

  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },

  tagBadge: {
    backgroundColor: "#ecfeff",
    borderColor: "#06b6d4",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },

  tagText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#0891b2",
  },

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  date: {
    fontSize: 13,
    color: "#374151",
  },

  actions: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "flex-end",
  },

  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ef4444",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },

  clearText: {
    color: "#ef4444",
    fontSize: 13,
    fontWeight: "500",
  },
  section: {
    marginTop: 14,
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },

  dayBlock: {
    marginBottom: 10,
  },

  dayTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },

  slotRow: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
    marginBottom: 4,
  },

  slotText: {
    marginLeft: 6,
    fontSize: 12,
    color: "#374151",
  },
});
