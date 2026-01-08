import { Slot, SplashScreen } from "expo-router";
import Toast from "react-native-toast-message";
import { useEffect, useState, useCallback } from "react";
import NetInfo from "@react-native-community/netinfo";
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
import OfflineScreen from "@/components/layout/OfflineScreen";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  const [isConnected, setIsConnected] = useState(true);
  const [phase, setPhase] = useState<
    "loading" | "gradient" | "video" | "app"
  >("loading");

  /* ---------------- Network ---------------- */
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(Boolean(state.isConnected));
    });

    return unsubscribe;
  }, []);

  /* ---------------- App bootstrap ---------------- */
  useEffect(() => {
    (async () => {
      if (!fontsLoaded) return;

      const firstLaunch = await SecureStore.getItemAsync("FIRST_LAUNCH");

      await SplashScreen.hideAsync(); // ✅ hide ONLY when ready

      if (!firstLaunch) {
        setPhase("gradient"); // gradient → video
        await SecureStore.setItemAsync("FIRST_LAUNCH", "DONE");
      } else {
        setPhase("gradient"); // gradient → app
      }
    })();
  }, [fontsLoaded]);

  /* ---------------- Phase transitions ---------------- */
  const onGradientFinish = useCallback(() => {
    setPhase((prev) => (prev === "gradient" ? "video" : "app"));
  }, []);

  const onVideoFinish = useCallback(() => {
    setPhase("app");
  }, []);

  /* ---------------- Renders ---------------- */
  if (phase === "loading") {
    return null; // native splash is visible
  }

  if (phase === "gradient") {
    return <GradientSplashScreen onFinish={onGradientFinish} />;
  }

  // if (phase === "video") {
  //   return <VideoSplashScreen onFinish={onVideoFinish} />;
  // }

  if (!isConnected) {
    return <OfflineScreen />;
  }

  return (
    <>
      <Slot />
      <Toast config={toastConfig} />
    </>
  );
}
