import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import AddItemModal from "@/components/common/AddItemBottomSheet";

import { Colors, fontStyle, Typography } from "@/theme";
import { Ionicons } from "@expo/vector-icons";

type SectionType = "CATEGORY" | "SUB_CATEGORY" | "DISH_TYPE" | "DIETARY_TYPE";

const EditCategory = () => {
  const [category, setCategory] = useState([
    "Main Food",
    "Specialized",
    "Soups",
    "Beverages",
    "Snacks",
  ]);
  const [subCategory, setSubCategory] = useState([
    "Main Course",
    "Desserts",
    "Starters",
  ]);
  const [dishType, setDishType] = useState([
    "Salads",
    "Finger Foods",
    "Grilled",
    "Pasta",
    "Rice",
  ]);
  const [dietaryType, setDietaryType] = useState([
    "Veg",
    "Non-Veg",
    "Vegan",
    "Gluten-Free",
    "Keto",
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionType>("CATEGORY");

  const openModal = (type: SectionType) => {
    setActiveSection(type);
    setModalVisible(true);
  };

  const handleAddItem = (value: string) => {
    if (activeSection === "CATEGORY") setCategory((p) => [...p, value]);
    else if (activeSection === "SUB_CATEGORY")
      setSubCategory((p) => [...p, value]);
    else if (activeSection === "DISH_TYPE") setDishType((p) => [...p, value]);
    else setDietaryType((p) => [...p, value]);
  };

  const handleDelete = (type: SectionType, item: string) => {
    const remove = (arr: string[]) => arr.filter((i) => i !== item);

    if (type === "CATEGORY") setCategory(remove);
    else if (type === "SUB_CATEGORY") setSubCategory(remove);
    else if (type === "DISH_TYPE") setDishType(remove);
    else setDietaryType(remove);
  };

  const renderChip = (item: string, type: SectionType) => (
    <View key={item} style={styles.chip}>
      <Text style={styles.chipText}>{item}</Text>

      <TouchableOpacity onPress={() => handleDelete(type, item)}>
        <Ionicons name="close-circle" size={18} color={Colors.textLight} />
      </TouchableOpacity>
    </View>
  );

  return (
    <GradientScreen>
      <CommonHeader title="Edit Category" />

      <View style={styles.sheet}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          <Section
            title="Category"
            icon="layers-outline"
            data={category}
            onAdd={() => openModal("CATEGORY")}
            renderItem={(i) => renderChip(i, "CATEGORY")}
          />

          <Section
            title="Sub-Category"
            icon="albums-outline"
            data={subCategory}
            onAdd={() => openModal("SUB_CATEGORY")}
            renderItem={(i) => renderChip(i, "SUB_CATEGORY")}
          />

          <Section
            title="Dish Type"
            icon="restaurant-outline"
            data={dishType}
            onAdd={() => openModal("DISH_TYPE")}
            renderItem={(i) => renderChip(i, "DISH_TYPE")}
          />

          <Section
            title="Dietary Type"
            icon="leaf-outline"
            data={dietaryType}
            onAdd={() => openModal("DIETARY_TYPE")}
            renderItem={(i) => renderChip(i, "DIETARY_TYPE")}
          />
        </ScrollView>

        {/* Sticky CTA */}
        <TouchableOpacity style={styles.saveBtn}>
          <Text style={styles.saveText}>Save & Proceed</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Sheet */}
      <AddItemModal
        visible={modalVisible}
        title={
          activeSection === "CATEGORY"
            ? "Add Category"
            : activeSection === "SUB_CATEGORY"
              ? "Add Sub-Category"
              : activeSection === "DISH_TYPE"
                ? "Add Dish Type"
                : "Add Dietary Type"
        }
        placeholder="Enter name"
        onClose={() => setModalVisible(false)}
        onSubmit={handleAddItem}
      />
    </GradientScreen>
  );
};

export default EditCategory;
const Section = ({ title, icon, data, onAdd, renderItem }: any) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Ionicons name={icon} size={18} color={Colors.primary} />
        <Text style={styles.title}>{title}</Text>
      </View>

      <TouchableOpacity onPress={onAdd} style={styles.addBtn}>
        <Ionicons name="add" size={18} color={Colors.primary} />
        <Text style={styles.addMore}>Add</Text>
      </TouchableOpacity>
    </View>

    <View style={styles.list}>{data.map(renderItem)}</View>
  </View>
);
const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    marginTop: 32,
    backgroundColor: Colors.textLight,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },

  section: {
    marginBottom: 24,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  title: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  addMore: {
    fontSize: Typography.small,
    color: Colors.primary,
    fontFamily: fontStyle.medium,
  },

  list: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },

  chipText: {
    color: Colors.textLight,
    fontFamily: fontStyle.medium,
    fontSize: Typography.small,
  },

  saveBtn: {
    position: "absolute",
    bottom: 16,
    left: 20,
    right: 20,
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
  },

  saveText: {
    textAlign: "center",
    color: "#fff",
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.body,
  },
});
