import React, { useEffect, useState } from "react";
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
import { useTranslation } from "react-i18next";
import * as SecureStore from "expo-secure-store";
import Toast from "react-native-toast-message";
import i18n from "@/i18n";
import { LANGUAGES } from "@/app/select-language-screen"; // or wherever you exported it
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

/* ---------------- SCREEN ---------------- */

const AppSetting = () => {
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [workingOpen, setWorkingOpen] = useState(true);
  const [timeOpen, setTimeOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);

  const [category, setCategory] = useState("Restaurant");
  const { t } = useTranslation();

  const [language, setLanguage] = useState("en");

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

  useEffect(() => {
    const loadLanguage = async () => {
      const saved = await SecureStore.getItemAsync("LANGUAGE");
      if (saved) setLanguage(saved);
    };

    loadLanguage();
  }, []);

  /* ---------- HANDLERS ---------- */
  const changeLanguage = async (lang: string) => {
    try {
      await SecureStore.setItemAsync("LANGUAGE", lang);

      await i18n.changeLanguage(lang);

      setLanguage(lang);

      Toast.show({
        type: "success",
        text1: t("language_updated"),
        text2: t("language_changed_success"),
      });
    } catch (e) {
      console.log("Language change error", e);
    }
  };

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
        title={t("settings")}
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
            <Text style={styles.dropdownTitle}>{t("business_category")}</Text>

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
            <Text style={styles.dropdownTitle}>{t("working_days")}</Text>

            <Ionicons
              name={workingOpen ? "chevron-up" : "chevron-down"}
              size={20}
              color={Colors.textDark}
            />
          </TouchableOpacity>

          {workingOpen && (
            <View style={styles.section}>
              <View style={styles.rowBetween}>
                <Text style={styles.sectionTitle}>{t("working_days")}</Text>

                <TouchableOpacity onPress={selectAll}>
                  <Text style={styles.selectAll}>{t("select_all")}</Text>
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
            <Text style={styles.dropdownTitle}>
              {t("opening_closing_time")}
            </Text>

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
            <Text style={styles.dropdownTitle}>{t("select_language")}</Text>

            <Ionicons
              name={languageOpen ? "chevron-up" : "chevron-down"}
              size={20}
              color={Colors.textDark}
            />
          </TouchableOpacity>

          {languageOpen && (
            <View style={styles.dropdownContent}>
              {LANGUAGES.map((lang) => (
                <SelectionItem
                  key={lang.value}
                  label={lang.label}
                  selected={language === lang.value}
                  onPress={() => changeLanguage(lang.value)}
                />
              ))}
            </View>
          )}

          {/* MUTE NOTIFICATION */}

          <View style={styles.switchRow}>
            <Text style={styles.dropdownTitle}>{t("mute_notification")}</Text>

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
