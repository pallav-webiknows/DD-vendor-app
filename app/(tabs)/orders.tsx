import React, { useEffect } from "react";

import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import { router } from "expo-router";
import { useOnboardingStore } from "@/store/onboarding.store";

import RestaurantOrderScreen from "../(restaurantOrders)/restaurant-order-screen";
import CateringOrderScreen from "../(cateringOrders)/catering-order-screen";
import TiffinOrdersScreen from "../(tiffinOrders)/tiffin-orders-screen";
import HomeChefOrdersScreen from "../(homeChefOrders)/home-chef-order-screen";
import { useOrderStore } from "@/store/orderStore";

const vendorOrderScreens = {
  1: RestaurantOrderScreen,
  2: TiffinOrdersScreen,
  3: CateringOrderScreen,
  4: HomeChefOrdersScreen,
};

export default function Orders() {
  const { activeModeId, getSelectedWorkingMode } = useOnboardingStore();

  useEffect(() => {
    getSelectedWorkingMode();
  }, []);

  useEffect(() => {
    if (!activeModeId) return;

    useOrderStore.getState().clearAll();
  }, [activeModeId]);

  const SelectedScreen = vendorOrderScreens[activeModeId];
  const menuItems = [
    {
      label: "Order History",
      icon: "receipt-outline",
      onPress: () =>
        router.push({
          pathname: "/(orders)/order-history",

          params: {
            vendorType: activeModeId,
          },
        }),
    },
    {
      label: "Help & Support",
      icon: "help-circle-outline",
      onPress: () => router.push("/(profile)/help-support"),
    },
  ];

  return (
    <GradientScreen>
      <CommonHeader title="Orders" menuItems={menuItems as any} />

      {SelectedScreen ? (
        <SelectedScreen key={activeModeId} />
      ) : (
        <FallbackScreen />
      )}
    </GradientScreen>
  );
}

const FallbackScreen = () => {
  return null; // or loading / empty state
};
