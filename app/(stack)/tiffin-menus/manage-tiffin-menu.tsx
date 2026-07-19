import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  Switch,
  ActivityIndicator,
} from "react-native";
import Toast from "react-native-toast-message";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import CommonDropdown from "@/components/common/CommonDropDown";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";

import { Colors, fontStyle, Typography } from "@/theme";
import { useAuthStore } from "@/store/auth.store";
import { useTiffinStore } from "@/store/tiffinStore";
import { useCategoryManagementStore } from "@/store/catergoryManagement.store";
import { useMenuFlowStore } from "@/store/menuFlow.store";
import { tiffinApi } from "@/api/tiffin.api";

type TabType = "planItems" | "foodItems";

type Option = {
  label: string;
  value: string;
  raw?: any;
};

type TiffinPlanItem = {
  tiffin_plan_item_id: number;
  item_name: string;
  item_type: string;
  on_day_change: boolean;
  menus: {
    day: string;
    menu_item_id: number;
    title: string;
  }[];
};

const DAY_OPTIONS: Option[] = [
  { label: "Monday", value: "Monday" },
  { label: "Tuesday", value: "Tuesday" },
  { label: "Wednesday", value: "Wednesday" },
  { label: "Thursday", value: "Thursday" },
  { label: "Friday", value: "Friday" },
  { label: "Saturday", value: "Saturday" },
  { label: "Sunday", value: "Sunday" },
];

const ManageTiffinMenuScreen = () => {
  const { user } = useAuthStore();
  const { fetchTiffins, tiffins, loading } = useTiffinStore();
  const [activeTab, setActiveTab] = useState<TabType>("planItems");

  useEffect(() => {
    if (user?.id) {
      fetchTiffins(user.id);
    }
  }, [user?.id]);

  return (
    <GradientScreen>
      <CommonHeader title="Manage Tiffin Menu" />

      <View style={styles.screen}>
        <View style={styles.segmentedWrap}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setActiveTab("planItems")}
            style={[
              styles.segmentButton,
              activeTab === "planItems" && styles.segmentButtonActive,
            ]}
          >
            <Text
              style={[
                styles.segmentButtonText,
                activeTab === "planItems" && styles.segmentButtonTextActive,
              ]}
            >
              Plan Items
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setActiveTab("foodItems")}
            style={[
              styles.segmentButton,
              activeTab === "foodItems" && styles.segmentButtonActive,
            ]}
          >
            <Text
              style={[
                styles.segmentButtonText,
                activeTab === "foodItems" && styles.segmentButtonTextActive,
              ]}
            >
              Food Mapping
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {activeTab === "planItems" ? (
            <AddPlanItemsTab tiffins={tiffins} tiffinLoading={loading} />
          ) : (
            <AddFoodItemsTab tiffins={tiffins} tiffinLoading={loading} />
          )}
        </View>
      </View>
    </GradientScreen>
  );
};

export default ManageTiffinMenuScreen;

type AddPlanItemsTabProps = {
  tiffins: any[];
  tiffinLoading?: boolean;
};

const AddPlanItemsTab = ({
  tiffins = [],
  tiffinLoading = false,
}: AddPlanItemsTabProps) => {
  const [selectedTiffin, setSelectedTiffin] = useState<Option | null>(null);
  const [itemName, setItemName] = useState("");
  const [itemType, setItemType] = useState("");
  const [onDayChange, setOnDayChange] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [submitting, setSubmitting] = useState(false);

  const tiffinOptions = useMemo(() => {
    return (tiffins || []).map((plan: any) => ({
      label: plan?.tiffin_name || plan?.name || `Plan ${plan?.id}`,
      value: String(plan?.id),
      raw: plan,
    }));
  }, [tiffins]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!selectedTiffin?.value) {
      newErrors.tiffin = "Please select a tiffin plan";
    }

    if (!itemName.trim()) {
      newErrors.itemName = "Item name is required";
    } else if (itemName.trim().length < 2) {
      newErrors.itemName = "Item name must be at least 2 characters";
    } else if (itemName.trim().length > 40) {
      newErrors.itemName = "Item name must be under 40 characters";
    }

    if (!itemType.trim()) {
      newErrors.itemType = "Item type is required";
    } else if (itemType.trim().length < 2) {
      newErrors.itemType = "Item type must be at least 2 characters";
    } else if (itemType.trim().length > 30) {
      newErrors.itemType = "Item type must be under 30 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setSelectedTiffin(null);
    setItemName("");
    setItemType("");
    setOnDayChange(false);
    setErrors({});
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setSubmitting(true);

      const payload = {
        tiffin_id: Number(selectedTiffin?.value),
        item_name: itemName.trim(),
        item_type: itemType.trim(),
        on_day_change: onDayChange,
      };

      const res = await tiffinApi.addItemsInPlan(payload);

      Toast.show({
        type: "success",
        text1:
          res?.data?.message || res?.message || "Plan item added successfully",
      });

      resetForm();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1:
          error?.response?.data?.message ||
          error?.message ||
          "Unable to add plan item",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formCard}>
          <View style={styles.cardTopRow}>
            <View style={styles.iconBadge}>
              <Text style={styles.iconBadgeText}>P</Text>
            </View>
            <View style={styles.cardTopTextWrap}>
              <Text style={styles.cardTitle}>Add Plan Item</Text>
              <Text style={styles.cardSubtitle}>
                Create a reusable plan item inside a selected tiffin plan.
              </Text>
            </View>
          </View>

          <View style={styles.sectionBlock}>
            <Text style={styles.sectionLabel}>Tiffin Plan</Text>
            <CommonDropdown
              label="Select tiffin plan"
              options={tiffinOptions}
              value={selectedTiffin}
              onSelect={(val: Option) => {
                setSelectedTiffin(val);
                setErrors((prev) => ({ ...prev, tiffin: null }));
              }}
              error={errors.tiffin}
            />
          </View>

          <View style={styles.sectionBlock}>
            <Text style={styles.sectionLabel}>Item Name</Text>
            <FloatingInput
              label="Enter item name"
              value={itemName}
              onChange={(text: string) => {
                setItemName(text);
                if (errors.itemName) {
                  setErrors((prev) => ({ ...prev, itemName: null }));
                }
              }}
              error={errors.itemName}
            />
          </View>

          <View style={styles.sectionBlock}>
            <Text style={styles.sectionLabel}>Item Type</Text>
            <FloatingInput
              label="Enter item type"
              value={itemType}
              onChange={(text: string) => {
                setItemType(text);
                if (errors.itemType) {
                  setErrors((prev) => ({ ...prev, itemType: null }));
                }
              }}
              error={errors.itemType}
            />
          </View>

          <View style={styles.minimalSwitchCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchTitle}>Changes by day</Text>
              <Text style={styles.switchSubtitle}>
                Enable this if the plan item can have different menus on
                different days.
              </Text>
            </View>

            <Switch
              value={onDayChange}
              onValueChange={setOnDayChange}
              trackColor={{
                false: Colors.gray300,
                true: Colors.primary,
              }}
              thumbColor={Colors.textLight}
            />
          </View>

          {tiffinLoading ? (
            <View style={styles.loaderBox}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.loaderText}>Loading tiffin plans...</Text>
            </View>
          ) : null}

          <PrimaryButton
            fullWidth
            title={submitting ? "Saving..." : "Add Plan Item"}
            onPress={handleSubmit}
            disabled={submitting || tiffinLoading}
            style={styles.submitButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

type AddFoodItemsTabProps = {
  tiffins: any[];
  tiffinLoading?: boolean;
};

const AddFoodItemsTab = ({
  tiffins = [],
  tiffinLoading = false,
}: AddFoodItemsTabProps) => {
  const { categories, fetchCategories } = useCategoryManagementStore();
  const { items, fetchMenuItems } = useMenuFlowStore();

  const [selectedTiffin, setSelectedTiffin] = useState<Option | null>(null);
  const [selectedPlanItem, setSelectedPlanItem] = useState<Option | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Option | null>(null);
  const [selectedMenuItem, setSelectedMenuItem] = useState<Option | null>(null);
  const [selectedDays, setSelectedDays] = useState<Option[]>([]);

  const [planItems, setPlanItems] = useState<TiffinPlanItem[]>([]);
  const [planItemsLoading, setPlanItemsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dayPickerOpen, setDayPickerOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (!selectedTiffin?.value) {
      setPlanItems([]);
      setSelectedPlanItem(null);
      setSelectedCategory(null);
      setSelectedMenuItem(null);
      setSelectedDays([]);
      return;
    }

    const fetchPlanItems = async () => {
      try {
        setPlanItemsLoading(true);
        setSelectedPlanItem(null);
        setSelectedCategory(null);
        setSelectedMenuItem(null);
        setSelectedDays([]);
        setDayPickerOpen(false);

        const res = await tiffinApi.getPlanItems(Number(selectedTiffin.value));
        const list = res?.data?.data ?? [];
        setPlanItems(Array.isArray(list) ? list : []);
      } catch (error: any) {
        setPlanItems([]);
        Toast.show({
          type: "error",
          text1:
            error?.response?.data?.message ||
            error?.message ||
            "Failed to load plan items",
        });
      } finally {
        setPlanItemsLoading(false);
      }
    };

    fetchPlanItems();
  }, [selectedTiffin]);

  useEffect(() => {
    if (selectedCategory?.value) {
      fetchMenuItems({ category: selectedCategory.value });
      setSelectedMenuItem(null);
    } else {
      setSelectedMenuItem(null);
    }
  }, [selectedCategory]);

  const tiffinOptions = useMemo(() => {
    return (tiffins || []).map((plan: any) => ({
      label: plan?.tiffin_name || plan?.name || `Plan ${plan?.id}`,
      value: String(plan?.id),
      raw: plan,
    }));
  }, [tiffins]);

  const planItemOptions = useMemo(() => {
    return (planItems || []).map((item) => ({
      label: `${item.item_name} • ${item.item_type}`,
      value: String(item.tiffin_plan_item_id),
      raw: item,
    }));
  }, [planItems]);

  const categoryOptions = useMemo(() => {
    return (categories || []).map((category: any) => ({
      label: category?.name,
      value: String(category?.id),
      raw: category,
    }));
  }, [categories]);

  const menuItemOptions = useMemo(() => {
    return (items || []).map((menuItem: any) => ({
      label: menuItem?.title || menuItem?.name,
      value: String(menuItem?.id),
      raw: menuItem,
    }));
  }, [items]);

  const selectedPlanItemData = useMemo(() => {
    return selectedPlanItem?.raw as TiffinPlanItem | undefined;
  }, [selectedPlanItem]);

  const existingMenusText = useMemo(() => {
    if (!selectedPlanItemData?.menus?.length) return "";
    return selectedPlanItemData.menus
      .map((menu) => `${menu.day}: ${menu.title}`)
      .join(" • ");
  }, [selectedPlanItemData]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!selectedTiffin?.value)
      newErrors.tiffin = "Please choose a tiffin plan";
    if (!selectedPlanItem?.value)
      newErrors.planItem = "Please choose a plan item";
    if (!selectedCategory?.value)
      newErrors.category = "Please choose a category";
    if (!selectedMenuItem?.value)
      newErrors.menuItem = "Please choose a menu item";
    if (!selectedDays.length) newErrors.days = "Please select at least one day";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setSelectedPlanItem(null);
    setSelectedCategory(null);
    setSelectedMenuItem(null);
    setSelectedDays([]);
    setErrors({});
    setDayPickerOpen(false);
  };

  const toggleDay = (day: Option) => {
    setSelectedDays((prev) => {
      const exists = prev.some((selected) => selected.value === day.value);
      const updated = exists
        ? prev.filter((selected) => selected.value !== day.value)
        : [...prev, day];

      if (updated.length > 0) {
        setErrors((prevErrors) => ({ ...prevErrors, days: null }));
      }

      return updated;
    });
  };

  const prefillDaysFromPlanItem = (planItem: TiffinPlanItem) => {
    const uniqueDays = Array.from(
      new Set((planItem?.menus || []).map((menu) => menu.day)),
    );

    const mappedDays = DAY_OPTIONS.filter((day) =>
      uniqueDays.includes(day.value),
    );

    setSelectedDays(mappedDays);
  };

  const handleSelectPlanItem = (val: Option) => {
    setSelectedPlanItem(val);
    setSelectedCategory(null);
    setSelectedMenuItem(null);
    setErrors((prev) => ({ ...prev, planItem: null }));

    const planItem = val?.raw as TiffinPlanItem | undefined;

    if (planItem?.on_day_change && planItem?.menus?.length) {
      prefillDaysFromPlanItem(planItem);
      setDayPickerOpen(true);
    } else {
      setSelectedDays([]);
      setDayPickerOpen(true);
    }
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setSubmitting(true);

      const payload = {
        tiffin_id: Number(selectedTiffin?.value),
        tiffin_plan_item_id: Number(selectedPlanItem?.value),
        days: selectedDays.map((day) => day.value),
        menu_item_id: Number(selectedMenuItem?.value),
      };

      const res = await tiffinApi.addFoodItems(payload);

      Toast.show({
        type: "success",
        text1:
          res?.data?.message || res?.message || "Food item added successfully",
      });

      resetForm();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1:
          error?.response?.data?.message ||
          error?.message ||
          "Unable to add food item",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formCard}>
          <View style={styles.cardTopRow}>
            <View style={[styles.iconBadge, styles.iconBadgeAlt]}>
              <Text style={styles.iconBadgeText}>F</Text>
            </View>
            <View style={styles.cardTopTextWrap}>
              <Text style={styles.cardTitle}>Add Food Item</Text>
              <Text style={styles.cardSubtitle}>
                Map a food item to a plan item and assign it to one or more
                days.
              </Text>
            </View>
          </View>

          <View style={styles.sectionBlock}>
            <Text style={styles.sectionLabel}>Tiffin Plan</Text>
            <CommonDropdown
              label="Select tiffin plan"
              options={tiffinOptions}
              value={selectedTiffin}
              onSelect={(val: Option) => {
                setSelectedTiffin(val);
                setSelectedPlanItem(null);
                setSelectedCategory(null);
                setSelectedMenuItem(null);
                setSelectedDays([]);
                setErrors((prev) => ({
                  ...prev,
                  tiffin: null,
                  planItem: null,
                  category: null,
                  menuItem: null,
                  days: null,
                }));
              }}
              error={errors.tiffin}
            />
          </View>

          <View style={styles.sectionBlock}>
            <Text style={styles.sectionLabel}>Plan Item</Text>
            <CommonDropdown
              label={
                planItemsLoading ? "Loading plan items..." : "Select plan item"
              }
              options={selectedTiffin ? planItemOptions : []}
              value={selectedPlanItem}
              onSelect={handleSelectPlanItem}
              error={errors.planItem}
            />
          </View>

          {selectedPlanItemData ? (
            <View style={styles.summaryCard}>
              <View style={styles.summaryTop}>
                <Text style={styles.summaryTitle}>
                  {selectedPlanItemData.item_name}
                </Text>
                <View
                  style={[
                    styles.statusPill,
                    selectedPlanItemData.on_day_change
                      ? styles.statusPillActive
                      : styles.statusPillMuted,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      selectedPlanItemData.on_day_change
                        ? styles.statusPillTextActive
                        : styles.statusPillTextMuted,
                    ]}
                  >
                    {selectedPlanItemData.on_day_change ? "Day-wise" : "Fixed"}
                  </Text>
                </View>
              </View>

              <Text style={styles.summaryType}>
                Type: {selectedPlanItemData.item_type}
              </Text>

              <Text style={styles.summaryMeta}>
                {existingMenusText
                  ? `Existing menus: ${existingMenusText}`
                  : "No menu items mapped yet."}
              </Text>
            </View>
          ) : null}

          <View style={styles.sectionBlock}>
            <Text style={styles.sectionLabel}>Category</Text>
            <CommonDropdown
              label="Select category"
              options={categoryOptions}
              value={selectedCategory}
              onSelect={(val: Option) => {
                setSelectedCategory(val);
                setSelectedMenuItem(null);
                setErrors((prev) => ({
                  ...prev,
                  category: null,
                  menuItem: null,
                }));
              }}
              error={errors.category}
            />
          </View>

          <View style={styles.sectionBlock}>
            <Text style={styles.sectionLabel}>Menu Item</Text>
            <CommonDropdown
              label={
                selectedCategory ? "Select menu item" : "Select category first"
              }
              options={selectedCategory ? menuItemOptions : []}
              value={selectedMenuItem}
              onSelect={(val: Option) => {
                setSelectedMenuItem(val);
                setErrors((prev) => ({ ...prev, menuItem: null }));
              }}
              error={errors.menuItem}
            />
          </View>

          <View style={styles.daysSectionWrap}>
            <View style={styles.daysHeaderRow}>
              <Text style={styles.sectionLabel}>Choose Days</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setDayPickerOpen((prev) => !prev)}
                style={styles.inlineAction}
              >
                <Text style={styles.inlineActionText}>
                  {dayPickerOpen ? "Hide" : "Select"}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              activeOpacity={0.9}
              style={[
                styles.selectionPreview,
                errors.days ? styles.selectionPreviewError : null,
              ]}
              onPress={() => setDayPickerOpen((prev) => !prev)}
            >
              <Text
                style={[
                  styles.selectionPreviewText,
                  !selectedDays.length && styles.selectionPreviewPlaceholder,
                ]}
              >
                {selectedDays.length
                  ? selectedDays.map((day) => day.label).join(", ")
                  : "Select one or more days"}
              </Text>
            </TouchableOpacity>

            {errors.days ? (
              <Text style={styles.errorText}>{errors.days}</Text>
            ) : null}

            {dayPickerOpen ? (
              <View style={styles.dayChipWrap}>
                {DAY_OPTIONS.map((day) => {
                  const isSelected = selectedDays.some(
                    (selected) => selected.value === day.value,
                  );

                  return (
                    <TouchableOpacity
                      key={day.value}
                      activeOpacity={0.9}
                      style={[
                        styles.modernDayChip,
                        isSelected && styles.modernDayChipActive,
                      ]}
                      onPress={() => toggleDay(day)}
                    >
                      <Text
                        style={[
                          styles.modernDayChipText,
                          isSelected && styles.modernDayChipTextActive,
                        ]}
                      >
                        {day.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : null}
          </View>

          {tiffinLoading || planItemsLoading ? (
            <View style={styles.loaderBox}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.loaderText}>
                {planItemsLoading ? "Loading plan items..." : "Loading data..."}
              </Text>
            </View>
          ) : null}

          <PrimaryButton
            fullWidth
            title={submitting ? "Saving..." : "Add Food Item"}
            onPress={handleSubmit}
            disabled={submitting || tiffinLoading || planItemsLoading}
            style={styles.submitButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },

  heroCard: {
    backgroundColor: Colors.textLight,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 18,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  pageEyebrow: {
    fontSize: 12,
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  pageTitle: {
    fontSize: 24,
    fontFamily: fontStyle.bold,
    color: Colors.gray900,
  },
  pageSubtitle: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
  },

  segmentedWrap: {
    flexDirection: "row",
    backgroundColor: Colors.lightBackground,
    borderRadius: 18,
    padding: 5,
    marginBottom: 16,
  },
  segmentButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  segmentButtonActive: {
    backgroundColor: Colors.textLight,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  segmentButtonText: {
    fontSize: 14,
    color: Colors.gray700,
    fontFamily: fontStyle.medium,
  },
  segmentButtonTextActive: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  content: {
    flex: 1,
  },
  scrollContainer: {
    paddingBottom: 120,
  },

  formCard: {
    backgroundColor: Colors.textLight,
    borderRadius: 22,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },

  cardTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    marginRight: 12,
  },
  iconBadgeAlt: {
    backgroundColor: Colors.darkGreen,
  },
  iconBadgeText: {
    color: Colors.textLight,
    fontSize: 16,
    fontFamily: fontStyle.bold,
  },
  cardTopTextWrap: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontFamily: fontStyle.bold,
    color: Colors.gray900,
  },
  cardSubtitle: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
  },

  sectionBlock: {
    marginTop: 10,
  },
  sectionLabel: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    color: Colors.gray800,
    marginBottom: 8,
  },

  minimalSwitchCard: {
    marginTop: 18,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: Colors.lightBackground,
    borderWidth: 1,
    borderColor: Colors.gray200,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  switchTitle: {
    fontSize: 14,
    fontFamily: fontStyle.semiBold,
    color: Colors.gray900,
    marginBottom: 4,
  },
  switchSubtitle: {
    fontSize: 12,
    lineHeight: 18,
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
  },

  summaryCard: {
    marginTop: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: Colors.lightBackground,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  summaryTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  summaryTitle: {
    flex: 1,
    fontSize: 15,
    color: Colors.gray900,
    fontFamily: fontStyle.semiBold,
  },
  summaryType: {
    marginTop: 8,
    fontSize: 13,
    color: Colors.gray700,
    fontFamily: fontStyle.medium,
  },
  summaryMeta: {
    marginTop: 8,
    fontSize: 12,
    color: Colors.gray600,
    lineHeight: 18,
    fontFamily: fontStyle.regular,
  },

  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusPillActive: {
    backgroundColor: Colors.primary + "15",
  },
  statusPillMuted: {
    backgroundColor: Colors.gray200,
  },
  statusPillText: {
    fontSize: 11,
    fontFamily: fontStyle.semiBold,
  },
  statusPillTextActive: {
    color: Colors.primary,
  },
  statusPillTextMuted: {
    color: Colors.gray700,
  },

  daysSectionWrap: {
    marginTop: 10,
  },
  daysHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  inlineAction: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  inlineActionText: {
    fontSize: 13,
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  selectionPreview: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.gray300,
    backgroundColor: Colors.textLight,
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  selectionPreviewError: {
    borderColor: "#ef4444",
  },
  selectionPreviewText: {
    fontSize: 14,
    color: Colors.gray900,
    fontFamily: fontStyle.regular,
    lineHeight: 20,
  },
  selectionPreviewPlaceholder: {
    color: Colors.gray500,
  },

  dayChipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 12,
  },
  modernDayChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: Colors.lightBackground,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  modernDayChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  modernDayChipText: {
    fontSize: 13,
    color: Colors.gray800,
    fontFamily: fontStyle.medium,
  },
  modernDayChipTextActive: {
    color: Colors.textLight,
    fontFamily: fontStyle.semiBold,
  },

  loaderBox: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
  },
  loaderText: {
    marginLeft: 10,
    fontSize: 13,
    color: Colors.gray600,
    fontFamily: fontStyle.medium,
  },

  submitButton: {
    marginTop: 24,
  },

  errorText: {
    marginTop: 6,
    fontSize: 12,
    color: "#ef4444",
    fontFamily: fontStyle.medium,
    lineHeight: 18,
  },
});
