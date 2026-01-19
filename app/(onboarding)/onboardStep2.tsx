import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import OnboardingFlow from "@/components/OnboardingForms/OnboardingFlow";
import { useOnboardingStore } from "@/store/onboarding.store";
import { useEffect, useMemo } from "react";
import { ActivityIndicator, View } from "react-native";
import { Colors } from "@/theme";
import { router } from "expo-router";

export default function OnboardStep2() {
  const {
    selectedWorkingMode,
    getSelectedWorkingMode,
    selectedWorkingModeLoading,
  } = useOnboardingStore();

  /* ---------------- ENSURE WORKING MODE ---------------- */

  useEffect(() => {
    if (!selectedWorkingMode) {
      getSelectedWorkingMode();
    }
  }, [selectedWorkingMode]);

  /* ---------------- DERIVED STATE ---------------- */

  const modeId = useMemo(() => {
    if (!selectedWorkingMode || selectedWorkingMode.length === 0) {
      return null;
    }
    return Number(selectedWorkingMode[0].mode_id);
  }, [selectedWorkingMode]);

  /* ---------------- LOADING ---------------- */

  if (selectedWorkingModeLoading) {
    return (
      <GradientScreen>
        <CommonHeader />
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
      <CommonHeader />
      <OnboardingFlow vendorId={modeId} />
    </GradientScreen>
  );
}
