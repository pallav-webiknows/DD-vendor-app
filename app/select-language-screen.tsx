import { View, StyleSheet, Image } from "react-native";
import React, { useEffect, useState } from "react";
import GradientScreen from "../components/layout/ScreenLayout";
import CommonDropdown from "../components/common/CommonDropDown";
import { PrimaryButton } from "../components/common/primaryButton";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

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
  const [loading, setLoading] = useState(true);

  // 🔁 Skip screen if language already selected
  useEffect(() => {
    const checkLanguage = async () => {
      const savedLang = await AsyncStorage.getItem("LANGUAGE");
      if (savedLang) {
        router.replace("/(auth)");
        return;
      }
      setLoading(false);
    };

    checkLanguage();
  }, []);

  if (loading) return null;

  const handleProceed = async () => {
    if (!language) return;

    await AsyncStorage.setItem("LANGUAGE", language.value);
    router.replace("/(auth)");
  };

  return (
    <GradientScreen>
      <View style={styles.container}>
        {/* Top Content Group: Logo + Dropdown */}
        <View style={styles.topContent}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Image
              source={require("@/assets/png/AppLogo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          {/* Dropdown */}
          <View style={styles.dropdownContainer}>
            <CommonDropdown
              label="Select Language"
              value={language}
              options={LANGUAGES}
              onSelect={setLanguage}
            />
          </View>
        </View>

        {/* Bottom Fixed Button */}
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
