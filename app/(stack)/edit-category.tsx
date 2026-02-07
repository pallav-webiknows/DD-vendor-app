import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from "react-native";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import AddItemModal from "@/components/common/AddItemBottomSheet";

import { Colors, fontStyle, Typography } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { useCategoryManagementStore } from "@/store/catergoryManagement.store";
import BottomDrawer from "@/components/ui/BottomDrawer";

type ModalType = "CATEGORY" | "SUB_CATEGORY" | "DISH_TYPE" | "DIETARY_TYPE";

const ICON_MAP = {
  CATEGORY: "layers-outline",
  "Sub-Categories": "albums-outline",
  "Dish Types": "restaurant-outline",
  "Dietary Types": "leaf-outline",
};

const EditCategory = () => {
  const {
    categories,
    subCategories,
    dishTypes,
    dietaryTypes,
    loading,
    fetchCategories,
    fetchSubCategories,
    fetchDishTypes,
    fetchDietaryTypes,
    createCategory,
    createSubCategory,
    createDishType,
    createDietaryType,
  } = useCategoryManagementStore();

  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [modalType, setModalType] = useState<ModalType>("CATEGORY");
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (categories.length > 0 && !selectedCategory) {
      selectCategory(categories[0].id);
    }
  }, [categories]);

  const selectCategory = (categoryId: number) => {
    setSelectedCategory(categoryId);
    fetchSubCategories(categoryId);
    fetchDishTypes(categoryId);
    fetchDietaryTypes(categoryId);
  };

  const handleAdd = async (value: string) => {
    const name = value.trim();
    if (!name) return;
    const actions = {
      CATEGORY: () => createCategory(name),
      SUB_CATEGORY: () => {
        if (!selectedCategory) return;
        return createSubCategory(selectedCategory, name);
      },

      DISH_TYPE: () => {
        if (!selectedCategory) return;
        return createDishType(selectedCategory, name);
      },

      DIETARY_TYPE: () => {
        if (!selectedCategory) return;
        return createDietaryType(selectedCategory, name);
      },
    };

    await actions[modalType]();
    setModalVisible(false);
  };

  return (
    <GradientScreen>
      <CommonHeader title="Edit Category" />
      <BottomDrawer heightPercent={0.9}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sheet}
          >
            {/* ================= CATEGORY ================= */}
            <Text style={styles.sectionTitle}>Categories</Text>

            <View style={styles.list}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => selectCategory(cat.id)}
                  style={[
                    styles.chip,
                    selectedCategory === cat.id && styles.activeChip,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selectedCategory === cat.id && styles.activeChipText,
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}

              <AddButton
                onPress={() => {
                  Keyboard.dismiss();
                  setModalType("CATEGORY");
                  setTimeout(() => setModalVisible(true), 150);
                }}
              />
            </View>

            <Section
              title="Sub-Categories"
              data={subCategories}
              loading={loading}
              onAdd={() => {
                Keyboard.dismiss();
                setModalType("SUB_CATEGORY");
                setTimeout(() => setModalVisible(true), 150);
              }}
            />

            <Section
              title="Dish Types"
              data={dishTypes}
              loading={loading}
              onAdd={() => {
                Keyboard.dismiss();
                setModalType("DISH_TYPE");
                setTimeout(() => setModalVisible(true), 150);
              }}
            />

            <Section
              title="Dietary Types"
              data={dietaryTypes}
              loading={loading}
              onAdd={() => {
                setModalType("DIETARY_TYPE");
                setModalVisible(true);
              }}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </BottomDrawer>

      <AddItemModal
        visible={modalVisible}
        title={`Add ${modalType.replace("_", " ")}`}
        placeholder="Enter name"
        onClose={() => setModalVisible(false)}
        onSubmit={handleAdd}
      />
    </GradientScreen>
  );
};

export default EditCategory;

/* ================= REUSABLE COMPONENTS ================= */

const Section = ({ title, data, loading, onAdd }: any) => (
  <View style={styles.sectionCard}>
    <View style={styles.subHeader}>
      <View style={styles.row}>
        <Ionicons name={ICON_MAP[title]} size={24} color={Colors.darkGreen} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>

      <AddButton inline onPress={onAdd} />
    </View>

    {loading ? (
      <ActivityIndicator color={Colors.primary} />
    ) : data.length === 0 ? (
      <Text style={styles.emptyText}>No items added yet</Text>
    ) : (
      <View style={styles.list}>
        {data.map((item: any) => (
          <View key={item.id} style={styles.softChip}>
            <Text style={styles.softChipText}>{item.name}</Text>
          </View>
        ))}
      </View>
    )}
  </View>
);

const AddButton = ({ onPress, inline }: any) => (
  <TouchableOpacity
    onPress={onPress}
    style={[styles.addBtn, inline && styles.inlineBtn]}
  >
    <Ionicons name="add-circle-outline" size={24} color={Colors.darkGreen} />
    <Text style={styles.addText}>Add</Text>
  </TouchableOpacity>
);

/* ======================= STYLES ======================= */

const styles = StyleSheet.create({
  sheet: {
    paddingBottom: 140,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  sectionTitle: {
    fontSize: Typography.body,
    lineHeight: Typography.h1,
    fontFamily: fontStyle.semiBold,
    color: Colors.darkGreen,
  },

  sectionCard: {
    marginTop: 28,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.gray300,
  },

  list: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },

  activeChip: {
    backgroundColor: Colors.lightBackground,
    borderColor: Colors.primary,
    borderWidth: 1,
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },

  chipText: {
    color: Colors.textLight,
    fontFamily: fontStyle.medium,
    fontSize: Typography.small,
  },
  activeChipText: {
    color: Colors.darkGreen,
  },
  softChip: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },

  softChipText: {
    color: Colors.textLight,
    fontFamily: fontStyle.medium,
  },

  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
  },

  inlineBtn: {
    paddingVertical: 0,
  },

  addText: {
    fontSize: Typography.small,
    color: Colors.darkGreen,
    fontFamily: fontStyle.semiBold,
  },

  subHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  emptyText: {
    marginTop: 10,
    color: Colors.textDark,
    opacity: 0.6,
  },
});
