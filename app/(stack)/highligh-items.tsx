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
import ConfirmModal from "@/components/ui/ConfirmModel";
import Toast from "react-native-toast-message";
import { fs } from "@/utils/scale";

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
  const [deleteId, setDeleteId] = useState<number | null>(null);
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

  const BASE_URL = process.env.EXPO_PUBLIC_IMAGE_API_URL;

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
              <HighlightCard item={item} onClear={clearHighlightItem} />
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
const HighlightCard = ({
  item,
  onClear,
}: {
  item: any;
  onClear: (id: number) => Promise<void>;
}) => {
  const hasDays = item.days && item.days.length > 0;
  const [deleteId, setDeleteId] = useState<number | null>(null);
  return (
    <View style={styles.card}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>
            {item.menu_item_name}
          </Text>

          <View style={styles.datePill}>
            <Ionicons name="calendar-outline" size={13} color="#6b7280" />
            <Text style={styles.dateText}>
              {formatDate(item.start_date)} – {formatDate(item.end_date)}
            </Text>
          </View>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.tag.replace("_", " ")}</Text>
        </View>
      </View>

      {/* DIVIDER */}
      <View style={styles.divider} />

      {/* AVAILABILITY */}
      <Text style={styles.sectionTitle}>Availability</Text>

      {!hasDays ? (
        <View style={styles.fullTimePill}>
          <Ionicons name="time-outline" size={14} color="#059669" />
          <Text style={styles.fullTimeText}>All Days • All Time</Text>
        </View>
      ) : (
        <View style={styles.daysWrap}>
          {item.days.map((day: any) => (
            <View key={day.day_of_week} style={styles.dayCard}>
              <Text style={styles.dayName}>{day.day_of_week}</Text>

              {day.slots?.length ? (
                day.slots.map((slot: any, i: number) => (
                  <Text key={i} style={styles.timeText}>
                    {formatTime(slot.start_time)} – {formatTime(slot.end_time)}
                  </Text>
                ))
              ) : (
                <Text style={styles.timeText}>All Day</Text>
              )}
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => setDeleteId(item.id)}
      >
        <Ionicons name="trash-outline" size={15} color="#dc2626" />
        <Text style={styles.deleteText}>Remove Highlight</Text>
      </TouchableOpacity>
      <ConfirmModal
        visible={deleteId !== null}
        title="Remove Highlight?"
        description="This highlighted item will be removed."
        image={require("@/assets/png/delete_popup.png")}
        confirmText="Remove"
        cancelText="Cancel"
        confirmColor="#dc2626"
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;

          try {
            await onClear(deleteId);

            Toast.show({
              type: "success",
              text1: "Highlight removed successfully",
            });
          } catch (error: any) {
            Toast.show({
              type: "error",
              text1: "Failed to remove highlight",
              text2: error?.message || "Something went wrong",
            });
          } finally {
            setDeleteId(null);
          }
        }}
      />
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
    fontSize: fs(14),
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
    fontSize: fs(14),
    color: "#555",
  },
  allTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
  },

  allTimeText: {
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
    fontSize: Typography.small,
  },

  allDayText: {
    color: "#9ca3af",
    fontSize: fs(12),
    marginTop: 4,
  },

  activeTab: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
  },
  activeText: {
    color: Colors.textLight,
    fontFamily: fontStyle.regular,
    fontSize: Typography.small,
  },

  list: {
    paddingBottom: 40,
  },
  card: {
    backgroundColor: Colors.textLight,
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
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  tagBadge: {
    backgroundColor: Colors.lightBackground,
    borderColor: Colors.primary,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },

  tagText: {
    fontSize: fs(11),
    fontWeight: "600",
    color: Colors.darkGreen,
  },

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  date: {
    fontSize: fs(13),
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
    fontSize: fs(13),
    fontWeight: "500",
  },
  section: {
    marginTop: 14,
  },

  dayBlock: {
    marginBottom: 10,
  },

  dayTitle: {
    fontSize: fs(13),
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
    fontSize: fs(12),
    color: "#374151",
  },

  /* ================= HEADER ================= */

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  titleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },

  badge: {
    backgroundColor: Colors.lightBackground,
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  badgeText: {
    fontSize: fs(11),
    fontWeight: "600",
    color: Colors.darkGreen,
    textTransform: "capitalize",
  },

  /* ================= INFO ROW ================= */

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 14,
  },

  infoText: {
    fontSize: fs(13),
    color: "#6b7280",
  },

  timeChip: {
    backgroundColor: "#e5e7eb",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginBottom: 4,
  },

  /* ================= DELETE ================= */

  datePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    alignSelf: "flex-start",
  },

  dateText: {
    fontSize: fs(12),
    color: "#6b7280",
  },

  divider: {
    height: 1,
    backgroundColor: "#f3f4f6",
    marginVertical: 16,
  },

  sectionTitle: {
    fontSize: fs(14),
    fontWeight: "600",
    marginBottom: 10,
    color: "#374151",
  },

  daysWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  dayCard: {
    backgroundColor: "#f9fafb",
    padding: 12,
    borderRadius: 14,
    minWidth: 120,
  },

  dayName: {
    fontSize: fs(13),
    fontWeight: "600",
    marginBottom: 6,
    color: "#111827",
  },

  timeText: {
    fontSize: fs(12),
    color: "#6b7280",
    marginBottom: 4,
  },

  fullTimePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#ecfdf5",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    alignSelf: "flex-start",
  },

  fullTimeText: {
    fontSize: fs(13),
    fontWeight: "600",
    color: "#059669",
  },

  deleteBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fee2e2",
    backgroundColor: "#fff",
  },

  deleteText: {
    color: "#dc2626",
    fontWeight: "600",
    fontSize: fs(13),
  },
});
