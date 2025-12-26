import {  Text } from "react-native";
import { useLocalSearchParams, } from "expo-router";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import RestaurantForm from "@/components/OnbaordingForms/Restaurants";
import HomeChefForm from "@/components/OnbaordingForms/HomeChef";
import OnboardingFlow from "@/components/OnbaordingForms/OnboardingFlow";

const OnboardStep2 = () => {
  const { vendorId } = useLocalSearchParams<{ vendorId?: string }>();


  const renderForm = () => {
    switch (Number(vendorId)) {
      case 1:
      case 2:
      case 3:
        return  <OnboardingFlow vendorId={Number(vendorId)} />;
      case 4:
        return <HomeChefForm />;
      default:
        return <Text>Invalid vendor type</Text>;
    }
  };

  return (
    <GradientScreen>
      <CommonHeader />
      {/* {renderForm()} */}
        <OnboardingFlow vendorId={Number(vendorId)} />
    </GradientScreen>
  );
};

export default OnboardStep2;
