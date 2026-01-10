import { View, StyleSheet, Image } from "react-native";
import React, { useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonDropdown from "@/components/common/CommonDropDown";
import { PrimaryButton } from "@/components/common/primaryButton";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";

type Option = {
  label: string;
  value: string;
};

export const LANGUAGES: Option[] = [
  { label: "Marathi", value: "mr" },
  { label: "English", value: "en" },
  { label: "Assamese", value: "as" },
  { label: "Bengali", value: "bn" },
  { label: "Gujarati", value: "gu" },
  { label: "Hindi", value: "hi" },
  { label: "Kannada", value: "kn" },
  { label: "Odia", value: "or" },
  { label: "Punjabi", value: "pa" },
  { label: "Tamil", value: "ta" },
  { label: "Telugu", value: "te" },
];

const SelectLanguageScreen = () => {
  const [language, setLanguage] = useState<Option | null>(null);

  const handleProceed = async () => {
    if (!language) return;

    try {
      // ✅ Save language
      await SecureStore.setItemAsync("LANGUAGE", language.value);

      // ✅ Mark first install completed (CRITICAL)
      await SecureStore.setItemAsync("APP_INSTALLED", "true");

      // ✅ Always go through index.tsx
      router.replace("/");
    } catch (e) {
      console.error("Failed to save language", e);
    }
  };

  return (
    <GradientScreen>
      <View style={styles.container}>
        {/* Top Content Group */}
        <View style={styles.topContent}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Image
              source={require("@/assets/png/AppLogo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          {/* Language Dropdown */}
          <View style={styles.dropdownContainer}>
            <CommonDropdown
              label="Select Language"
              value={language}
              options={LANGUAGES}
              onSelect={setLanguage}
            />
          </View>
        </View>

        {/* Bottom Button */}
        <View style={styles.bottomButton}>
          <PrimaryButton
            title="Continue"
            disabled={!language}
            fullWidth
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
    marginBottom: 64,
  },
  logo: {
    width: 300,
    height: 300,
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
