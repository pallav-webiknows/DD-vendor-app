
import { useLocalSearchParams, } from "expo-router";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";

import OnboardingFlow from "@/components/OnboardingForms/OnboardingFlow";

const OnboardStep2 = () => {
  const { vendorId } = useLocalSearchParams<{ vendorId?: string }>();



  return (
    <GradientScreen>
      <CommonHeader />
        <OnboardingFlow vendorId={Number(vendorId)} />
    </GradientScreen>
  );
};

export default OnboardStep2;
