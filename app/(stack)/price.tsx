import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Platform,
  KeyboardAvoidingView,
  Pressable,
  Modal,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import ConfirmModal from "@/components/ui/ConfirmModel";
import { Colors, Typography, fontStyle } from "@/theme";
import Toast from "react-native-toast-message";
import { SelectionItem, SliderInput } from "@/components/common/selections";
import { PrimaryButton } from "@/components/common/primaryButton";
import TimeWheelField from "@/components/common/TimePickerSheet";
import { convertTimeForApi } from "@/utils/timeConvertor";
import { menuApi } from "@/api";
import { getBranch } from "@/utils/storage";
import { fs, lh } from "@/utils/scale";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

type DiscountForType = "food" | "total_bill" | "drinks";

type TimingSlot = {
  id: string;
  start: string;
  end: string;
};

type DiscountItem = {
  id?: number | string;
  discount_id?: number | string;
  vendor_discount_id?: number | string;
  branch_id?: number;
  discount_for: "food" | "drinks" | "total_bill";
  discount_percentage: number;
  days?: string[];
  is_specific_time?: boolean;
  timings?: {
    start_time: string;
    end_time: string;
  }[];
  slots?: {
    day?: string;
    start_time?: string;
    end_time?: string;
  }[];
};

const PriceDiscountPage = () => {
  const [discount, setDiscount] = useState(20);
  const [discountFor, setDiscountFor] = useState<DiscountForType>("food");
  const [selectedDays, setSelectedDays] = useState<string[]>([...DAYS]);
  const [allTimeOffer, setAllTimeOffer] = useState(false);
  const [branch, setBranch] = useState<any>(null);
  const [timings, setTimings] = useState<TimingSlot[]>([
    { id: "1", start: "09:00 AM", end: "06:00 PM" },
  ]);

  const [listLoading, setListLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [discounts, setDiscounts] = useState<DiscountItem[]>([]);
  const [saveLoading, setSaveLoading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<DiscountItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [branchLoading, setBranchLoading] = useState(true);

  useEffect(() => {
    const loadBranch = async () => {
      try {
        const savedBranch = await getBranch();

        if (savedBranch?.id) {
          setBranch(savedBranch);
        } else {
          console.warn("No branch found");
        }
      } catch (error) {
        console.log("Load branch error:", error);
      } finally {
        setBranchLoading(false);
      }
    };

    loadBranch();
  }, []);

  const branchId = branch?.id;
  const resetForm = useCallback(() => {
    setDiscount(20);
    setDiscountFor("food");
    setSelectedDays([...DAYS]);
    setAllTimeOffer(false);
    setTimings([{ id: "1", start: "09:00 AM", end: "06:00 PM" }]);
  }, []);

  const closeModal = useCallback(() => {
    setModalVisible(false);
    setTimeout(() => {
      resetForm();
    }, 200);
  }, [resetForm]);

  const openCreateModal = useCallback(() => {
    resetForm();
    setModalVisible(true);
  }, [resetForm]);

  const normalizeDiscountList = (res: any): DiscountItem[] => {
    const raw =
      res?.data?.data ?? res?.data ?? res?.discounts ?? res?.list ?? res ?? [];

    return Array.isArray(raw) ? raw : [];
  };

  const fetchDiscounts = useCallback(async () => {
    if (!branchId) return;

    try {
      setListLoading(true);

      const res = await menuApi.getVendorDiscount(branchId);

      const list = normalizeDiscountList(res);

      setDiscounts(list);
    } catch (error: any) {
      console.log(
        "Fetch discounts error:",
        error?.response?.data || error?.message,
      );

      Toast.show({
        type: "error",
        text1:
          error?.response?.data?.message ||
          error?.message ||
          "Failed to load discounts",
      });
    } finally {
      setListLoading(false);
    }
  }, [branchId]);
  useEffect(() => {
    fetchDiscounts();
  }, [fetchDiscounts]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await fetchDiscounts();
    } finally {
      setRefreshing(false);
    }
  }, [fetchDiscounts]);

  const toggleDay = useCallback((day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((item) => item !== day) : [...prev, day],
    );
  }, []);

  const getMinutesFrom24Hour = (time24: string) => {
    const [hour, minute] = time24.split(":").map(Number);
    return hour * 60 + minute;
  };

  const validateTimeRange = (start: string, end: string) => {
    const start24 = convertTimeForApi(start);
    const end24 = convertTimeForApi(end);
    const startMinutes = getMinutesFrom24Hour(start24);
    const endMinutes = getMinutesFrom24Hour(end24);

    if (startMinutes >= endMinutes) {
      return "End time must be after start time";
    }

    return null;
  };

  const validateNoOverlap = (slots: TimingSlot[]) => {
    const parsed = slots.map((slot) => {
      const start24 = convertTimeForApi(slot.start);
      const end24 = convertTimeForApi(slot.end);

      return {
        id: slot.id,
        start: getMinutesFrom24Hour(start24),
        end: getMinutesFrom24Hour(end24),
      };
    });

    const sorted = [...parsed].sort((a, b) => a.start - b.start);

    for (let i = 1; i < sorted.length; i += 1) {
      if (sorted[i].start < sorted[i - 1].end) {
        return "Time slots should not overlap";
      }
    }

    return null;
  };

  const addTiming = useCallback(() => {
    setTimings((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        start: "09:00 AM",
        end: "05:00 PM",
      },
    ]);
  }, []);

  const removeTiming = useCallback((id: string) => {
    setTimings((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateTiming = useCallback(
    (id: string, key: "start" | "end", value: string) => {
      setTimings((prev) =>
        prev.map((item) => (item.id === id ? { ...item, [key]: value } : item)),
      );
    },
    [],
  );

  const validateForm = () => {
    if (!discount || discount < 1 || discount > 100) {
      Toast.show({
        type: "error",
        text1: "Discount percentage must be between 1 and 100",
      });
      return false;
    }

    if (!selectedDays.length) {
      Toast.show({
        type: "error",
        text1: "Select at least one day",
      });
      return false;
    }

    if (!allTimeOffer) {
      if (!timings.length) {
        Toast.show({
          type: "error",
          text1: "Add at least one timing slot",
        });
        return false;
      }

      for (const slot of timings) {
        if (!slot.start || !slot.end) {
          Toast.show({
            type: "error",
            text1: "Please select both start and end time",
          });
          return false;
        }

        const timeError = validateTimeRange(slot.start, slot.end);
        if (timeError) {
          Toast.show({
            type: "error",
            text1: timeError,
          });
          return false;
        }
      }

      const overlapError = validateNoOverlap(timings);
      if (overlapError) {
        Toast.show({
          type: "error",
          text1: overlapError,
        });
        return false;
      }
    }

    return true;
  };

  const handleSave = async () => {
    try {
      if (saveLoading) return;
      if (!validateForm()) return;

      setSaveLoading(true);

      const payload = {
        branch_id: branchId,
        discount_for: discountFor,
        discount_percentage: discount,
        is_specific_time: !allTimeOffer,
        slots: allTimeOffer
          ? selectedDays.map((day) => ({
              day: day.toLowerCase(),
            }))
          : selectedDays.flatMap((day) =>
              timings.map((slot) => ({
                day: day.toLowerCase(),
                start_time: convertTimeForApi(slot.start),
                end_time: convertTimeForApi(slot.end),
              })),
            ),
      };

      const res = await menuApi.createItemsDiscount(payload);

      Toast.show({
        type: "success",
        text1:
          res?.data?.message || res?.message || "Discount created successfully",
      });

      closeModal();
      await fetchDiscounts();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1:
          error?.response?.data?.message ||
          error?.message ||
          "Failed to create discount",
      });
    } finally {
      setSaveLoading(false);
    }
  };

  const askDelete = useCallback((item: DiscountItem) => {
    setDeleteTarget(item);
  }, []);

  const handleDelete = useCallback(async () => {
    const deleteId =
      deleteTarget?.discount_id ||
      deleteTarget?.vendor_discount_id ||
      deleteTarget?.id;

    if (!deleteId || deleteLoading) return;

    try {
      setDeleteLoading(true);
      const res = await menuApi.deleteVendorDiscount(deleteId);

      Toast.show({
        type: "success",
        text1:
          res?.data?.message || res?.message || "Discount deleted successfully",
      });

      setDeleteTarget(null);
      await fetchDiscounts();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1:
          error?.response?.data?.message ||
          error?.message ||
          "Failed to delete discount",
      });
    } finally {
      setDeleteLoading(false);
    }
  }, [deleteLoading, deleteTarget, fetchDiscounts]);

  const formatDay = (day?: string) => {
    if (!day) return "--";
    return day.charAt(0).toUpperCase() + day.slice(1, 3);
  };

  const getDaysLabel = (item: DiscountItem) => {
    if (!item.slots?.length) return "No days";

    const uniqueDays = Array.from(
      new Set(item.slots.map((s) => s?.day).filter(Boolean)),
    ) as string[];

    const days = uniqueDays.map((day) => formatDay(day));

    if (days.length === 7) return "Every Day";

    return days.join(" • ");
  };

  const getScheduleRows = (item: DiscountItem) => {
    if (!item.slots?.length || !item.is_specific_time) return [];

    return item.slots.map((slot) => ({
      day: formatDay(slot.day),
      start: slot.start_time || "--",
      end: slot.end_time || "--",
    }));
  };

  const totalActiveDiscounts = useMemo(
    () => discounts?.length || 0,
    [discounts],
  );

  const saveDisabled = saveLoading;

  return (
    <GradientScreen>
      <CommonHeader title="Manage Discounts" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <View style={styles.heroCard}>
            <View style={styles.heroInner}>
              <View style={styles.heroTextWrap}>
                <Text style={styles.heroTitle}>Vendor Discounts</Text>
                <Text style={styles.heroSubtitle}>
                  Manage active discount rules setup.
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.92}
                style={styles.addButton}
                onPress={openCreateModal}
              >
                <Feather name="plus" size={15} color={Colors.textLight} />
                <Text style={styles.addButtonText}>Add Discount</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.listHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.listTitle}>Existing discounts</Text>
              <Text style={styles.listSubtitle}>
                Review offers, timing windows, and remove outdated rules.
              </Text>
            </View>
          </View>

          {listLoading ? (
            <View style={styles.loaderBox}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.loaderText}>Loading discounts...</Text>
            </View>
          ) : discounts.length === 0 ? (
            <View style={styles.emptyStateCard}>
              <View style={styles.emptyIconWrap}>
                <Ionicons
                  name="pricetags-outline"
                  size={18}
                  color={Colors.gray500}
                />
              </View>
              <Text style={styles.emptyTitle}>No discounts added yet</Text>
              <Text style={styles.emptySubtitle}>
                Create your first discount rule to start vendor-level offers.
              </Text>

              <TouchableOpacity
                activeOpacity={0.92}
                style={styles.emptyActionBtn}
                onPress={openCreateModal}
              >
                <Feather name="plus" size={15} color={Colors.textLight} />
                <Text style={styles.emptyActionText}>Create Discount</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.cardsWrap}>
              {discounts.map((item, index) => {
                const itemId =
                  item.discount_id ||
                  item.vendor_discount_id ||
                  item.id ||
                  index;

                return (
                  <View key={String(itemId)} style={styles.discountCard}>
                    <View style={styles.discountTopRow}>
                      <View style={{ flex: 1 }}>
                        <View style={styles.discountTypeBadge}>
                          <Text style={styles.discountTypeBadgeText}>
                            {item.discount_for === "food"
                              ? "Food"
                              : item.discount_for === "drinks"
                                ? "Drinks"
                                : "Total Bill"}
                          </Text>
                        </View>

                        <Text style={styles.discountPercent}>
                          {item.discount_percentage}% OFF
                        </Text>
                      </View>

                      <TouchableOpacity
                        activeOpacity={0.9}
                        style={styles.deleteIconBtn}
                        onPress={() => askDelete(item)}
                      >
                        <Feather
                          name="trash-2"
                          size={17}
                          color={Colors.brandRed}
                        />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.metaBlock}>
                      <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Days</Text>
                        <Text style={styles.metaValue}>
                          {getDaysLabel(item)}
                        </Text>
                      </View>

                      {!item.is_specific_time ? (
                        <View style={styles.metaRow}>
                          <Text style={styles.metaLabel}>Timing</Text>
                          <Text style={[styles.metaValue, styles.allDayText]}>
                            All Day
                          </Text>
                        </View>
                      ) : (
                        <>
                          <Text
                            style={[styles.metaLabel, styles.scheduleLabel]}
                          >
                            Schedule
                          </Text>

                          {getScheduleRows(item).map((slot, idx) => (
                            <View
                              key={`${slot.day}-${idx}`}
                              style={styles.scheduleRow}
                            >
                              <Text style={styles.scheduleDay}>{slot.day}</Text>
                              <Text style={styles.scheduleTime}>
                                {slot.start} - {slot.end}
                              </Text>
                            </View>
                          ))}
                        </>
                      )}
                    </View>

                    <View style={styles.statusRow}>
                      <View
                        style={[
                          styles.statusPill,
                          item.is_specific_time
                            ? styles.statusPillWarning
                            : styles.statusPillSuccess,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusPillText,
                            item.is_specific_time
                              ? styles.statusPillWarningText
                              : styles.statusPillSuccessText,
                          ]}
                        >
                          {item.is_specific_time
                            ? "Specific Time"
                            : "All Time Offer"}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>

        <Modal
          visible={modalVisible}
          animationType="fade"
          transparent
          statusBarTranslucent
          onRequestClose={closeModal}
        >
          <View style={styles.modalOverlay}>
            <Pressable style={styles.backdropPressArea} onPress={closeModal} />

            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : undefined}
              style={styles.modalKeyboardWrap}
            >
              <View style={styles.modalCard}>
                <View style={styles.modalHandle} />

                <View style={styles.sheetHeader}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.sheetTitle}>Create discount rule</Text>
                    <Text style={styles.sheetSubtitle}>
                      Set discount type, percentage, active days, and timing.
                    </Text>
                  </View>

                  <Pressable onPress={closeModal} style={styles.sheetCloseBtn}>
                    <Ionicons name="close" size={18} color={Colors.gray700} />
                  </Pressable>
                </View>

                <ScrollView
                  style={styles.modalScroll}
                  contentContainerStyle={styles.modalScrollContent}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <View style={styles.formCard}>
                    <View style={styles.sectionCard}>
                      <SliderInput
                        label="Discount Percentage"
                        value={discount}
                        min={1}
                        max={100}
                        onChange={setDiscount}
                      />
                    </View>

                    <View style={styles.sectionCard}>
                      <Text style={styles.sectionTitle}>
                        Discount applies to
                      </Text>
                      <View style={styles.optionColumn}>
                        <SelectionItem
                          label="Food"
                          type="radio"
                          selected={discountFor === "food"}
                          onPress={() => setDiscountFor("food")}
                        />
                        <SelectionItem
                          label="Drinks"
                          type="radio"
                          selected={discountFor === "drinks"}
                          onPress={() => setDiscountFor("drinks")}
                        />
                        <SelectionItem
                          label="Total Bill"
                          type="radio"
                          selected={discountFor === "total_bill"}
                          onPress={() => setDiscountFor("total_bill")}
                        />
                      </View>
                    </View>

                    <View style={styles.sectionCard}>
                      <View style={styles.sectionHeaderRow}>
                        <Text style={styles.sectionTitle}>
                          Select active days
                        </Text>
                        <Text style={styles.sectionHint}>
                          {selectedDays.length} selected
                        </Text>
                      </View>

                      <View style={styles.daysChipsWrap}>
                        {DAYS.map((day) => {
                          const selected = selectedDays.includes(day);
                          return (
                            <TouchableOpacity
                              key={day}
                              activeOpacity={0.9}
                              style={[
                                styles.dayChip,
                                selected && styles.dayChipActive,
                              ]}
                              onPress={() => toggleDay(day)}
                            >
                              <Text
                                style={[
                                  styles.dayChipText,
                                  selected && styles.dayChipTextActive,
                                ]}
                              >
                                {day}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>

                    <View style={styles.sectionCard}>
                      <Text style={styles.sectionTitle}>Offer timing</Text>
                      <View style={styles.optionColumn}>
                        <SelectionItem
                          label="All time offer"
                          type="radio"
                          selected={allTimeOffer}
                          onPress={() => setAllTimeOffer(true)}
                        />
                        <SelectionItem
                          label="Specific timings"
                          type="radio"
                          selected={!allTimeOffer}
                          onPress={() => setAllTimeOffer(false)}
                        />
                      </View>

                      {!allTimeOffer && (
                        <View style={styles.timingCard}>
                          {timings.map((slot, index) => (
                            <View key={slot.id} style={styles.timingBlock}>
                              <View style={styles.timingHeaderRow}>
                                <Text style={styles.timingTitle}>
                                  Time slot {index + 1}
                                </Text>

                                {timings.length > 1 && (
                                  <TouchableOpacity
                                    activeOpacity={0.92}
                                    onPress={() => removeTiming(slot.id)}
                                    style={styles.deleteSmallBtn}
                                  >
                                    <Feather
                                      name="trash-2"
                                      size={15}
                                      color={Colors.brandRed}
                                    />
                                  </TouchableOpacity>
                                )}
                              </View>

                              <View style={styles.timeRow}>
                                <View style={styles.timeField}>
                                  <TimeWheelField
                                    label="Start Time"
                                    value={slot.start}
                                    onChange={(value) =>
                                      updateTiming(slot.id, "start", value)
                                    }
                                  />
                                </View>

                                <View style={styles.timeSpacer} />

                                <View style={styles.timeField}>
                                  <TimeWheelField
                                    label="End Time"
                                    value={slot.end}
                                    onChange={(value) =>
                                      updateTiming(slot.id, "end", value)
                                    }
                                  />
                                </View>
                              </View>
                            </View>
                          ))}

                          {/* <TouchableOpacity
                            activeOpacity={0.92}
                            onPress={addTiming}
                            style={styles.addSlotBtn}
                          >
                            <Feather
                              name="plus"
                              size={16}
                              color={Colors.primary}
                            />
                            <Text style={styles.addSlotText}>
                              Add time slot
                            </Text>
                          </TouchableOpacity> */}
                        </View>
                      )}
                    </View>
                  </View>
                </ScrollView>

                <View style={styles.sheetFooter}>
                  <PrimaryButton
                    title={saveLoading ? "Saving..." : "Save Discount"}
                    fullWidth
                    loading={saveLoading}
                    onPress={handleSave}
                    disabled={saveDisabled}
                    style={styles.saveButton}
                  />
                </View>
              </View>
            </KeyboardAvoidingView>
          </View>
        </Modal>

        <ConfirmModal
          visible={!!deleteTarget}
          title="Delete Discount?"
          description="This discount rule will be removed permanently from this branch."
          image={require("@/assets/images/warning.png")}
          confirmText={deleteLoading ? "Deleting..." : "Delete"}
          cancelText="Cancel"
          onConfirm={handleDelete}
          confirmColor={Colors.brandRed}
          onCancel={() => {
            if (deleteLoading) return;
            setDeleteTarget(null);
          }}
        />
      </KeyboardAvoidingView>
    </GradientScreen>
  );
};

export default PriceDiscountPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 28,
  },

  heroCard: {
    marginBottom: 12,
    borderRadius: 20,
    backgroundColor: Colors.textLight,
    borderWidth: 1,
    borderColor: Colors.gray100,
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },

  heroInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  heroTextWrap: {
    flex: 1,
    paddingRight: 8,
  },

  heroTitle: {
    color: Colors.gray900,
    fontSize: fs(17),
    fontFamily: fontStyle.bold,
  },

  heroSubtitle: {
    marginTop: 4,
    color: Colors.gray600,
    fontSize: fs(12),
    lineHeight: lh(18),
    fontFamily: fontStyle.regular,
  },

  addButton: {
    minHeight: 40,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  addButtonText: {
    color: Colors.textLight,
    fontFamily: fontStyle.semiBold,
    fontSize: fs(12),
  },

  summaryChipRow: {
    marginTop: 12,
    flexDirection: "row",
  },

  summaryChip: {
    minWidth: 120,
    backgroundColor: Colors.lightBackground,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.gray100,
  },

  summaryChipLabel: {
    color: Colors.gray600,
    fontSize: fs(11),
    fontFamily: fontStyle.medium,
  },

  summaryChipValue: {
    marginTop: 3,
    color: Colors.gray900,
    fontSize: fs(15),
    fontFamily: fontStyle.bold,
  },

  listHeader: {
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  listTitle: {
    color: Colors.gray900,
    fontSize: fs(15),
    fontFamily: fontStyle.bold,
  },

  listSubtitle: {
    marginTop: 3,
    color: Colors.gray600,
    fontSize: fs(11),
    lineHeight: lh(17),
    fontFamily: fontStyle.regular,
  },

  loaderBox: {
    minHeight: 110,
    borderRadius: 18,
    backgroundColor: Colors.textLight,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.gray100,
  },

  loaderText: {
    marginTop: 8,
    color: Colors.gray600,
    fontSize: fs(12),
    fontFamily: fontStyle.medium,
  },

  emptyStateCard: {
    backgroundColor: Colors.textLight,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 22,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.gray100,
  },

  emptyIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.lightBackground,
    marginBottom: 10,
  },

  emptyTitle: {
    color: Colors.gray900,
    fontSize: fs(15),
    fontFamily: fontStyle.semiBold,
  },

  emptySubtitle: {
    marginTop: 5,
    color: Colors.gray600,
    fontSize: fs(12),
    lineHeight: lh(18),
    textAlign: "center",
    fontFamily: fontStyle.regular,
  },

  emptyActionBtn: {
    marginTop: 14,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  emptyActionText: {
    color: Colors.textLight,
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
  },

  cardsWrap: {
    gap: 10,
  },

  discountCard: {
    backgroundColor: Colors.textLight,
    borderRadius: 18,
    padding: 13,
    borderWidth: 1,
    borderColor: Colors.gray100,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  discountTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },

  discountTypeBadge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: Colors.lightBackground,
    borderWidth: 1,
    borderColor: Colors.gray100,
  },

  discountTypeBadgeText: {
    color: Colors.gray700,
    fontSize: fs(11),
    fontFamily: fontStyle.semiBold,
    textTransform: "capitalize",
  },

  discountPercent: {
    marginTop: 8,
    color: Colors.gray900,
    fontSize: fs(18),
    fontFamily: fontStyle.bold,
  },

  deleteIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${Colors.brandRed}12`,
  },

  metaBlock: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
    gap: 8,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },

  metaLabel: {
    width: 62,
    color: Colors.gray500,
    fontSize: fs(11),
    fontFamily: fontStyle.medium,
  },

  metaValue: {
    flex: 1,
    textAlign: "right",
    color: Colors.gray800,
    fontSize: fs(11),
    lineHeight: lh(17),
    fontFamily: fontStyle.regular,
  },

  allDayText: {
    color: Colors.darkGreen,
    fontFamily: fontStyle.semiBold,
  },

  scheduleLabel: {
    marginTop: 12,
    marginBottom: 4,
  },

  scheduleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },

  scheduleDay: {
    color: Colors.gray700,
    fontFamily: fontStyle.medium,
    fontSize: fs(11),
  },

  scheduleTime: {
    color: Colors.gray700,
    fontFamily: fontStyle.medium,
    fontSize: fs(11),
  },

  statusRow: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "flex-start",
  },

  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },

  statusPillWarning: {
    backgroundColor: `${Colors.primary}14`,
  },

  statusPillSuccess: {
    backgroundColor: `${Colors.darkGreen || Colors.primary}14`,
  },

  statusPillText: {
    fontSize: fs(10),
    fontFamily: fontStyle.semiBold,
  },

  statusPillWarningText: {
    color: Colors.primary,
  },

  statusPillSuccessText: {
    color: Colors.darkGreen || Colors.primary,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.42)",
    justifyContent: "flex-end",
  },

  backdropPressArea: {
    ...StyleSheet.absoluteFillObject,
  },

  modalKeyboardWrap: {
    flex: 1,
    justifyContent: "flex-end",
  },

  modalCard: {
    maxHeight: "95%",
    minHeight: "80%",
    backgroundColor: Colors.textLight,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 18,
  },

  modalHandle: {
    alignSelf: "center",
    width: 54,
    height: 5,
    borderRadius: 999,
    backgroundColor: Colors.gray300 || Colors.gray200,
    marginTop: 10,
    marginBottom: 4,
  },

  sheetHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 12,
  },

  sheetTitle: {
    fontSize: fs(14),
    color: Colors.gray900,
    fontFamily: fontStyle.bold,
  },

  sheetSubtitle: {
    fontSize: fs(10),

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

  modalScroll: {
    flex: 1,
  },

  modalScrollContent: {
    padding: 14,
    paddingBottom: 28,
  },

  formCard: {
    gap: 12,
  },

  sectionCard: {
    backgroundColor: Colors.textLight,
  },

  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 10,
  },

  sectionTitle: {
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginBottom: 10,
    fontSize: fs(15),
  },

  sectionHint: {
    color: Colors.gray500,
    fontSize: fs(11),
    fontFamily: fontStyle.medium,
  },

  optionColumn: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  daysChipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  dayChip: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.gray200 || Colors.gray100,
    backgroundColor: Colors.textLight || Colors.green300,
    alignItems: "center",
    justifyContent: "center",
  },

  dayChipActive: {
    backgroundColor: `${Colors.primary}12`,
    borderColor: `${Colors.primary}50`,
  },

  dayChipText: {
    color: Colors.gray700,
    fontSize: fs(12),
    fontFamily: fontStyle.medium,
  },

  dayChipTextActive: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  timingCard: {
    backgroundColor: Colors.textLight,
    borderRadius: 16,
    paddingTop: 10,
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
  },

  timingBlock: {
    borderRadius: 14,
    backgroundColor: Colors.lightBackground,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.gray100,
  },

  timingHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  timingTitle: {
    color: Colors.gray900,
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
  },

  deleteSmallBtn: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${Colors.brandRed}10`,
  },

  timeRow: {
    flexDirection: "row",
    alignItems: "flex-end",
  },

  timeField: {
    flex: 1,
  },

  timeSpacer: {
    width: 10,
  },

  addSlotBtn: {
    minHeight: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: `${Colors.primary}22`,
    backgroundColor: `${Colors.primary}08`,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 2,
  },

  addSlotText: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
    fontSize: fs(12),
  },

  sheetFooter: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: Platform.OS === "ios" ? 24 : 30,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 10,
    backgroundColor: Colors.textLight,
  },

  saveButton: {
    marginBottom: 0,
  },
});
