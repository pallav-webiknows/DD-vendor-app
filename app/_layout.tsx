import { Slot, SplashScreen } from "expo-router";
import Toast from "react-native-toast-message";
import { useEffect, useState, useCallback } from "react";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";

import { toastConfig } from "@/components/toast/toastConfig";
import GradientSplash from "@/components/layout/CustomSplashScreen";
import GradientSplashScreen from "@/components/layout/gradientSplashScreen";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  // NEW: State for gradient splash
  const [showGradientSplash, setShowGradientSplash] = useState(true);

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync(); // Hide native splash when fonts ready
    }
  }, [loaded, error]);

  // NEW: Hide gradient splash after 1.5 seconds
  const hideGradientSplash = useCallback(() => {
    setShowGradientSplash(false);
  }, []);

  // Keep native splash while fonts load
  if (!loaded && !error) {
    return null;
  }

  // NEW: Show gradient splash after fonts but before main app
  if (showGradientSplash) {
    return (<GradientSplashScreen onFinish={hideGradientSplash} />);
  }

  // Main app
  return (
    <>
      <Slot />
      <Toast config={toastConfig} />
    </>
  );
}

