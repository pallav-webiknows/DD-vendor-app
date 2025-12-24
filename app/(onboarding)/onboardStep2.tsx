import { View, Text } from "react-native";
import { useLocalSearchParams, router } from "expo-router";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import StepProgressHeader from "@/components/ui/StepProgressHeader";

import RestaurantForm from "@/components/OnbaordingForms/Restaurants";
import HomeChefForm from "@/components/OnbaordingForms/HomeChef";

const OnboardStep2 = () => {
  const { vendorId } = useLocalSearchParams<{ vendorId?: string }>();

  const CURRENT_STEP_ID = "business";

  // SAFE DEFAULT (no crash even if empty)
  const progress = {};

  const steps =
    Number(vendorId) === 4
      ? [
          { id: "business", title: "Business" },
          { id: "menu", title: "Menu" },
        ]
      : [
          { id: "business", title: "Business" },
          { id: "branch", title: "Branch" },
          { id: "menu", title: "Menu" },
          { id: "legal", title: "Legal" },
        ];

  const renderForm = () => {
    switch (Number(vendorId)) {
      case 1:
      case 2:
      case 3:
        return <RestaurantForm />;
      case 4:
        return <HomeChefForm />;
      default:
        return <Text>Invalid vendor type</Text>;
    }
  };

  return (
    <GradientScreen>
      <CommonHeader />
      <StepProgressHeader
        steps={steps}
        progress={progress}
        currentStepId={CURRENT_STEP_ID}
        onStepPress={(stepId) => {
          router.push(`/onboarding/step/${stepId}`);
        }}
      />

      {renderForm()}
    </GradientScreen>
  );
};

export default OnboardStep2;
