import { Slot, SplashScreen } from "expo-router";
import { InteractionManager, View } from "react-native";
import { useEffect, useState, useCallback } from "react";
import NetInfo from "@react-native-community/netinfo";
import * as SecureStore from "expo-secure-store";
import Toast from "react-native-toast-message";
import { usePushNotifications } from "@/hooks/usePush";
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
import { preloadNotifications } from "@/service/orderEffects";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  usePushNotifications();

  const [isConnected, setIsConnected] = useState(true);
  const [phase, setPhase] = useState<"boot" | "gradient" | "video" | "app">(
    "boot",
  );
  const [shouldPlayVideo, setShouldPlayVideo] = useState(false);
  const hydrateAuth = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    preloadNotifications();
  }, []);
  usePushNotifications();
  useEffect(() => {
    hydrateAuth();
  }, []);
  useEffect(() => {
    if (phase === "gradient" || phase === "video" || phase === "app") {
      InteractionManager.runAfterInteractions(() => {
        SplashScreen.hideAsync();
      });
    }
  }, [phase]);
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

    (async () => {
      const firstLaunch = await SecureStore.getItemAsync("FIRST_LAUNCH");

      setShouldPlayVideo(!firstLaunch);

      if (!firstLaunch) {
        await SecureStore.setItemAsync("FIRST_LAUNCH", "DONE");
      }

      setPhase("gradient");
    })();
  }, [fontsLoaded]);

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

  if (phase === "boot") {
    // 👇 ALWAYS render something
    return <GradientSplashScreen />;
  }

  if (phase === "gradient") {
    return <GradientSplashScreen onFinish={onGradientFinish} />;
  }

  if (phase === "video") {
    return <VideoSplashScreen onFinish={onVideoFinish} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <OfflineScreen />
      <View style={{ flex: 1, backgroundColor: Colors.primary }}>
        <Slot />
        <Toast config={toastConfig} />
      </View>
    </GestureHandlerRootView>
  );
}
