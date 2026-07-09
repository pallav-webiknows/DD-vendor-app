import { View, StyleSheet, Image } from "react-native";
import React, { useEffect, useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonDropdown from "@/components/common/CommonDropDown";
import { PrimaryButton } from "@/components/common/primaryButton";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { ms } from "react-native-size-matters";
import i18n, { LANGUAGE_KEY } from "@/i18n";
import { useTranslation } from "react-i18next";
import Toast from "react-native-toast-message";

type Option = {
  label: string;
  value: string;
};

export const LANGUAGES: Option[] = [
  { label: "English (English)", value: "en" },
  { label: "मराठी (Marathi)", value: "mr" },
  { label: "हिन्दी (Hindi)", value: "hi" },
  { label: "தமிழ் (Tamil)", value: "ta" },
  { label: "ଓଡ଼ିଆ (Odia)", value: "or" },

  // { label: "অসমীয়া (Assamese)", value: "as" },
  // { label: "বাংলা (Bengali)", value: "bn" },
  // { label: "ગુજરાતી (Gujarati)", value: "gu" },
  // { label: "ಕನ್ನಡ (Kannada)", value: "kn" },
  // { label: "ਪੰਜਾਬੀ (Punjabi)", value: "pa" },
  // { label: "తెలుగు (Telugu)", value: "te" },
];
const SelectLanguageScreen = () => {
  const { t } = useTranslation();
  const [language, setLanguage] = useState<Option | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const currentLang = i18n.language;
    const selected =
      LANGUAGES.find((item) => item.value === currentLang) || null;
    setLanguage(selected);
  }, []);

  const handleProceed = async () => {
    if (!language) return;
    setLoading(true);
    try {
      await SecureStore.setItemAsync(LANGUAGE_KEY, language.value);
      await i18n.changeLanguage(language.value);
      // Toast.show({
      //   type: "success",
      //   text1: i18n.t("language_updated"),
      // });
      router.replace("/");
    } catch (e) {
      console.error("Failed to save language", e);
    } finally {
      setLoading(false);
    }
  };
  return (
    <GradientScreen>
      <View style={styles.container}>
        <View style={styles.topContent}>
          <View style={styles.logoContainer}>
            <Image
              source={require("@/assets/png/logo.webp")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          {/* Language Dropdown */}
          <View style={styles.dropdownContainer}>
            <CommonDropdown
              label={t("select_language")}
              value={language}
              options={LANGUAGES}
              onSelect={setLanguage}
            />
          </View>
        </View>

        {/* Bottom Button */}
        <View style={styles.bottomButton}>
          <PrimaryButton
            title={t("continue")}
            disabled={!language || loading}
            fullWidth
            loading={loading}
            onPress={handleProceed}
          />
        </View>
      </View>
    </GradientScreen>
  );
};

export default SelectLanguageScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  topContent: {
    flex: 1,
    paddingBottom: 60,
  },
  logoContainer: {
    alignItems: "center",
  },
  logo: {
    width: ms(300),
    height: ms(300),
  },
  dropdownContainer: {
    width: "100%",
    maxWidth: 400,
  },
  bottomButton: {
    position: "absolute",
    bottom: 40,
    left: 24,
    right: 24,
  },
});
