import { View, Text } from "react-native";
import React from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import { useLocalSearchParams } from "expo-router";

import RestaurantForm from "@/components/OnbaordingForms/Restaurants";
import HomeChefForm from "@/components/OnbaordingForms/HomeChef";

const OnboardStep2 = () => {
  const { vendorId } = useLocalSearchParams<{ vendorId?: string }>();

  const renderForm = () => {
    switch (Number(vendorId)) {
      case 1:
      case 2:
      case 3:
        return <RestaurantForm />;
      case 4:
        return <HomeChefForm />;
      default:
        return (
          <View>
            <Text>Invalid vendor type</Text>
          </View>
        );
    }
  };

  return (
    <GradientScreen>
      {renderForm()}
    </GradientScreen>
  );
};

export default OnboardStep2;
