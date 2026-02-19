import { Slot, SplashScreen } from "expo-router";
import { InteractionManager, View } from "react-native";
import { useEffect, useState, useCallback } from "react";
import NetInfo from "@react-native-community/netinfo";
import * as SecureStore from "expo-secure-store";
import Toast from "react-native-toast-message";
import FirebaseMessagingService from "@/service/pushNotificationService"; // adjust path
import { useRef } from "react";
// import { usePushNotifications } from "@/hooks/usePush";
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
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  const fcmForegroundRef = useRef<(() => void) | null>(null);
  const fcmOpenedRef = useRef<(() => void) | null>(null);
  const fcmTokenRef = useRef<(() => void) | null>(null);
  const [isConnected, setIsConnected] = useState(true);
  const [phase, setPhase] = useState<"boot" | "gradient" | "video" | "app">(
    "boot",
  );
  const [shouldPlayVideo, setShouldPlayVideo] = useState(false);
  const hydrateAuth = useAuthStore((s) => s.hydrate);

  usePendingOrderSound();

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

  useEffect(() => {
    async function initFCM() {
      const permission = await FirebaseMessagingService.requestPermission();

      if (!permission) {
        console.log("❌ Permission not granted");
        return;
      }

      await FirebaseMessagingService.getFCMToken();

      FirebaseMessagingService.listenForeground();
      FirebaseMessagingService.listenNotificationOpened();
      FirebaseMessagingService.listenTokenRefresh();
      FirebaseMessagingService.checkInitialNotification();
    }

    initFCM();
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

  //  usePushNotifications() ;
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
