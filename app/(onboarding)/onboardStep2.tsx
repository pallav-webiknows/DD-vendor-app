import {  Text } from "react-native";
import { useLocalSearchParams, } from "expo-router";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import RestaurantForm from "@/components/OnbaordingForms/Restaurants";
import HomeChefForm from "@/components/OnbaordingForms/HomeChef";
import OnboardingFlow from "@/components/OnbaordingForms/OnboardingFlow";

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
