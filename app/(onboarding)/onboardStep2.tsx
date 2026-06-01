import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import OnboardingFlow from "@/components/OnboardingForms/OnboardingFlow";
import { useOnboardingStore } from "@/store/onboarding.store";
import { useEffect, useMemo, useCallback } from "react";
import { ActivityIndicator, View, Alert } from "react-native";
import { Colors } from "@/theme";
import { router } from "expo-router";

export default function OnboardStep2() {
  const {
    selectedWorkingMode,
    getSelectedWorkingMode,
    selectedWorkingModeLoading,
    deleteVendorWorkingMode,
  } = useOnboardingStore();

  /* ---------------- ENSURE WORKING MODE ---------------- */

  useEffect(() => {
    if (selectedWorkingMode.length === 0) {
      getSelectedWorkingMode();
    }
  }, []);

  /* ---------------- DERIVED STATE ---------------- */

  const modeId = useMemo<number | null>(() => {
    return selectedWorkingMode.length > 0
      ? Number(selectedWorkingMode[0].mode_id)
      : null;
  }, [selectedWorkingMode]);

  /* ---------------- BACK HANDLER ---------------- */

  const handleChangeWorkingMode = useCallback(() => {
    if (!modeId) return;

    Alert.alert(
      "Change Working Mode",
      "This will reset your onboarding progress. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Continue",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteVendorWorkingMode(modeId);
              router.replace("/(onboarding)/onboardStep1");
            } catch (e) {
              console.error("Failed to delete working mode", e);
            }
          },
        },
      ],
    );
  }, [modeId]);

  /* ---------------- LOADING ---------------- */

  if (selectedWorkingModeLoading || !modeId) {
    return (
      <GradientScreen>
        <CommonHeader showBack={false} />
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </GradientScreen>
    );
  }

  /* ---------------- READY ---------------- */

  return (
    <GradientScreen>
      {/* <CommonHeader onBackPress={handleChangeWorkingMode} /> */}
      <OnboardingFlow key={modeId} vendorId={modeId} />
    </GradientScreen>
  );
}
