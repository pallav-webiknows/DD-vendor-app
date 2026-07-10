import { Slot } from "expo-router";
import { InteractionManager, View } from "react-native";
import { useEffect, useState, useCallback } from "react";
import NetInfo from "@react-native-community/netinfo";
import * as SecureStore from "expo-secure-store";
import Toast from "react-native-toast-message";
import { initI18n } from "@/i18n";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import GradientSplashScreen from "@/components/layout/gradientSplashScreen";
import VideoSplashScreen from "@/components/layout/VideoSplashScreen";
import OfflineScreen from "@/components/layout/OfflineScreen";
import { toastConfig } from "@/components/toast/toastConfig";
import { useAuthStore } from "@/store/auth.store";
import { Colors } from "@/theme";
import { usePendingOrderSound } from "@/hooks/usePendingOrderSound";

import * as SplashScreen from "expo-splash-screen";
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  const [isConnected, setIsConnected] = useState(true);
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState<"boot" | "gradient" | "video" | "app">(
    "boot",
  );
  const [shouldPlayVideo, setShouldPlayVideo] = useState(false);
  const [splashHidden, setSplashHidden] = useState(false);
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  usePendingOrderSound();

  /* ---------------- NETWORK ---------------- */
  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsConnected(Boolean(state.isConnected));
    });
    return unsub;
  }, []);

  /* ---------------- BOOTSTRAP ---------------- */
  useEffect(() => {
    if (!fontsLoaded) return;

    const bootstrap = async () => {
      try {
        await Promise.all([initI18n(), hydrateAuth()]);

        const firstLaunch = await SecureStore.getItemAsync("FIRST_LAUNCH");

        setShouldPlayVideo(!firstLaunch);

        if (!firstLaunch) {
          await SecureStore.setItemAsync("FIRST_LAUNCH", "DONE");
        }

        setReady(true);
        setPhase("gradient");
      } catch (e) {
        console.log("Bootstrap Error", e);
        setReady(true);
        setPhase("gradient");
      }
    };

    bootstrap();
  }, [fontsLoaded]);

  const onGradientLayout = useCallback(async () => {
    if (splashHidden) return;
    try {
      await SplashScreen.hideAsync();
      setSplashHidden(true);
    } catch {}
  }, [splashHidden]);
  /* ---------------- SPLASH FLOW ---------------- */
  const onGradientFinish = useCallback(() => {
    if (shouldPlayVideo) {
      setPhase("video");
    } else {
      setPhase("app");
    }
  }, [shouldPlayVideo]);

  const onVideoFinish = useCallback(() => {
    setPhase("app");
  }, []);

  if (!ready || phase === "boot") {
    return (
      <View style={{ flex: 1 }} onLayout={onGradientLayout}>
        <GradientSplashScreen />
      </View>
    );
  }

  if (phase === "gradient") {
    return (
      <View style={{ flex: 1 }} onLayout={onGradientLayout}>
        <GradientSplashScreen onFinish={onGradientFinish} />
      </View>
    );
  }

  if (phase === "video") {
    return <GradientSplashScreen onFinish={onVideoFinish} />;
  }
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {!isConnected && <OfflineScreen />}
      <View style={{ flex: 1, backgroundColor: Colors.primary }}>
        <Slot />
        <Toast config={toastConfig} />
      </View>
    </GestureHandlerRootView>
  );
}
