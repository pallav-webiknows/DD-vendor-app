import { Slot, SplashScreen } from "expo-router";
import Toast from "react-native-toast-message";
import { useEffect, useState, useCallback } from "react";
import * as SecureStore from "expo-secure-store";

import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";

import { toastConfig } from "@/components/toast/toastConfig";
import GradientSplashScreen from "@/components/layout/gradientSplashScreen";
import VideoSplashScreen from "@/components/layout/VideoSplashScreen";

// ⛔ Prevent auto hide
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  const [showGradientSplash, setShowGradientSplash] = useState(true);
  const [showVideoSplash, setShowVideoSplash] = useState(false);
  const [appReady, setAppReady] = useState(false);

  // 🔥 Hide native splash ASAP
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  // 🔍 First launch check
  useEffect(() => {
    (async () => {
      const firstLaunch = await SecureStore.getItemAsync("FIRST_LAUNCH");

      if (!firstLaunch) {
        setShowVideoSplash(true);
        await SecureStore.setItemAsync("FIRST_LAUNCH", "DONE");
      }

      setAppReady(true);
    })();
  }, []);

  const hideGradientSplash = useCallback(() => {
    setShowGradientSplash(false);
  }, []);

  const hideVideoSplash = useCallback(() => {
    setShowVideoSplash(false);
  }, []);

  // ⛔ Never return null → always control UI
  if (!fontsLoaded || !appReady) {
    return <GradientSplashScreen onFinish={() => {}} />;
  }

  if (showGradientSplash) {
    return <GradientSplashScreen onFinish={hideGradientSplash} />;
  }

  if (showVideoSplash) {
    return <VideoSplashScreen onFinish={hideVideoSplash} />;
  }

  return (
    <>
      <Slot />
      <Toast config={toastConfig} />
    </>
  );
}
