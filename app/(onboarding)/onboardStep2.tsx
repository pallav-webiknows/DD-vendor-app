import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import OnboardingFlow from "@/components/OnboardingForms/OnboardingFlow";
import { useOnboardingStore } from "@/store/onboarding.store";
import { useEffect, useMemo, useCallback, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Colors } from "@/theme";
import { router } from "expo-router";
import ConfirmModal from "@/components/ui/ConfirmModel";
import { onboardApi } from "@/api";
import { useAuthStore } from "@/store/auth.store";
import Toast from "react-native-toast-message";

export default function OnboardStep2() {
  const {
    selectedWorkingMode,
    getSelectedWorkingMode,
    selectedWorkingModeLoading,
    deleteVendorWorkingMode,
    activeModeId,
  } = useOnboardingStore();

  const [showChangeModeModal, setShowChangeModeModal] = useState(false);

  const { user } = useAuthStore();
  const vendorId = user?.id;

  /* ---------------- DERIVED STATE ---------------- */

  const modeIds = useMemo<number[]>(() => {
    const raw = selectedWorkingMode?.[0]?.mode_id;

    if (Array.isArray(raw)) {
      return raw.map((id) => Number(id)).filter((id) => !Number.isNaN(id));
    }

    if (raw != null) {
      const n = Number(raw);
      return Number.isNaN(n) ? [] : [n];
    }

    return [];
  }, [selectedWorkingMode]);

  const modeId = useMemo<number | null>(() => {
    if (modeIds.length === 0) return null;

    if (modeIds.length === 1) return modeIds[0];

    if (activeModeId && modeIds.includes(activeModeId)) {
      return activeModeId;
    }

    return modeIds[0];
  }, [modeIds, activeModeId]);

  /* ---------------- ENSURE WORKING MODE ---------------- */

  useEffect(() => {
    if (selectedWorkingMode.length === 0) {
      getSelectedWorkingMode();
    }
  }, [selectedWorkingMode.length, getSelectedWorkingMode]);

  /* ---------------- BACK HANDLER ---------------- */

  const handleBackPress = useCallback(() => {
    setShowChangeModeModal(true);
  }, []);

  /* ---------------- CHANGE WORKING MODE ---------------- */

  const confirmChangeWorkingMode = useCallback(async () => {
    if (!modeId || !vendorId) return;

    try {
      await Promise.all([
        deleteVendorWorkingMode(modeId),
        onboardApi.delete_vendor_onboard_data(vendorId),
      ]);

      Toast.show({
        type: "success",
        text1: "Working mode changed",
        text2: "Your previous onboarding data has been removed.",
      });

      router.replace("/(onboarding)/onboardStep1");
    } catch (error: any) {
      console.error("Failed to change working mode:", error);

      Toast.show({
        type: "error",
        text1: "Unable to change working mode",
        text2: error?.response?.data?.message ?? "Please try again later.",
      });
    } finally {
      setShowChangeModeModal(false);
    }
  }, [modeId, vendorId, deleteVendorWorkingMode]);

  /* ---------------- REDIRECT EFFECT ---------------- */

  useEffect(() => {
    if (!selectedWorkingModeLoading && !modeId) {
      router.replace("/(onboarding)/onboardStep1");
    }
  }, [selectedWorkingModeLoading, modeId]);

  /* ---------------- LOADING ---------------- */

  if (selectedWorkingModeLoading) {
    return (
      <GradientScreen>
        <CommonHeader showBack={false} />

        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </GradientScreen>
    );
  }

  /* ---------------- VALIDATION ---------------- */

  if (!modeId) {
    return null;
  }

  /* ---------------- READY ---------------- */

  return (
    <GradientScreen>
      <CommonHeader onBackPress={handleBackPress} />

      <OnboardingFlow key={modeId} flowId={modeId} />

      <ConfirmModal
        visible={showChangeModeModal}
        title="Change Working Mode?"
        description="Changing your working mode will remove your current onboarding progress, including the details you've already entered. You'll need to complete the onboarding process again for the new working mode."
        image={require("@/assets/images/warning.png")}
        confirmText="Change Mode"
        cancelText="Keep It"
        onConfirm={confirmChangeWorkingMode}
        confirmColor={Colors.brandRed}
        onCancel={() => setShowChangeModeModal(false)}
      />
    </GradientScreen>
  );
}
