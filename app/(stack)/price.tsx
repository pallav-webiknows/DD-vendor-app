import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { Colors, Typography, fontStyle } from "@/theme";

import { SelectionItem, SliderInput } from "@/components/common/selections";
import TimeInput from "@/components/common/TimeInput";
import { PrimaryButton } from "@/components/common/primaryButton";

const daysList = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const PriceDiscountPage = () => {
  const [discount, setDiscount] = useState(30);

  const [discountFor, setDiscountFor] = useState<"food" | "drinks" | "total">(
    "food",
  );

  const [selectedDays, setSelectedDays] = useState<string[]>(daysList);

  const [allTimeOffer, setAllTimeOffer] = useState(false);

  const [slots, setSlots] = useState([
    { id: "1", start: new Date(), end: new Date() },
  ]);

  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const addSlot = () => {
    setSlots((prev) => [
      ...prev,
      { id: Date.now().toString(), start: new Date(), end: new Date() },
    ]);
  };

  const removeSlot = (id: string) => {
    setSlots((prev) => prev.filter((slot) => slot.id !== id));
  };

  const updateSlot = (id: string, key: "start" | "end", value: Date) => {
    setSlots((prev) =>
      prev.map((slot) => (slot.id === id ? { ...slot, [key]: value } : slot)),
    );
  };

  return (
    <GradientScreen>
      <CommonHeader title="Pricing & Discounts" />

      <BottomDrawer
        heightPercent={0.75}
        headerTitle="Add discounts or promotional prices."
      >
        <View style={styles.container}>
          {/* Discount */}
          <SliderInput
            label="Add Discount"
            min={1}
            max={100}
            value={discount}
            onChange={setDiscount}
          />

          {/* Discount For */}
          <Text style={styles.sectionTitle}>Add Discount For</Text>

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

            <View style={styles.centerItem}>
              <SelectionItem
                label="Total Bill"
                type="radio"
                selected={discountFor === "total"}
                onPress={() => setDiscountFor("total")}
              />
            </View>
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
            label="Custom time slots"
            type="radio"
            selected={!allTimeOffer}
            onPress={() => setAllTimeOffer(false)}
          />

          {!allTimeOffer && (
            <View style={styles.slotCard}>
              {slots.map((slot, index) => (
                <View key={slot.id} style={styles.slotRow}>
                  <View style={{ flex: 1 }}>
                    <TimeInput
                      label="Start"
                      value={slot.start}
                      onChange={(d) => updateSlot(slot.id, "start", d)}
                    />
                  </View>

                  <View style={{ width: 12 }} />

                  <View style={{ flex: 1 }}>
                    <TimeInput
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

          <PrimaryButton title="Save" fullWidth onPress={() => {}} />
        </View>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default PriceDiscountPage;
const styles = StyleSheet.create({
  container: {
    padding: 8,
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

  centerItem: {
    alignItems: "flex-start",
  },

  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  dayItem: {
    width: "50%",
  },

  slotCard: {
    backgroundColor: Colors.gray100,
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
