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
import i18n, { LANGUAGE_KEY } from "@/i18n";
import { LANGUAGES } from "@/app/select-language-screen"; // or wherever you exported it
import { SelectionItem } from "@/components/common/selections";
import TimeInput from "@/components/common/TimeInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useProfileManagementStore } from "@/store/profile.store";
import { Colors, Spacing, Typography, fontStyle } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useOnboardingStore } from "@/store/onboarding.store";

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
const MODE_CONFIG = {
  1: "Restaurant",
  3: "Catering",
};
/* ---------------- SCREEN ---------------- */

const AppSetting = () => {
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [workingOpen, setWorkingOpen] = useState(true);
  const [timeOpen, setTimeOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const { businessData, getBusinessInfo } = useProfileManagementStore();
  const { updateWorkingDays } = useProfileManagementStore();
  const [category, setCategory] = useState("Restaurant");
  const { t } = useTranslation();
  const { selectedWorkingMode, activeModeId, setActiveModeId } =
    useOnboardingStore();

  const [language, setLanguage] = useState("en");

  const [mute, setMute] = useState(false);

  const [selectedDays, setSelectedDays] = useState([]);

  const [openingTime, setOpeningTime] = useState(new Date());
  const [closingTime, setClosingTime] = useState(new Date());

  useEffect(() => {
    getBusinessInfo();
  }, []);

  useEffect(() => {
    if (!businessData?.data?.workingDays) return;

    const workingDays = businessData.data.workingDays;

    // set selected days
    const days = workingDays.map(
      (d) => d.day.charAt(0).toUpperCase() + d.day.slice(1),
    );
    setSelectedDays(days);

    // set time (take first entry as common timing)
    if (workingDays.length > 0) {
      const open = workingDays[0].opening_time;
      const close = workingDays[0].closing_time;

      const openDate = new Date();
      openDate.setHours(open.split(":")[0], open.split(":")[1]);

      const closeDate = new Date();
      closeDate.setHours(close.split(":")[0], close.split(":")[1]);

      setOpeningTime(openDate);
      setClosingTime(closeDate);
    }
  }, [businessData]);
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
      await SecureStore.setItemAsync(LANGUAGE_KEY, lang);

      await i18n.changeLanguage(lang);

      setLanguage(lang);

      Toast.show({
        type: "success",
        text1: i18n.t("language_updated"),
        text2: i18n.t("language_changed_success"),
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

  const handleModeChange = (modeId: number) => {
    if (activeModeId === modeId) return;

    setActiveModeId(modeId);

    Toast.show({
      type: "success",
      text1: "Business mode updated",
    });

    router.replace("/(tabs)/home");
  };

  const selectAll = () => {
    if (selectedDays.length === daysList.length) {
      setSelectedDays([]);
    } else {
      setSelectedDays(daysList);
    }
  };

  const formatTime = (date) => {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  const handleSave = async () => {
    try {
      const payload = {
        working_days: selectedDays.map((d) => d.toLowerCase()),
        opening_time: formatTime(openingTime),
        closing_time: formatTime(closingTime),
      };

      console.log("PAYLOAD 👉", payload);

      const res = await updateWorkingDays(payload);
      Toast.show({
        type: "success",
        text1: "Updated",
        text2: "Working days updated successfully",
      });
    } catch (e) {
      console.log(e);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to update",
      });
    }
  };
  /* ---------------- UI ---------------- */

  return (
    <GradientScreen>
      <CommonHeader
        title={t("settings")}
        onBackPress={() => router.push("/(tabs)/profile")}
      />

      <BottomDrawer heightPercent={0.86}>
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

          {selectedWorkingMode?.[0]?.mode_id?.length > 1 && (
            <>
              <TouchableOpacity style={styles.dropdown}>
                <Text style={styles.dropdownTitle}>Business Mode</Text>
              </TouchableOpacity>

              <View style={styles.dropdownContent}>
                {selectedWorkingMode[0].mode_id.map((modeId: number) => (
                  <SelectionItem
                    key={modeId}
                    label={MODE_CONFIG[modeId as keyof typeof MODE_CONFIG]}
                    selected={activeModeId === modeId}
                    onPress={() => handleModeChange(modeId)}
                  />
                ))}
              </View>
            </>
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
