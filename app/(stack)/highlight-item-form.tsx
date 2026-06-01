import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams } from "expo-router";

import GradientScreen from "@/components/layout/ScreenLayout";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { SelectionItem } from "@/components/common/selections";
import TimeInput from "@/components/common/TimeInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { Colors, Typography, fontStyle } from "@/theme";
import { useMenuFlowStore } from "@/store/menuFlow.store";
import Toast from "react-native-toast-message";
import CommonHeader from "@/components/common/stackHeader";

const daysList = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const TAG_OPTIONS = [
  { label: "Daily Special", value: "daily_special" },
  { label: "Weekly Special", value: "weekly_special" },
  { label: "Chef Pick", value: "chef_pick" },
  { label: "Recommended", value: "recommended" },
];

const HighlightItemForm = () => {
  /* ---------------- item from router ---------------- */

  const { item } = useLocalSearchParams();
  const menuItem = useMemo(() => JSON.parse(item as string), [item]);
  const menuItemId = menuItem?.id;
  const { addHighlightItem, loading } = useMenuFlowStore();
  /* ---------------- state ---------------- */

  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [isTimeLimited, setIsTimeLimited] = useState(false);

  const [tag, setTag] = useState(TAG_OPTIONS[0]);
  const [showTagList, setShowTagList] = useState(false);

  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const [daySlots, setDaySlots] = useState<
    Record<string, { id: string; start: Date; end: Date }[]>
  >({});

  /* ---------------- helpers ---------------- */

  const formatTime = (date: Date) => date.toTimeString().slice(0, 8);

  const formatDate = (date: Date) => date.toISOString().split("T")[0];

  const getMinutes = (d: Date) => d.getHours() * 60 + d.getMinutes();

  /* ---------------- day toggle ---------------- */

  const toggleDay = (day: string) => {
    setSelectedDays((prev) => {
      if (prev.includes(day)) {
        const updated = prev.filter((d) => d !== day);
        setDaySlots((s) => {
          const copy = { ...s };
          delete copy[day];
          return copy;
        });
        return updated;
      }

      setDaySlots((s) => ({
        ...s,
        [day]: [
          { id: Date.now().toString(), start: new Date(), end: new Date() },
        ],
      }));

      return [...prev, day];
    });
  };

  /* ---------------- slots ---------------- */

  const addSlot = (day: string) => {
    setDaySlots((prev) => ({
      ...prev,
      [day]: [
        ...prev[day],
        { id: Date.now().toString(), start: new Date(), end: new Date() },
      ],
    }));
  };

  const updateSlot = (day: string, id: string, key: any, val: Date) => {
    setDaySlots((prev) => ({
      ...prev,
      [day]: prev[day].map((s) => (s.id === id ? { ...s, [key]: val } : s)),
    }));
  };

  const removeSlot = (day: string, id: string) => {
    setDaySlots((prev) => ({
      ...prev,
      [day]: prev[day].filter((s) => s.id !== id),
    }));
  };

  /* ---------------- validation ---------------- */

  const validate = () => {
    if (!menuItemId) return "Invalid menu item";
    if (!selectedDays.length) return "Select at least one day";
    if (startDate > endDate) return "Start date must be before end date";

    if (isTimeLimited) {
      for (const day of selectedDays) {
        const slots = daySlots[day];
        if (!slots?.length) return `${day} needs at least 1 slot`;

        for (const s of slots) {
          if (getMinutes(s.end) <= getMinutes(s.start))
            return `Invalid time range in ${day}`;
        }
      }
    }

    return null;
  };
  const resetForm = () => {
    setSelectedDays([]);
    setIsTimeLimited(false);

    setTag(TAG_OPTIONS[0]);
    setShowTagList(false);

    setStartDate(new Date());
    setEndDate(new Date());

    setShowStartPicker(false);
    setShowEndPicker(false);

    setDaySlots({});
  };

  /* ---------------- save ---------------- */
  const handleSave = async () => {
    const error = validate();

    if (error) {
      Toast.show({
        type: "error",
        text1: `${error}`,
      });
      return;
    }

    const payload = {
      menu_item_id: menuItemId,
      tag: tag.value,
      is_time_limited: isTimeLimited,
      start_date: formatDate(startDate),
      end_date: formatDate(endDate),

      days: selectedDays.map((day) => ({
        day_of_week: day,
        slots: isTimeLimited
          ? daySlots[day].map((s) => ({
              start_time: formatTime(s.start),
              end_time: formatTime(s.end),
            }))
          : [],
      })),
    };

    try {
      const res = await addHighlightItem(payload);

      Toast.show({
        type: "success",
        text1: `${res.message}`,
      });
      resetForm();
    } catch (e) {
      Toast.show({
        type: "error",
        text1: `${e.message}`,
      });
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <GradientScreen>
      <CommonHeader title="Highlight Item Form" />
      <BottomDrawer heightPercent={0.8} headerTitle="Highlight Item">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.container}
        >
          {/* TAG */}
          <Text style={styles.sectionTitle}>Tag</Text>

          <View style={{ marginBottom: 12 }}>
            {/* Selected Field */}
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.dropdown}
              onPress={() => setShowTagList((p) => !p)}
            >
              <Text style={styles.dropdownText}>{tag.label}</Text>

              <Feather
                name={showTagList ? "chevron-up" : "chevron-down"}
                size={18}
                color={Colors.gray600}
              />
            </TouchableOpacity>

            {/* Dropdown List */}
            {showTagList && (
              <View style={styles.dropdownList}>
                {TAG_OPTIONS.map((t) => {
                  const selected = tag.value === t.value;

                  return (
                    <TouchableOpacity
                      key={t.value}
                      activeOpacity={0.7}
                      style={[
                        styles.dropdownItem,
                        selected && styles.dropdownItemActive,
                      ]}
                      onPress={() => {
                        setTag(t);
                        setShowTagList(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          selected && styles.dropdownItemTextActive,
                        ]}
                      >
                        {t.label}
                      </Text>

                      {selected && (
                        <Feather
                          name="check"
                          size={16}
                          color={Colors.primary}
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
          {/* DATE RANGE */}
          <Text style={styles.sectionTitle}>Date Range</Text>

          <View style={styles.row}>
            <TouchableOpacity
              style={styles.dateBox}
              onPress={() => setShowStartPicker(true)}
            >
              <Text>Start: {formatDate(startDate)}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dateBox}
              onPress={() => setShowEndPicker(true)}
            >
              <Text>End: {formatDate(endDate)}</Text>
            </TouchableOpacity>
          </View>

          {showStartPicker && (
            <DateTimePicker
              value={startDate}
              mode="date"
              onChange={(_, d) => {
                setShowStartPicker(false);
                if (d) setStartDate(d);
              }}
            />
          )}

          {showEndPicker && (
            <DateTimePicker
              value={endDate}
              mode="date"
              onChange={(_, d) => {
                setShowEndPicker(false);
                if (d) setEndDate(d);
              }}
            />
          )}

          {/* DAYS */}
          <Text style={styles.sectionTitle}>Days</Text>

          <View style={styles.daysGrid}>
            {daysList.map((day) => (
              <View key={day} style={styles.dayItem}>
                <SelectionItem
                  label={day}
                  selected={selectedDays.includes(day)}
                  onPress={() => toggleDay(day)}
                />
              </View>
            ))}
          </View>

          {/* TIMING */}
          <Text style={styles.sectionTitle}>Timing</Text>

          <SelectionItem
            label="All time"
            type="radio"
            selected={!isTimeLimited}
            onPress={() => setIsTimeLimited(false)}
          />

          <SelectionItem
            label="I’ve separate day wise timing "
            type="radio"
            selected={isTimeLimited}
            onPress={() => setIsTimeLimited(true)}
          />

          {isTimeLimited &&
            selectedDays.map((day) => (
              <View key={day} style={styles.slotCard}>
                <Text style={styles.dayTitle}>{day}</Text>

                {daySlots[day]?.map((slot) => (
                  <View key={slot.id} style={styles.slotRow}>
                    <TimeInput
                      label="Start"
                      value={slot.start}
                      onChange={(d) => updateSlot(day, slot.id, "start", d)}
                    />
                    <TimeInput
                      label="End"
                      value={slot.end}
                      onChange={(d) => updateSlot(day, slot.id, "end", d)}
                    />
                    <TouchableOpacity onPress={() => removeSlot(day, slot.id)}>
                      <Feather
                        name="trash-2"
                        size={18}
                        color={Colors.brandRed}
                      />
                    </TouchableOpacity>
                  </View>
                ))}

                <TouchableOpacity onPress={() => addSlot(day)}>
                  <Text style={styles.addSlot}>+ Add slot</Text>
                </TouchableOpacity>
              </View>
            ))}

          <PrimaryButton
            title="Save & Proceed"
            loading={loading}
            fullWidth
            onPress={handleSave}
          />
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default HighlightItemForm;

const styles = StyleSheet.create({
  container: {
    padding: 8,
    paddingBottom: 60,
  },

  sectionTitle: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.h3,
    marginVertical: 14,
  },

  row: {
    flexDirection: "row",
    gap: 10,
  },

  dateBox: {
    flex: 1,
    backgroundColor: "#f3f3f3",
    padding: 12,
    borderRadius: 10,
  },

  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  dayItem: {
    width: "50%",
  },

  slotCard: {
    backgroundColor: "#f3f3f3",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },

  dayTitle: {
    fontFamily: fontStyle.semiBold,
    marginBottom: 8,
  },

  slotRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 8,
  },

  addSlot: {
    color: Colors.primary,
  },
  dropdown: {
    backgroundColor: "#f5f6f8",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  dropdownText: {
    fontFamily: fontStyle.medium,
    fontSize: Typography.body,
    color: Colors.textDark,
  },

  dropdownList: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginTop: 8,
    overflow: "hidden",

    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },

  dropdownItem: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  dropdownItemActive: {
    backgroundColor: "#eef6ff",
  },

  dropdownItemText: {
    fontSize: Typography.body,
    color: Colors.textDark,
  },

  dropdownItemTextActive: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },
});
