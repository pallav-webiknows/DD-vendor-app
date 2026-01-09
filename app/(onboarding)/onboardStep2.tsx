import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import OnboardingFlow from "@/components/OnboardingForms/OnboardingFlow";
import { useOnboardingStore } from "@/store/onboarding.store";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { Colors } from "@/theme";

const OnboardStep2 = () => {
  const { selectedWorkingMode, loading, getSelectedWorkingMode } =
    useOnboardingStore();

  // Fetch once
  useEffect(() => {
    getSelectedWorkingMode();
  }, []);
  console.log(selectedWorkingMode);
  // ⏳ Loading or not ready
  if (loading || !selectedWorkingMode) {
    return (
      <GradientScreen>
        <CommonHeader />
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

  return (
    <GradientScreen>
      <CommonHeader />
      <OnboardingFlow vendorId={Number(selectedWorkingMode.data.mode_id)} />
    </GradientScreen>
  );
};

export default OnboardStep2;
