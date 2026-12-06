import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import CommonDropdown from "@/components/common/CommonDropDown";
import { Colors, fontStyle, Typography } from "@/theme";
import BottomDrawer from "@/components/ui/BottomDrawer";
import Toast from "react-native-toast-message";

import { useTiffinStore } from "@/store/tiffinStore";
import { useCategoryManagementStore } from "@/store/catergoryManagement.store";
import { useMenuFlowStore } from "@/store/menuFlow.store";
import { useAuthStore } from "@/store/auth.store";
import { homeChefApi } from "@/api/homeChef.api";
import { fs } from "@/utils/scale";

const AddItemsPlan = () => {
  const { user } = useAuthStore();
  const { createTiffinItem, loading } = useTiffinStore();
  const { categories, fetchCategories } = useCategoryManagementStore();
  const { items, fetchMenuItems } = useMenuFlowStore();

  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [menuType, setMenuType] = useState<any>(null);
  const [menuSection, setMenuSection] = useState("");
  const [availability, setAvailability] = useState<"in_stock" | "out_of_stock">(
    "in_stock",
  );

  const [errors, setErrors] = useState<any>({});

  /* ================= FETCH ================= */
  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchMenuItems({ category: selectedCategory.value });
      setSelectedItem(null);
    }
  }, [selectedCategory]);

  /* ================= OPTIONS ================= */

  const categoryOptions = categories?.map((c: any) => ({
    label: c.name,
    value: String(c.id),
  }));

  const itemOptions = items?.map((i: any) => ({
    label: i.title,
    value: String(i.id),
  }));

  const menuTypeOptions = ["breakfast", "lunch", "snack", "dinner"].map(
    (type) => ({
      label: type.charAt(0).toUpperCase() + type.slice(1),
      value: type,
    }),
  );

  /* ================= VALIDATION ================= */

  const validate = () => {
    let newErrors: any = {};

    if (!selectedCategory) newErrors.category = "Select category";
    if (!selectedItem) newErrors.item = "Select item";
    if (!menuType) newErrors.menuType = "Select menu type";
    if (!menuSection.trim()) newErrors.menuSection = "Enter menu section";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async () => {
    if (!validate()) return;

    if (!selectedItem?.value) return;

    try {
      const payload = {
        vendor_id: user?.id,
        item_id: Number(selectedItem.value),
        menu_type: menuType.value,
        is_available: availability === "in_stock",
        menu_section: menuSection.trim(),
      };

      const res = await homeChefApi.addItemInPlan(payload);
      Toast.show({
        type: "success",
        text1: res?.data?.message || "Menu added successfully!",
      });

      /* RESET FORM */
      setSelectedCategory(null);
      setSelectedItem(null);
      setMenuType(null);
      setMenuSection("");
      setAvailability("in_stock");
      setErrors({});
    } catch (err: any) {
      console.log("❌ ERROR:", err);

      Toast.show({
        type: "error",
        text1: "Failed",
        text2: err?.message || "Something went wrong",
      });
    }
  };

  /* ================= UI ================= */

  return (
    <GradientScreen>
      <CommonHeader title="Add Items in Weekly Plan" />

      <BottomDrawer heightPercent={0.86}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          {/* BASIC DETAILS */}
          <View style={styles.cardSection}>
            <Text style={styles.sectionTitle}>Basic Details</Text>

            <CommonDropdown
              label="Select Category"
              options={categoryOptions}
              value={selectedCategory}
              onSelect={(val) => {
                setSelectedCategory(val);
                setErrors((p: any) => ({ ...p, category: null }));
              }}
              error={errors.category}
            />

            <Text style={styles.sectionLabel}>Item</Text>
            <CommonDropdown
              label="Select Item"
              options={selectedCategory ? itemOptions : []}
              value={selectedItem}
              onSelect={(val) => {
                setSelectedItem(val);
                setErrors((p: any) => ({ ...p, item: null }));
              }}
              error={errors.item}
            />
          </View>

          {/* MENU TYPE */}
          <View style={styles.cardSection}>
            <Text style={styles.sectionTitle}>Menu Type</Text>

            <CommonDropdown
              label="Select Menu Type"
              options={menuTypeOptions}
              value={menuType}
              onSelect={(val) => {
                setMenuType(val);
                setErrors((p: any) => ({ ...p, menuType: null }));
              }}
              error={errors.menuType}
            />

            <FloatingInput
              label="Menu Section (e.g. Drinks)"
              value={menuSection}
              onChange={(text) => {
                setMenuSection(text);
                setErrors((p: any) => ({ ...p, menuSection: null }));
              }}
              error={errors.menuSection}
            />
          </View>

          {/* SETTINGS */}
          <View style={styles.cardSection}>
            <Text style={styles.sectionTitle}>Availability</Text>

            <View style={styles.toggleGroup}>
              {[
                { label: "In Stock", value: "in_stock" },
                { label: "Out of Stock", value: "out_of_stock" },
              ].map((item) => (
                <TouchableOpacity
                  key={item.value}
                  onPress={() => setAvailability(item.value as any)}
                  style={[
                    styles.toggleButton,
                    availability === item.value && styles.activeToggle,
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleText,
                      availability === item.value && styles.activeText,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* SUBMIT */}
          <PrimaryButton
            fullWidth
            title={loading ? "Adding..." : "Add Menu"}
            onPress={handleSubmit}
            disabled={loading}
          />
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default AddItemsPlan;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    paddingBottom: 20,
    gap: 14,
    paddingHorizontal: 10,
  },

  cardSection: {
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
    marginBottom: 10,
    color: Colors.textDark,
  },

  sectionLabel: {
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
    marginTop: 10,
    color: Colors.textDark,
  },

  toggleGroup: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },

  toggleButton: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.gray300,
    alignItems: "center",
  },

  activeToggle: {
    backgroundColor: Colors.primary + "20",
    borderColor: Colors.primary,
  },

  toggleText: {
    color: Colors.gray600,
    fontFamily: fontStyle.medium,
  },

  activeText: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },
});
