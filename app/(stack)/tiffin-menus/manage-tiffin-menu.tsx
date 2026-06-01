import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Switch,
} from "react-native";
import React, { use, useEffect, useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { useTranslation } from "react-i18next";
import { Colors, fontStyle, Typography } from "@/theme";
import { useTiffinStore } from "@/store/tiffinStore";
import CommonDropdown from "@/components/common/CommonDropDown";
import { useMenuFlowStore } from "@/store/menuFlow.store";
import { useCategoryManagementStore } from "@/store/catergoryManagement.store";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import Toast from "react-native-toast-message";
import { useAuthStore } from "@/store/auth.store";

const ManageTiffinMenuScreen = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"add" | "view">("add");
  const { fetchTiffins, tiffins, loading, deleteTiffin } = useTiffinStore();
  const { user } = useAuthStore();
  console.log(user);
  useState(() => {
    fetchTiffins(user.id);
  });

  return (
    <GradientScreen>
      <CommonHeader title={t("manage_tiffin_menu")} />

      {/* Tabs Container */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          onPress={() => setActiveTab("add")}
          style={[styles.tab, activeTab === "add" && styles.activeTab]}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "add" && styles.activeTabText,
            ]}
          >
            {t("menu_type")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab("view")}
          style={[styles.tab, activeTab === "view" && styles.activeTab]}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "view" && styles.activeTabText,
            ]}
          >
            {t("add_items")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {activeTab === "add" ? (
          <AddMenuTab tiffins={tiffins} userId={user?.id} />
        ) : (
          <ViewMenuTab tiffins={tiffins} userId={user?.id} />
        )}
      </View>
    </GradientScreen>
  );
};

export default ManageTiffinMenuScreen;

const ViewMenuTab = ({ tiffins, userId }) => {
  const { categories, fetchCategories } = useCategoryManagementStore();
  const { items, fetchMenuItems } = useMenuFlowStore();
  const { createTiffinItem } = useTiffinStore();
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [selectedTiffin, setSelectedTiffin] = useState<any>(null);
  const [errors, setErrors] = useState<any>({});
  const [isVeg, setIsVeg] = useState(true);
  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchMenuItems({ category: selectedCategory.value });
      setSelectedItem(null);
    }
  }, [selectedCategory]);

  // OPTIONS
  const categoryOptions = categories?.map((c: any) => ({
    label: c.name,
    value: String(c.id),
  }));

  const itemOptions = items?.map((i: any) => ({
    label: i.title,
    value: String(i.id),
  }));

  const tiffinOptions = tiffins?.map((t: any) => ({
    label: t.tiffin_name,
    value: String(t.id),
  }));

  // VALIDATION
  const validate = () => {
    let newErrors: any = {};

    if (!selectedCategory?.value) newErrors.category = "Select category";
    if (!selectedItem?.value) newErrors.item = "Select item";
    if (!selectedTiffin?.value) newErrors.tiffin = "Select tiffin";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // SUBMIT
  const handleSubmit = async () => {
    if (!validate()) return;

    const payload = {
      tiffin_id: Number(selectedTiffin.value),
      item_id: Number(selectedItem.value),
      on_day_change: isVeg ? "true" : "false",
    };
    console.log(payload);
    const res = await createTiffinItem(payload);
    console.log(res);
    // Toast.show({
    //   type: "success",
    //   text1: `${res.message || "Menu item added to tiffin successfully!"}`,
    // });
    setSelectedCategory(null);
    setSelectedItem(null);
    setSelectedTiffin(null);
    setErrors({});
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.AddCard}>
          <Text style={styles.sectionLabel}>Category</Text>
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

          {/* 🔹 ITEM */}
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

          <FloatingInput label="Menu Section" />

          <Text style={styles.switchLabel}>Is Available</Text>
          <Switch
            value={isVeg}
            onValueChange={setIsVeg}
            trackColor={{ true: Colors.primary, false: Colors.gray300 }}
            thumbColor={isVeg ? "#fff" : Colors.gray300}
          />

          <PrimaryButton
            fullWidth
            title="Add Menu"
            onPress={handleSubmit}
            style={{ marginTop: 24 }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const AddMenuTab = ({ tiffins, userId }) => {
  const { categories, fetchCategories } = useCategoryManagementStore();
  const { items, fetchMenuItems } = useMenuFlowStore();
  const { createTiffinItemType } = useTiffinStore();
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [selectedTiffin, setSelectedTiffin] = useState<any>(null);
  const [selectedDay, setSelectedDay] = useState<any>(null);

  const [itemName, setItemName] = useState("");
  const [itemType, setItemType] = useState("");

  const [errors, setErrors] = useState<any>({});

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchMenuItems({ category: selectedCategory.value });
      setSelectedItem(null);
    }
  }, [selectedCategory]);

  // OPTIONS
  const categoryOptions = categories?.map((c: any) => ({
    label: c.name,
    value: String(c.id),
  }));

  const itemOptions = items?.map((i: any) => ({
    label: i.title,
    value: String(i.id),
  }));

  const tiffinOptions = tiffins?.map((t: any) => ({
    label: t.tiffin_name,
    value: String(t.id),
  }));

  const dayOptions = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ].map((d) => ({ label: d, value: d }));

  // VALIDATION
  const validate = () => {
    let newErrors: any = {};

    if (!selectedCategory) newErrors.category = "Select category";
    if (!selectedItem) newErrors.item = "Select item";
    if (!selectedTiffin) newErrors.tiffin = "Select tiffin";
    if (!selectedDay) newErrors.day = "Select day";
    if (!itemName) newErrors.itemName = "Enter item name";
    if (!itemType) newErrors.itemType = "Enter item type";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // SUBMIT
  const handleSubmit = async () => {
    if (!validate()) return;

    const payload = {
      tiffin_id: Number(selectedTiffin.value),
      item_id: Number(selectedItem.value),
      item_name: itemName,
      item_type: itemType,
      day: selectedDay.value,
    };
    const res = await createTiffinItemType(payload);
    // RESET FORM (nice UX)
    Toast.show({
      type: "success",
      text1: `${res.message || "Menu item added to tiffin successfully!"}`,
    });
    setSelectedCategory(null);
    setSelectedItem(null);
    setSelectedTiffin(null);
    setSelectedDay(null);
    setItemName("");
    setItemType("");
    setErrors({});
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          {/* 🔹 DETAILS */}

          {/* 🔹 CATEGORY */}
          <Text style={styles.sectionLabel}>Category</Text>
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

          {/* 🔹 ITEM */}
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

          {/* 🔹 TIFFIN */}
          <Text style={styles.sectionLabel}>Tiffin Plan</Text>
          <CommonDropdown
            label="Select Tiffin"
            options={tiffinOptions}
            value={selectedTiffin}
            onSelect={(val) => {
              setSelectedTiffin(val);
              setErrors((p: any) => ({ ...p, tiffin: null }));
            }}
            error={errors.tiffin}
          />

          {/* 🔹 DAY */}
          <Text style={styles.sectionLabel}>Day</Text>
          <CommonDropdown
            label="Select Day"
            options={dayOptions}
            value={selectedDay}
            onSelect={(val) => {
              setSelectedDay(val);
              setErrors((p: any) => ({ ...p, day: null }));
            }}
            error={errors.day}
          />
          <Text style={styles.sectionLabel}>Details</Text>

          <FloatingInput
            label="Item Name"
            value={itemName}
            onChange={(text) => setItemName(text.trimStart())}
            error={errors.itemName}
          />

          <FloatingInput
            label="Item Type"
            value={itemType}
            onChange={(text) => setItemType(text.trimStart())}
            error={errors.itemType}
          />
          {/* 🔹 SUBMIT */}
          <PrimaryButton
            fullWidth
            title="Add Menu"
            onPress={handleSubmit}
            style={{ marginTop: 24 }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};
const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: "row",
    backgroundColor: Colors.lightBackground,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: Colors.primary,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    color: Colors.darkGreen,
    fontSize: 14,
    fontWeight: "500",
  },
  activeTabText: {
    color: Colors.textLight,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionLabel: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    color: Colors.gray800,
    marginTop: 14,
    marginBottom: 6,
  },
  card: {
    backgroundColor: Colors.textLight,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  AddCard: {
    backgroundColor: Colors.textLight,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    flex: 1,
    justifyContent: "space-between",
  },

  scrollContainer: {
    paddingBottom: 80,
  },

  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 10,
    marginTop: 10,
    backgroundColor: "#fff",
  },

  button: {
    backgroundColor: Colors.primary,
    padding: 14,
    borderRadius: 10,
    marginTop: 16,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
