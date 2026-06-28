import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { Colors, Typography, fontStyle } from "@/theme";
import Toast from "react-native-toast-message";
import { SelectionItem, SliderInput } from "@/components/common/selections";
import TimeInput from "@/components/common/TimeInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useMenuFlowStore } from "@/store/menuFlow.store";
import TimeWheelField from "@/components/common/TimePickerSheet";
import { router } from "expo-router";
import { convertTimeForApi } from "@/utils/timeConvertor";

const daysList = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

type Slot = {
  id: string;
  start: string;
  end: string;
};

const PriceDiscountPage = () => {
  const [discount, setDiscount] = useState(30);
  const { createDiscount, loading } = useMenuFlowStore();
  const [discountFor, setDiscountFor] = useState<
    "food" | "drinks" | "total_bill"
  >("food");

  const [selectedDays, setSelectedDays] = useState<string[]>(daysList);

  const [allTimeOffer, setAllTimeOffer] = useState(false);

  const [slots, setSlots] = useState<Slot[]>([
    { id: "1", start: "11:00 AM", end: "06:00 PM" },
  ]);

  const toggleDay = useCallback((day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  }, []);

  const getMinutesFrom24Hour = (time24: string) => {
    const [hour, minute] = time24.split(":").map(Number);
    return hour * 60 + minute;
  };

  const validateSlot = (start: string, end: string) => {
    const start24 = convertTimeForApi(start);
    const end24 = convertTimeForApi(end);
    const startMinutes = getMinutesFrom24Hour(start24);
    const endMinutes = getMinutesFrom24Hour(end24);
    if (startMinutes >= endMinutes) {
      return "End time must be after start time";
    }
    return null;
  };

  const addSlot = useCallback(() => {
    setSlots((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        start: "09:00 AM",
        end: "05:00 PM",
      },
    ]);
  }, []);

  const removeSlot = useCallback((id: string) => {
    setSlots((prev) => prev.filter((slot) => slot.id !== id));
  }, []);

  const updateSlot = useCallback(
    (id: string, key: "start" | "end", value: string) => {
      setSlots((prev) =>
        prev.map((slot) => (slot.id === id ? { ...slot, [key]: value } : slot)),
      );
    },
    [],
  );

  const handleSave = async () => {
    try {
      if (!selectedDays.length) {
        Toast.show({
          type: "error",
          text1: "Select at least one day",
        });
        return;
      }

      if (!allTimeOffer) {
        for (const slot of slots) {
          const error = validateSlot(slot.start, slot.end);
          if (error) {
            Toast.show({
              type: "error",
              text1: error,
            });
            return;
          }
        }
      }

      const payload = {
        discount_for: discountFor,
        discount_percentage: discount,
        days: selectedDays.map((d) => d.toLowerCase()),
        is_specific_time: !allTimeOffer,
        timings: allTimeOffer
          ? []
          : slots.map((slot) => ({
              start_time: convertTimeForApi(slot.start),
              end_time: convertTimeForApi(slot.end),
            })),
      };
      console.log(payload);
      const res = await createDiscount(payload);
      console.log(res);
      Toast.show({
        type: "success",
        text1: `${res?.message}🎉`,
        text2: `Id is: ${res?.discount_id}`,
      });

      setTimeout(() => {
        router.replace("/(tabs)/home"); // adjust to your route
      }, 800);
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Failed to create discount",
      });
    }
  };

  return (
    <GradientScreen>
      <CommonHeader title="Create Discount's" />

      <BottomDrawer
        heightPercent={0.85}
        headerTitle="Add discounts or promotional prices."
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Discount Slider */}
          <SliderInput
            label="Discount Percentage"
            value={discount}
            min={1}
            max={100}
            onChange={setDiscount}
          />

          {/* Discount For */}
          <Text style={styles.sectionTitle}>Discount applies to</Text>

          <View style={styles.discountGrid}>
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

          {/* Days */}
          <Text style={styles.sectionTitle}>Select Days</Text>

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

          {/* Timing */}
          <Text style={styles.sectionTitle}>Offer Timing</Text>

          <SelectionItem
            label="All time offer"
            type="radio"
            selected={allTimeOffer}
            onPress={() => setAllTimeOffer(true)}
          />

          <SelectionItem
            label="I’ve separate day wise timing"
            type="radio"
            selected={!allTimeOffer}
            onPress={() => setAllTimeOffer(false)}
          />

          {!allTimeOffer && (
            <View style={styles.slotCard}>
              {slots.map((slot) => (
                <View key={slot.id} style={styles.slotRow}>
                  <View style={{ flex: 1 }}>
                    <TimeWheelField
                      label="Start Time"
                      value={slot.start}
                      onChange={(value) => {
                        updateSlot(slot.id, "start", value);
                      }}
                    />
                  </View>

                  <View style={{ width: 12 }} />

                  <View style={{ flex: 1 }}>
                    <TimeWheelField
                      label="End"
                      value={slot.end}
                      onChange={(d) => updateSlot(slot.id, "end", d)}
                    />
                  </View>

                  {slots.length > 1 && (
                    <TouchableOpacity
                      onPress={() => removeSlot(slot.id)}
                      style={styles.deleteBtn}
                    >
                      <Feather
                        name="trash-2"
                        size={18}
                        color={Colors.brandRed}
                      />
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              <TouchableOpacity onPress={addSlot} style={styles.addSlotBtn}>
                <Feather name="plus" size={18} color={Colors.primary} />
                <Text style={styles.addSlotText}>Add time slot</Text>
              </TouchableOpacity>
            </View>
          )}

          <PrimaryButton
            title="Save"
            fullWidth
            loading={loading}
            onPress={handleSave}
          />
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default PriceDiscountPage;

/* ------------------------------------------------ */
/* Styles */
/* ------------------------------------------------ */

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    padding: 6,
    paddingBottom: 50,
  },

  sectionTitle: {
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginTop: 20,
    fontSize: Typography.h3,
    marginBottom: 12,
  },

  discountGrid: {
    gap: 12,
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
    marginTop: 12,
    marginBottom: 12,
  },

  slotRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 12,
  },

  deleteBtn: {
    marginLeft: 8,
    padding: 6,
  },

  addSlotBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },

  addSlotText: {
    color: Colors.primary,
    fontFamily: fontStyle.medium,
    fontSize: Typography.body,
  },
});
