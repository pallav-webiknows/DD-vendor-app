import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  StyleSheet,
  Text,
  Pressable,
  FlatList,
  TextInput,
} from "react-native";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { Colors, fontStyle, Spacing } from "@/theme";
import { useCategoryManagementStore } from "@/store/catergoryManagement.store";
import { useMenuFlowStore } from "@/store/menuFlow.store";
import { useCateringStore } from "@/store/cateringStore";
import Toast from "react-native-toast-message";
import { PrimaryButton } from "@/components/common/primaryButton";
import { ScrollView } from "react-native-gesture-handler";
import { fs } from "@/utils/scale";

const DishManager = () => {
  const [viewMode, setViewMode] = useState<"create" | "list">("create");
  const [selectedListDish, setSelectedListDish] = useState<number | null>(null);
  const { categories, fetchCategories } = useCategoryManagementStore();
  const { items, fetchMenuItems } = useMenuFlowStore();
  const {
    dishes,
    fetchDishes,
    createDishItem,
    fetchDishItems,
    dishItems,
    deleteDishItem,
  } = useCateringStore();

  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedDish, setSelectedDish] = useState<number | null>(null);
  const [selectedItem, setSelectedItem] = useState<number | null>(null);

  const [itemSearch, setItemSearch] = useState("");
  const [dishSearch, setDishSearch] = useState("");

  useEffect(() => {
    fetchCategories();
    fetchDishes();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchMenuItems({ category: selectedCategory });
    }
  }, [selectedCategory]);

  /* FILTER */
  const filteredItems = useMemo(
    () =>
      items.filter((i: any) =>
        i.title?.toLowerCase().includes(itemSearch.toLowerCase()),
      ),
    [items, itemSearch],
  );

  const filteredDishes = useMemo(
    () =>
      dishes.filter((d: any) =>
        d.dish_name?.toLowerCase().includes(dishSearch.toLowerCase()),
      ),
    [dishes, dishSearch],
  );

  const handleAdd = async () => {
    if (!selectedDish || !selectedItem) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Please select both dish and item",
      });
      return;
    }

    try {
      const res = await createDishItem({
        dish_id: selectedDish,
        item_id: selectedItem,
      });

      Toast.show({
        type: "success",
        text1: `${res.message || "Item added to dish successfully"}`,
      });

      // refresh list
      await fetchDishItems(selectedDish);
      setSelectedItem(null);
    } catch (err: any) {
      const message = err?.response?.data?.message || "Something went wrong";

      Toast.show({
        type: "error",
        text1: "Failed to add item",
        text2: message,
      });
    }
  };
  return (
    <GradientScreen>
      <CommonHeader title="Dish Management" />

      <View style={styles.container}>
        {/* TABS */}
        <View style={styles.tabs}>
          {["create", "list"].map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setViewMode(tab as any)}
              style={[styles.tab, viewMode === tab && styles.activeTab]}
            >
              <Text
                style={[styles.tabText, viewMode === tab && styles.activeText]}
              >
                {tab === "create" ? "Create" : "List"}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* ================= CREATE ================= */}
        {viewMode === "create" && (
          <View style={{ flex: 1 }}>
            <FlatList
              data={selectedCategory ? filteredItems : []}
              keyExtractor={(i) => String(i.id)}
              numColumns={3}
              columnWrapperStyle={{ justifyContent: "space-between" }}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 140 }}
              ListHeaderComponent={
                <View>
                  {/* STEP 1 */}
                  <Text style={styles.stepTitle}>Step 1: Select Category</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingVertical: 6 }}
                  >
                    {categories.map((item: any) => (
                      <Chip
                        key={item.id}
                        label={item.name}
                        active={selectedCategory === item.id}
                        onPress={() => {
                          setSelectedCategory(item.id);
                          setSelectedItem(null);
                        }}
                      />
                    ))}
                  </ScrollView>

                  {/* STEP 2 */}
                  <Text style={styles.stepTitle}>
                    Step 2: Search & Select Item
                  </Text>

                  <SearchInput
                    placeholder="🔍 Search items..."
                    value={itemSearch}
                    onChange={setItemSearch}
                  />

                  {!selectedCategory && (
                    <Empty text="👉 Please select a category first" />
                  )}

                  {selectedCategory && filteredItems.length === 0 && (
                    <Empty text="No items found in this category" />
                  )}

                  {/* STEP 3 */}
                  <Text style={styles.stepTitle}>Step 3: Select Dish</Text>

                  <SearchInput
                    placeholder="🔍 Search dishes..."
                    value={dishSearch}
                    onChange={setDishSearch}
                  />

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingVertical: 6 }}
                  >
                    {filteredDishes.map((item: any) => (
                      <Chip
                        key={item.id}
                        label={item.dish_name}
                        active={selectedDish === item.id}
                        onPress={() => setSelectedDish(item.id)}
                      />
                    ))}
                  </ScrollView>

                  {/* SELECTION SUMMARY */}
                  <View style={styles.summaryBox}>
                    <Text style={styles.summaryText}>
                      Selected: {selectedItem ? "1 item" : "No item selected"}
                    </Text>
                  </View>
                </View>
              }
              renderItem={({ item }) => {
                const isVeg = item.is_veg === 1;
                console.log(item);
                return (
                  <Pressable
                    android_ripple={{ color: "#e5e7eb" }}
                    style={[
                      styles.gridCard,
                      selectedItem === item.id && styles.selectedCard,
                    ]}
                    onPress={() => setSelectedItem(item.id)}
                  >
                    <Text numberOfLines={2} style={styles.gridTitle}>
                      {item.title}
                    </Text>

                    <Text style={styles.gridPrice}>
                      ₹{item.sale_price || item.price}
                    </Text>

                    <Text
                      style={[
                        styles.foodType,
                        { color: isVeg ? "green" : "red" },
                      ]}
                    >
                      {isVeg ? "Veg 🟢" : "Non-Veg 🔴"}
                    </Text>
                  </Pressable>
                );
              }}
            />

            {/* FIXED BUTTON */}
            <View style={styles.bottomContainer}>
              <PrimaryButton
                title="Add Item to Dish"
                fullWidth
                onPress={handleAdd}
                disabled={!selectedDish || !selectedItem}
              />
            </View>
          </View>
        )}
        {viewMode === "list" && (
          <View>
            {/* ================= DISH SELECT ================= */}
            <View>
              <Text style={styles.label}>Select Dish</Text>
              <FlatList
                horizontal
                data={dishes}
                keyExtractor={(i) => String(i.id)}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingVertical: 8 }}
                renderItem={({ item }) => (
                  <Chip
                    label={item.dish_name}
                    active={selectedListDish === item.id}
                    onPress={() => {
                      setSelectedListDish(item.id);
                      fetchDishItems(item.id);
                    }}
                  />
                )}
              />
            </View>

            {/* ================= EMPTY STATES ================= */}
            {!selectedListDish ? (
              <Empty text="👉 Select a dish to view items" />
            ) : (dishItems[selectedListDish] || []).length === 0 ? (
              <Empty text="No items found for this dish" />
            ) : (
              <View style={{ marginTop: 20 }}>
                <Text style={styles.label}>
                  Items in{" "}
                  <Text
                    style={{
                      fontFamily: fontStyle.semiBold,
                      color: Colors.primary,
                    }}
                  >
                    {dishes.find((d) => d.id === selectedListDish)?.dish_name}
                  </Text>
                </Text>
                <FlatList
                  data={dishItems[selectedListDish] || []}
                  keyExtractor={(item) => String(item.id)}
                  numColumns={2}
                  columnWrapperStyle={{
                    justifyContent: "space-between",
                  }}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 100 }}
                  renderItem={({ item }) => {
                    const isVeg = item.is_veg === 1;

                    return (
                      <View style={styles.gridItemCard}>
                        {/* TITLE */}
                        <Text numberOfLines={2} style={styles.gridItemTitle}>
                          {item.item_name}
                        </Text>

                        {/* PRICE */}
                        <View style={styles.rowBetween}>
                          <Text style={styles.price}>
                            ₹{item.sale_price || item.item_price}
                          </Text>
                        </View>

                        {/* TYPE */}
                        <Text
                          style={[
                            styles.foodType,
                            { color: isVeg ? "green" : "red" },
                          ]}
                        >
                          {isVeg ? "Veg 🟢" : "Non-Veg 🔴"}
                        </Text>

                        {/* STATUS */}
                        <Text style={styles.status}>
                          {item.availability === "in_stock"
                            ? "In Stock"
                            : "Out of Stock"}
                        </Text>

                        {/* ACTIONS */}
                        <View style={styles.actions}>
                          <Pressable
                            onPress={() =>
                              deleteDishItem(item.id, selectedListDish)
                            }
                          >
                            <Text style={styles.deleteText}>Delete</Text>
                          </Pressable>
                        </View>
                      </View>
                    );
                  }}
                />
              </View>
            )}
          </View>
        )}
      </View>
    </GradientScreen>
  );
};

/* ================= SMALL COMPONENTS ================= */

const Chip = ({ label, active, onPress }: any) => (
  <Pressable
    onPress={onPress}
    style={[styles.chip, active && styles.activeChip]}
  >
    <Text numberOfLines={1} style={{ color: active ? "#fff" : "#000" }}>
      {label}
    </Text>
  </Pressable>
);

const SearchInput = ({ value, onChange, placeholder }: any) => (
  <TextInput
    placeholder={placeholder}
    value={value}
    onChangeText={onChange}
    style={styles.input}
  />
);

const Empty = ({ text }: any) => (
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyText}>{text}</Text>
  </View>
);

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    backgroundColor: "#f9fafb",
    borderTopEndRadius: 20,
    borderTopStartRadius: 20,
    marginTop: 20,
  },

  tabs: {
    flexDirection: "row",
    backgroundColor: Colors.green100,
    borderRadius: 8,
    marginBottom: 10,
    marginTop: Spacing.xl,
  },

  tab: {
    flex: 1,
    padding: 12,
    alignItems: "center",
  },

  activeTab: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
  },

  tabText: {
    color: Colors.darkGreen,
    fontFamily: fontStyle.medium,
  },

  activeText: {
    color: "#fff",
  },

  label: {
    marginTop: 12,
    marginBottom: 6,
    fontFamily: fontStyle.medium,
  },

  activeChip: {
    backgroundColor: Colors.primary,
  },

  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 10,
    marginVertical: 8,
    backgroundColor: "#fff",
  },
  stepTitle: {
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
    marginTop: 16,
    marginBottom: 6,
    color: "#374151",
  },

  summaryBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#f1f5f9",
  },

  summaryText: {
    fontSize: fs(12),
    color: "#475569",
  },

  bottomContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },

  gridCard: {
    width: "31%",
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 14,
    marginBottom: 12,
    marginTop: 6,
    alignItems: "center",
    borderWidth: 1.2,
    borderColor: Colors.gray200,
  },

  selectedCard: {
    borderWidth: 1.2,
    borderColor: Colors.primary,
    backgroundColor: "#ecfdf5",
  },

  gridTitle: {
    fontSize: fs(12),
    textAlign: "center",
  },

  gridPrice: {
    fontSize: fs(13),
    color: Colors.primary,
  },

  bottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },

  emptyContainer: {
    marginTop: 30,
    alignItems: "center",
  },

  emptyText: {
    color: "#999",
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#e5e7eb",
    marginRight: 8,
    marginVertical: 4,
    maxWidth: 140,
    alignSelf: "flex-start",
  },
  itemCard: {
    backgroundColor: "#f4f4f4",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  itemTitle: {
    fontSize: fs(15),
    fontFamily: fontStyle.semiBold,
  },

  price: {
    fontSize: fs(14),
    color: Colors.primary,
  },

  oldPrice: {
    fontSize: fs(12),
    textDecorationLine: "line-through",
    color: "#999",
  },

  status: {
    fontSize: fs(12),
    color: "#666",
  },

  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 16,
    marginTop: 10,
  },

  editText: {
    color: "#2563eb",
  },

  deleteText: {
    color: "#dc2626",
  },
  gridItemCard: {
    width: "48%",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 14,
    marginBottom: 12,

    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  gridItemTitle: {
    fontSize: fs(13),
    fontFamily: fontStyle.semiBold,
    marginBottom: 6,
  },

  foodType: {
    fontSize: fs(11),
    marginTop: 4,
  },

  chipText: {
    fontSize: fs(13),
  },

  activeChipText: {
    color: "#fff",
  },

  dishChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: "#e5e7eb",
    marginRight: 10,
    maxWidth: 140,
  },

  activeDishChip: {
    backgroundColor: Colors.primary,
  },

  dishChipText: {
    fontSize: fs(13),
    color: "#374151",
  },

  activeDishChipText: {
    color: "#fff",
  },
});

export default DishManager;
