import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
} from "react-native";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import BottomDrawer from "@/components/ui/BottomDrawer";

import { SelectionItem } from "@/components/common/selections";
import TimeInput from "@/components/common/TimeInput";
import { PrimaryButton } from "@/components/common/primaryButton";

import { Colors, Spacing, Typography, fontStyle } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

/* ---------------- CONFIG ---------------- */

const daysList = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const categories = ["Restaurant", "Cafe", "Cloud Kitchen"];
const languages = ["English", "Hindi", "Gujarati"];

/* ---------------- SCREEN ---------------- */

const AppSetting = () => {
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [workingOpen, setWorkingOpen] = useState(true);
  const [timeOpen, setTimeOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);

  const [category, setCategory] = useState("Restaurant");
  const [language, setLanguage] = useState("English");

  const [mute, setMute] = useState(false);

  const [selectedDays, setSelectedDays] = useState([
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ]);

  const [openingTime, setOpeningTime] = useState(new Date());
  const [closingTime, setClosingTime] = useState(new Date());

  /* ---------- HANDLERS ---------- */

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((d) => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const selectAll = () => {
    if (selectedDays.length === daysList.length) {
      setSelectedDays([]);
    } else {
      setSelectedDays(daysList);
    }
  };

  const handleSave = () => {
    console.log({
      category,
      language,
      selectedDays,
      openingTime,
      closingTime,
      mute,
    });
  };

  /* ---------------- UI ---------------- */

  return (
    <GradientScreen>
      <CommonHeader
        title="Settings"
        onBackPress={() => router.push("/(tabs)/profile")}
      />

      <BottomDrawer heightPercent={0.9}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* BUSINESS CATEGORY */}

          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setCategoryOpen(!categoryOpen)}
          >
            <Text style={styles.dropdownTitle}>Business Category</Text>

            <Ionicons
              name={categoryOpen ? "chevron-up" : "chevron-down"}
              size={20}
              color={Colors.textDark}
            />
          </TouchableOpacity>

          {categoryOpen && (
            <View style={styles.dropdownContent}>
              {categories.map((item) => (
                <SelectionItem
                  key={item}
                  label={item}
                  selected={category === item}
                  onPress={() => setCategory(item)}
                />
              ))}
            </View>
          )}

          {/* WORKING DAYS */}

          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setWorkingOpen(!workingOpen)}
          >
            <Text style={styles.dropdownTitle}>Working Days</Text>

            <Ionicons
              name={workingOpen ? "chevron-up" : "chevron-down"}
              size={20}
              color={Colors.textDark}
            />
          </TouchableOpacity>

          {workingOpen && (
            <View style={styles.section}>
              <View style={styles.rowBetween}>
                <Text style={styles.sectionTitle}>Working Days</Text>

                <TouchableOpacity onPress={selectAll}>
                  <Text style={styles.selectAll}>Select All</Text>
                </TouchableOpacity>
              </View>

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
            </View>
          )}

          {/* OPENING TIME */}

          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setTimeOpen(!timeOpen)}
          >
            <Text style={styles.dropdownTitle}>Opening & Closing Time</Text>

            <Ionicons
              name={timeOpen ? "chevron-up" : "chevron-down"}
              size={20}
              color={Colors.textDark}
            />
          </TouchableOpacity>

          {timeOpen && (
            <View style={styles.timeRow}>
              <TimeInput
                label="Opening"
                value={openingTime}
                onChange={setOpeningTime}
              />

              <TimeInput
                label="Closing"
                value={closingTime}
                onChange={setClosingTime}
              />
            </View>
          )}

          {/* LANGUAGE */}

          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setLanguageOpen(!languageOpen)}
          >
            <Text style={styles.dropdownTitle}>Select Language</Text>

            <Ionicons
              name={languageOpen ? "chevron-up" : "chevron-down"}
              size={20}
              color={Colors.textDark}
            />
          </TouchableOpacity>

          {languageOpen && (
            <View style={styles.dropdownContent}>
              {languages.map((lang) => (
                <SelectionItem
                  key={lang}
                  label={lang}
                  selected={language === lang}
                  onPress={() => setLanguage(lang)}
                />
              ))}
            </View>
          )}

          {/* MUTE NOTIFICATION */}

          <View style={styles.switchRow}>
            <Text style={styles.dropdownTitle}>Mute Notification</Text>

            <Switch
              value={mute}
              onValueChange={setMute}
              trackColor={{ false: "#ccc", true: Colors.primary }}
              thumbColor="#fff"
            />
          </View>

          {/* SAVE BUTTON */}

          <PrimaryButton title="Save Changes" fullWidth onPress={handleSave} />
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default AppSetting;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1 },

  content: {
    padding: 16,
    paddingBottom: 80,
  },

  dropdown: {
    backgroundColor: "#F5F5F5",
    borderRadius: 14,
    padding: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },

  dropdownTitle: {
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },

  dropdownContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },

  section: {
    marginBottom: Spacing.lg,
  },

  sectionTitle: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  selectAll: {
    color: Colors.primary,
    fontFamily: fontStyle.medium,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },

  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  dayItem: {
    width: "50%",
    marginBottom: 8,
  },

  timeRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: Spacing.lg,
  },

  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: Spacing.lg,
  },
});
