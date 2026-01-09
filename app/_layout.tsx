import {
  Slot,
  SplashScreen,
  Redirect,
  usePathname,
} from "expo-router";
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
  const pathname = usePathname();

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

  const [langChecked, setLangChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);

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

      await SplashScreen.hideAsync();

      if (!firstLaunch) {
        setPhase("gradient"); // gradient → video → app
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

  /* ---------------- Language check ---------------- */
  useEffect(() => {
    if (phase !== "app") return;

    (async () => {
      const lang = await SecureStore.getItemAsync("LANGUAGE");
      setHasLanguage(!!lang);
      setLangChecked(true);
    })();
  }, [phase]);

  /* ---------------- Renders ---------------- */
  if (phase === "loading") return null;

  if (phase === "gradient") {
    return <GradientSplashScreen onFinish={onGradientFinish} />;
  }

  if (phase === "video") {
    return <VideoSplashScreen onFinish={onVideoFinish} />;
  }

  if (!isConnected) {
    return <OfflineScreen />;
  }

  if (!langChecked) return null;

  // 🔑 Language screen once only
  if (!hasLanguage && !pathname.startsWith("/(selectLanguage)")) {
    return <Redirect href="/(selectLanguage)/select-language-screen" />;
  }

  return (
    <>
      <Slot />
      <Toast config={toastConfig} />
    </>
  );
}
