import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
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
  Pressable,
  useWindowDimensions,
} from "react-native";
import Toast from "react-native-toast-message";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import CommonDropdown from "@/components/common/CommonDropDown";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import ConfirmModal from "@/components/ui/ConfirmModel";

import { Colors, fontStyle, Typography } from "@/theme";
import { useAuthStore } from "@/store/auth.store";
import { useTiffinStore } from "@/store/tiffinStore";
import { useCategoryManagementStore } from "@/store/catergoryManagement.store";
import { useMenuFlowStore } from "@/store/menuFlow.store";
import { tiffinApi } from "@/api/tiffin.api";
import { fs, lh } from "@/utils/scale";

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

const sanitizeText = (value: string) =>
  value.replace(/\s+/g, " ").replace(/^\s+/, "");

const isAllowedName = (value: string) => /^[a-zA-Z0-9\s&(),.-]+$/.test(value);

const ManageTiffinMenuScreen = () => {
  const { user } = useAuthStore();
  const { fetchTiffins, tiffins, loading } = useTiffinStore();
  const [activeTab, setActiveTab] = useState<TabType>("planItems");

  useEffect(() => {
    if (user?.id) {
      fetchTiffins(user.id);
    }
  }, [user?.id, fetchTiffins]);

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
            <Ionicons
              name="grid-outline"
              size={16}
              color={
                activeTab === "planItems" ? Colors.primary : Colors.gray700
              }
            />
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
            <Ionicons
              name="restaurant-outline"
              size={16}
              color={
                activeTab === "foodItems" ? Colors.primary : Colors.gray700
              }
            />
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
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["72%", "90%"], []);

  const [selectedTiffin, setSelectedTiffin] = useState<Option | null>(null);
  const [planItems, setPlanItems] = useState<TiffinPlanItem[]>([]);
  const [planItemsLoading, setPlanItemsLoading] = useState(false);

  const [itemName, setItemName] = useState("");
  const [itemType, setItemType] = useState("");
  const [onDayChange, setOnDayChange] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [submitting, setSubmitting] = useState(false);

  const [isEditMode, setIsEditMode] = useState(false);
  const [editingItem, setEditingItem] = useState<TiffinPlanItem | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TiffinPlanItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const tiffinOptions = useMemo(() => {
    return (tiffins || []).map((plan: any) => ({
      label: plan?.tiffin_name || plan?.name || `Plan ${plan?.id}`,
      value: String(plan?.id),
      raw: plan,
    }));
  }, [tiffins]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.45}
        pressBehavior="close"
      />
    ),
    [],
  );

  const resetForm = useCallback(() => {
    setItemName("");
    setItemType("");
    setOnDayChange(false);
    setErrors({});
    setIsEditMode(false);
    setEditingItem(null);
  }, []);

  const closeSheet = useCallback(() => {
    bottomSheetRef.current?.close();
    setTimeout(() => {
      resetForm();
    }, 220);
  }, [resetForm]);

  const openAddSheet = useCallback(() => {
    if (!selectedTiffin?.value) {
      setErrors((prev) => ({
        ...prev,
        tiffin: "Please select a tiffin plan first",
      }));
      Toast.show({
        type: "error",
        text1: "Please select a tiffin plan first",
      });
      return;
    }

    resetForm();
    requestAnimationFrame(() => {
      bottomSheetRef.current?.snapToIndex(0);
    });
  }, [resetForm, selectedTiffin]);

  const openEditSheet = useCallback((item: TiffinPlanItem) => {
    setIsEditMode(true);
    setEditingItem(item);
    setItemName(item.item_name || "");
    setItemType(item.item_type || "");
    setOnDayChange(!!item.on_day_change);
    setErrors({});

    requestAnimationFrame(() => {
      bottomSheetRef.current?.snapToIndex(0);
    });
  }, []);

  const fetchPlanItems = useCallback(async (tiffinId?: number) => {
    if (!tiffinId) {
      setPlanItems([]);
      return;
    }

    try {
      setPlanItemsLoading(true);
      const res = await tiffinApi.getPlanItems(tiffinId);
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
  }, []);

  useEffect(() => {
    if (!selectedTiffin?.value) {
      setPlanItems([]);
      resetForm();
      return;
    }

    fetchPlanItems(Number(selectedTiffin.value));
    resetForm();
  }, [selectedTiffin, fetchPlanItems, resetForm]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const cleanName = itemName.trim();
    const cleanType = itemType.trim();

    if (!selectedTiffin?.value) {
      newErrors.tiffin = "Please select a tiffin plan";
    }

    if (!cleanName) {
      newErrors.itemName = "Item name is required";
    } else if (cleanName.length < 2) {
      newErrors.itemName = "Item name must be at least 2 characters";
    } else if (cleanName.length > 40) {
      newErrors.itemName = "Item name must be under 40 characters";
    } else if (!isAllowedName(cleanName)) {
      newErrors.itemName =
        "Use letters, numbers, spaces and basic symbols only";
    }

    if (!cleanType) {
      newErrors.itemType = "Item type is required";
    } else if (cleanType.length < 2) {
      newErrors.itemType = "Item type must be at least 2 characters";
    } else if (cleanType.length > 30) {
      newErrors.itemType = "Item type must be under 30 characters";
    } else if (!isAllowedName(cleanType)) {
      newErrors.itemType =
        "Use letters, numbers, spaces and basic symbols only";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (submitting) return;
    if (!validate()) return;

    try {
      setSubmitting(true);

      if (isEditMode && editingItem?.tiffin_plan_item_id) {
        const payload = {
          tiffin_plan_item_id: editingItem.tiffin_plan_item_id,
          item_name: itemName.trim(),
          item_type: itemType.trim(),
          on_day_change: onDayChange,
        };

        const res = await tiffinApi.updatePlanItems(payload);

        Toast.show({
          type: "success",
          text1:
            res?.data?.message ||
            res?.message ||
            "Plan item updated successfully",
        });
      } else {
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
            res?.data?.message ||
            res?.message ||
            "Plan item added successfully",
        });
      }

      await fetchPlanItems(Number(selectedTiffin?.value));
      closeSheet();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1:
          error?.response?.data?.message ||
          error?.message ||
          (isEditMode
            ? "Unable to update plan item"
            : "Unable to add plan item"),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const askDeleteItem = (item: TiffinPlanItem) => {
    setDeleteTarget(item);
    setShowDeleteModal(true);
  };

  const handleDeleteItem = async () => {
    if (!deleteTarget?.tiffin_plan_item_id || deleteLoading) return;

    try {
      setDeleteLoading(true);

      const res = await tiffinApi.deletePlanItems({
        tiffin_plan_item_id: deleteTarget.tiffin_plan_item_id,
      });

      Toast.show({
        type: "success",
        text1:
          res?.data?.message ||
          res?.message ||
          "Plan item deleted successfully",
      });

      setShowDeleteModal(false);
      setDeleteTarget(null);
      await fetchPlanItems(Number(selectedTiffin?.value));
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1:
          error?.response?.data?.message ||
          error?.message ||
          "Unable to delete plan item",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <>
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
              <View style={styles.cardTopTextWrap}>
                <Text style={styles.cardTitle}>Plan items</Text>
                <Text style={styles.cardSubtitle}>
                  Create reusable item slots like Sabji, Dal, Rice, Dessert, or
                  Main Course.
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

            <View style={styles.planListHeader}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={styles.listTitle}>Existing plan items</Text>
                <Text style={styles.listSubtitle}>
                  Edit details or remove items from the selected tiffin plan.
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.92}
                style={[
                  styles.addPlanBtn,
                  (!selectedTiffin || tiffinLoading) &&
                    styles.addPlanBtnDisabled,
                ]}
                onPress={openAddSheet}
                disabled={!selectedTiffin || tiffinLoading}
              >
                <Ionicons name="add" size={18} color={Colors.textLight} />
                <Text style={styles.addPlanBtnText}>Add Item</Text>
              </TouchableOpacity>
            </View>

            {tiffinLoading || planItemsLoading ? (
              <View style={styles.loaderShell}>
                <ActivityIndicator size="small" color={Colors.primary} />
                <Text style={styles.loaderText}>Loading plan items...</Text>
              </View>
            ) : !selectedTiffin ? (
              <View style={styles.emptyStateBox}>
                <View style={styles.emptyIconWrap}>
                  <Ionicons
                    name="restaurant-outline"
                    size={20}
                    color={Colors.gray500}
                  />
                </View>
                <Text style={styles.emptyStateTitle}>Select a tiffin plan</Text>
                <Text style={styles.emptyStateText}>
                  Choose a plan first to view and manage its plan items.
                </Text>
              </View>
            ) : planItems.length === 0 ? (
              <View style={styles.emptyStateBox}>
                <View style={styles.emptyIconWrap}>
                  <Ionicons
                    name="file-tray-outline"
                    size={20}
                    color={Colors.gray500}
                  />
                </View>
                <Text style={styles.emptyStateTitle}>No plan items yet</Text>
                <Text style={styles.emptyStateText}>
                  Start by adding your first plan item for this tiffin plan.
                </Text>
              </View>
            ) : (
              <View style={[styles.planItemsWrap, isTablet && { gap: 14 }]}>
                {planItems.map((item) => {
                  const menuPreview =
                    item?.menus?.length > 0
                      ? item.menus
                          .map((menu) => `${menu.day}: ${menu.title}`)
                          .join(" • ")
                      : "No food mapping added yet";

                  return (
                    <View
                      key={item.tiffin_plan_item_id}
                      style={styles.planItemCard}
                    >
                      <View style={styles.planItemTop}>
                        <View style={{ flex: 1, paddingRight: 8 }}>
                          <Text numberOfLines={1} style={styles.planItemName}>
                            {item.item_name}
                          </Text>
                          <Text numberOfLines={1} style={styles.planItemType}>
                            {item.item_type}
                          </Text>
                        </View>

                        <View
                          style={[
                            styles.statusPill,
                            item.on_day_change
                              ? styles.statusPillActive
                              : styles.statusPillMuted,
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusPillText,
                              item.on_day_change
                                ? styles.statusPillTextActive
                                : styles.statusPillTextMuted,
                            ]}
                          >
                            {item.on_day_change ? "Day-wise" : "Fixed"}
                          </Text>
                        </View>
                      </View>

                      {item?.menus?.length ? (
                        <View style={styles.menuSectionWrap}>
                          <View style={styles.menuSectionHeader}>
                            <View style={styles.menuSectionHeaderLeft}>
                              <Ionicons
                                name="restaurant-outline"
                                size={15}
                                color={Colors.gray600}
                              />
                              <Text style={styles.menuSectionTitle}>
                                Mapped Menu
                              </Text>
                            </View>

                            <Text style={styles.menuSectionCount}>
                              {item.menus.length} item
                              {item.menus.length > 1 ? "s" : ""}
                            </Text>
                          </View>

                          {Object.entries(
                            item.menus.reduce(
                              (acc: Record<string, any[]>, menu: any) => {
                                if (!acc[menu.day]) acc[menu.day] = [];
                                acc[menu.day].push(menu);
                                return acc;
                              },
                              {},
                            ),
                          ).map(([day, menus]) => (
                            <View key={day} style={styles.dayMenuBlock}>
                              <View style={styles.dayMenuHeader}>
                                <View style={styles.dayBadge}>
                                  <Text style={styles.dayBadgeText}>{day}</Text>
                                </View>

                                <Text style={styles.dayMenuCount}>
                                  {menus.length} option
                                  {menus.length > 1 ? "s" : ""}
                                </Text>
                              </View>

                              <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={
                                  styles.dayMenuScrollContent
                                }
                                style={styles.dayMenuScroll}
                              >
                                {menus.map((menu: any, index: number) => (
                                  <View
                                    key={`${day}-${menu.menu_item_id ?? menu.title}-${index}`}
                                    style={styles.foodChip}
                                  >
                                    <Ionicons
                                      name="ellipse"
                                      size={8}
                                      color={Colors.primary}
                                      style={{ marginRight: 6 }}
                                    />
                                    <Text
                                      style={styles.foodChipText}
                                      numberOfLines={1}
                                    >
                                      {menu.title}
                                    </Text>
                                  </View>
                                ))}
                              </ScrollView>
                            </View>
                          ))}
                        </View>
                      ) : (
                        <View style={styles.emptyMenuState}>
                          <Ionicons
                            name="information-circle-outline"
                            size={16}
                            color={Colors.gray500}
                          />
                          <Text style={styles.emptyMenuStateText}>
                            No food mapping added yet
                          </Text>
                        </View>
                      )}

                      <View style={styles.planItemActions}>
                        <TouchableOpacity
                          activeOpacity={0.92}
                          style={[styles.actionBtn, styles.editBtn]}
                          onPress={() => openEditSheet(item)}
                        >
                          <Ionicons
                            name="create-outline"
                            size={16}
                            color={Colors.primary}
                          />
                          <Text
                            style={[styles.actionBtnText, styles.editBtnText]}
                          >
                            Edit
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          activeOpacity={0.92}
                          style={[styles.actionBtn, styles.deleteBtn]}
                          onPress={() => askDeleteItem(item)}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={16}
                            color={Colors.brandRed}
                          />
                          <Text
                            style={[styles.actionBtnText, styles.deleteBtnText]}
                          >
                            Delete
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        snapPoints={snapPoints}
        animateOnMount={false}
        enablePanDownToClose
        enableDynamicSizing={false}
        backdropComponent={renderBackdrop}
        onClose={resetForm}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.handleIndicator}
      >
        <BottomSheetView style={styles.sheetInner}>
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>
                {isEditMode ? "Update plan item" : "Add plan item"}
              </Text>
              <Text style={styles.sheetSubtitle}>
                {isEditMode
                  ? "Refine the plan item details for better menu mapping."
                  : "Create a reusable plan item inside the selected tiffin plan."}
              </Text>
            </View>

            <Pressable onPress={closeSheet} style={styles.sheetCloseBtn}>
              <Ionicons name="close" size={20} color={Colors.gray700} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 28 }}
          >
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionLabel}>Item Name</Text>
              <FloatingInput
                label="Enter item name"
                value={itemName}
                onChange={(text: string) => {
                  const next = sanitizeText(text);
                  setItemName(next);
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
                  const next = sanitizeText(text);
                  setItemType(next);
                  if (errors.itemType) {
                    setErrors((prev) => ({ ...prev, itemType: null }));
                  }
                }}
                error={errors.itemType}
              />
            </View>

            <View style={styles.minimalSwitchCard}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={styles.switchTitle}>Changes by day</Text>
                <Text style={styles.switchSubtitle}>
                  Enable this if the item can map to different food items on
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

            <PrimaryButton
              fullWidth
              title={
                submitting
                  ? isEditMode
                    ? "Updating..."
                    : "Saving..."
                  : isEditMode
                    ? "Update Plan Item"
                    : "Add Plan Item"
              }
              onPress={handleSubmit}
              disabled={submitting || tiffinLoading || !selectedTiffin}
              style={styles.submitButton}
            />
          </ScrollView>
        </BottomSheetView>
      </BottomSheet>

      <ConfirmModal
        visible={showDeleteModal}
        title="Delete Plan Item?"
        description="This plan item will be removed from the selected tiffin plan. Linked mappings may need to be added again later."
        image={require("@/assets/images/warning.png")}
        confirmText={deleteLoading ? "Deleting..." : "Delete"}
        cancelText="Cancel"
        onConfirm={handleDeleteItem}
        confirmColor={Colors.brandRed}
        onCancel={() => {
          if (deleteLoading) return;
          setShowDeleteModal(false);
          setDeleteTarget(null);
        }}
      />
    </>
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
  }, [fetchCategories]);

  useEffect(() => {
    if (!selectedTiffin?.value) {
      setPlanItems([]);
      setSelectedPlanItem(null);
      setSelectedCategory(null);
      setSelectedMenuItem(null);
      setSelectedDays([]);
      setDayPickerOpen(false);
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
  }, [selectedCategory, fetchMenuItems]);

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
    if (submitting) return;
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
            <View style={styles.cardTopTextWrap}>
              <Text style={styles.cardTitle}>Food mapping</Text>
              <Text style={styles.cardSubtitle}>
                Link a menu item to a selected plan item and assign the active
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
              disabled={!selectedTiffin || planItemsLoading}
              disabledLabel="Select tiffin plan first"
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
            <Text style={styles.sectionLabel}>Food Item Category</Text>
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
              disabled={!selectedCategory}
              disabledLabel="Select category first"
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
              activeOpacity={0.92}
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
              <Ionicons
                name={dayPickerOpen ? "chevron-up" : "chevron-down"}
                size={18}
                color={Colors.gray600}
              />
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
                      activeOpacity={0.92}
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
            <View style={styles.loaderShell}>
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
    paddingTop: 12,
    paddingBottom: 8,
  },

  topIntroCard: {
    backgroundColor: Colors.textLight,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.gray100,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  topIntroRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  topIntroIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary + "12",
  },
  topIntroTitle: {
    fontSize: fs(16),
    color: Colors.gray900,
    fontFamily: fontStyle.bold,
  },
  topIntroSubtitle: {
    marginTop: 4,
    fontSize: fs(12),
    lineHeight: lh(18),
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
    flexDirection: "row",
    gap: 8,
  },
  segmentButtonActive: {
    backgroundColor: Colors.textLight,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  segmentButtonText: {
    fontSize: fs(14),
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
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.gray100,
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
    width: 42,
    height: 42,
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
    fontSize: fs(16),
    fontFamily: fontStyle.bold,
  },
  cardTopTextWrap: {
    flex: 1,
  },
  cardTitle: {
    fontSize: fs(18),
    fontFamily: fontStyle.bold,
    color: Colors.gray900,
  },
  cardSubtitle: {
    marginTop: 4,
    fontSize: fs(13),
    lineHeight: lh(19),
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
  },

  sectionBlock: {
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    color: Colors.gray800,
  },

  planListHeader: {
    marginTop: 20,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  listTitle: {
    fontSize: fs(16),
    fontFamily: fontStyle.bold,
    color: Colors.gray900,
  },
  listSubtitle: {
    marginTop: 4,
    fontSize: fs(12),
    lineHeight: lh(18),
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
  },

  addPlanBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
  },
  addPlanBtnDisabled: {
    opacity: 0.55,
  },
  addPlanBtnText: {
    color: Colors.textLight,
    fontSize: fs(13),
    fontFamily: fontStyle.semiBold,
  },

  loaderShell: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
  },
  loaderText: {
    marginLeft: 10,
    fontSize: fs(13),
    color: Colors.gray600,
    fontFamily: fontStyle.medium,
  },

  emptyStateBox: {
    marginTop: 6,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 24,
    borderRadius: 18,
    backgroundColor: Colors.lightBackground,
    borderWidth: 1,
    borderColor: Colors.gray100,
  },
  emptyIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.textLight,
    marginBottom: 10,
  },
  emptyStateTitle: {
    fontSize: fs(15),
    color: Colors.gray900,
    fontFamily: fontStyle.semiBold,
  },
  emptyStateText: {
    marginTop: 6,
    fontSize: fs(13),
    lineHeight: lh(19),
    color: Colors.gray600,
    textAlign: "center",
    fontFamily: fontStyle.regular,
  },

  planItemsWrap: {
    gap: 12,
  },
  planItemCard: {
    borderRadius: 18,
    backgroundColor: Colors.lightBackground,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.gray100,
  },
  planItemTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  planItemName: {
    fontSize: fs(15),
    color: Colors.gray900,
    fontFamily: fontStyle.semiBold,
  },
  planItemType: {
    marginTop: 4,
    fontSize: fs(12),
    color: Colors.gray600,
    fontFamily: fontStyle.medium,
  },
  infoStrip: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
  },
  planItemMeta: {
    flex: 1,
    fontSize: fs(12),
    lineHeight: lh(18),
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
  },
  planItemActions: {
    marginTop: 14,
    flexDirection: "row",
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
  },
  editBtn: {
    backgroundColor: Colors.primary + "10",
    borderColor: Colors.primary + "25",
  },
  deleteBtn: {
    backgroundColor: Colors.brandRed + "10",
    borderColor: Colors.brandRed + "25",
  },
  actionBtnText: {
    fontSize: fs(13),
    fontFamily: fontStyle.semiBold,
  },
  editBtnText: {
    color: Colors.primary,
  },
  deleteBtnText: {
    color: Colors.brandRed,
  },

  sheetBackground: {
    backgroundColor: Colors.textLight,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  handleIndicator: {
    width: 44,
    height: 5,
    backgroundColor: Colors.gray300,
  },
  sheetInner: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 6,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: fs(18),
    color: Colors.gray900,
    fontFamily: fontStyle.bold,
  },
  sheetSubtitle: {
    marginTop: 4,
    fontSize: fs(13),
    lineHeight: lh(19),
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
  },
  sheetCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  minimalSwitchCard: {
    marginTop: 18,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: Colors.lightBackground,
    borderWidth: 1,
    borderColor: Colors.gray100,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  switchTitle: {
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
    color: Colors.gray900,
    marginBottom: 4,
  },
  switchSubtitle: {
    fontSize: fs(12),
    lineHeight: lh(18),
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
  },

  summaryCard: {
    marginTop: 14,
    padding: 14,
    borderRadius: 18,
    backgroundColor: Colors.lightBackground,
    borderWidth: 1,
    borderColor: Colors.gray100,
  },
  summaryTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  summaryTitle: {
    flex: 1,
    fontSize: fs(15),
    color: Colors.gray900,
    fontFamily: fontStyle.semiBold,
  },
  summaryType: {
    marginTop: 8,
    fontSize: fs(13),
    color: Colors.gray700,
    fontFamily: fontStyle.medium,
  },
  summaryMeta: {
    marginTop: 8,
    fontSize: fs(12),
    color: Colors.gray600,
    lineHeight: lh(18),
    fontFamily: fontStyle.regular,
  },

  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusPillActive: {
    backgroundColor: Colors.primary + "16",
  },
  statusPillMuted: {
    backgroundColor: Colors.gray200,
  },
  statusPillText: {
    fontSize: fs(11),
    fontFamily: fontStyle.semiBold,
  },
  statusPillTextActive: {
    color: Colors.primary,
  },
  statusPillTextMuted: {
    color: Colors.gray700,
  },

  daysSectionWrap: {
    marginTop: 12,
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
    fontSize: fs(13),
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  selectionPreview: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.gray300,
    backgroundColor: Colors.textLight,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  selectionPreviewError: {
    borderColor: "#ef4444",
  },
  selectionPreviewText: {
    flex: 1,
    fontSize: fs(14),
    color: Colors.gray900,
    fontFamily: fontStyle.regular,
    lineHeight: lh(20),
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
    fontSize: fs(13),
    color: Colors.gray800,
    fontFamily: fontStyle.medium,
  },
  modernDayChipTextActive: {
    color: Colors.textLight,
    fontFamily: fontStyle.semiBold,
  },

  submitButton: {
    marginTop: 24,
  },

  errorText: {
    marginTop: 6,
    fontSize: fs(12),
    color: "#ef4444",
    fontFamily: fontStyle.medium,
    lineHeight: lh(18),
  },
  menuSectionWrap: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.gray200,
  },

  menuSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 10,
  },

  menuSectionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },

  menuSectionTitle: {
    fontSize: fs(13),
    color: Colors.gray800,
    fontFamily: fontStyle.semiBold,
  },

  menuSectionCount: {
    fontSize: fs(11),
    color: Colors.gray500,
    fontFamily: fontStyle.medium,
  },

  dayMenuBlock: {
    marginTop: 10,
    padding: 10,
    borderRadius: 14,
    backgroundColor: Colors.textLight,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },

  dayMenuHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 10,
  },

  dayBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: Colors.gray100,
  },

  dayBadgeText: {
    fontSize: fs(11),
    color: Colors.gray700,
    fontFamily: fontStyle.semiBold,
  },

  dayMenuCount: {
    fontSize: fs(11),
    color: Colors.gray500,
    fontFamily: fontStyle.medium,
  },

  dayMenuScroll: {
    marginHorizontal: -2,
  },

  dayMenuScrollContent: {
    paddingHorizontal: 2,
    gap: 8,
  },

  foodChip: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: 220,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: Colors.primary + "10",
    borderWidth: 1,
    borderColor: Colors.primary + "20",
  },

  foodChipText: {
    fontSize: fs(12),
    color: Colors.primary,
    fontFamily: fontStyle.medium,
    maxWidth: 180,
  },

  emptyMenuState: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: Colors.textLight,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },

  emptyMenuStateText: {
    flex: 1,
    fontSize: fs(12),
    lineHeight: lh(18),
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
  },
});
