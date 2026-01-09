import { Slot, SplashScreen } from "expo-router";
import Toast from "react-native-toast-message";
import { useEffect, useRef, useState, useCallback } from "react";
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

import { useAuthStore } from "@/store/auth.store";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  /* ------------------------------------------------------------------ */
  /* ------------------------- STORE HYDRATION ------------------------- */
  /* ------------------------------------------------------------------ */
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const didHydrate = useRef(false);
  const [storeReady, setStoreReady] = useState(false);

  useEffect(() => {
    if (didHydrate.current) return;
    didHydrate.current = true;

    (async () => {
      try {
        await hydrateAuth();
      } finally {
        setStoreReady(true);
      }
    })();
  }, []);

  /* ------------------------------------------------------------------ */
  /* ------------------------------ FONTS ------------------------------ */
  /* ------------------------------------------------------------------ */
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  /* ------------------------------------------------------------------ */
  /* --------------------------- NETWORK ------------------------------- */
  /* ------------------------------------------------------------------ */
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsConnected(Boolean(state.isConnected));
    });
    return unsub;
  }, []);

  /* ------------------------------------------------------------------ */
  /* ------------------------ FIRST LAUNCH LOGIC ------------------------ */
  /* ------------------------------------------------------------------ */
  const [showVideoSplash, setShowVideoSplash] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      const hasLanguage = await SecureStore.getItemAsync("LANGUAGE");
      const hasSeenVideo = await SecureStore.getItemAsync("VIDEO_SEEN");

      setShowVideoSplash(!hasLanguage || !hasSeenVideo);
    })();
  }, []);

  /* ------------------------------------------------------------------ */
  /* --------------------------- SPLASH FLOW ---------------------------- */
  /* ------------------------------------------------------------------ */
  const [phase, setPhase] = useState<"loading" | "gradient" | "video" | "app">(
    "loading"
  );

  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    if (!fontsLoaded) return;
    if (!storeReady) return;
    if (showVideoSplash === null) return;

    setPhase("gradient");
  }, [fontsLoaded, storeReady, showVideoSplash]);

  const onGradientFinish = useCallback(() => {
    if (showVideoSplash) {
      setPhase("video");
    } else {
      setPhase("app");
      setAppReady(true);
    }
  }, [showVideoSplash]);

  const onVideoFinish = useCallback(async () => {
    await SecureStore.setItemAsync("VIDEO_SEEN", "true");
    setPhase("app");
    setAppReady(true);
  }, []);

  /* ------------------------------------------------------------------ */
  /* ---------------------- HIDE NATIVE SPLASH -------------------------- */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    if (appReady) {
      SplashScreen.hideAsync();
    }
  }, [appReady]);

  /* ------------------------------------------------------------------ */
  /* ------------------------------ RENDER ------------------------------ */
  /* ------------------------------------------------------------------ */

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

  if (!appReady) return null;

  return (
    <>
      <Slot />
      <Toast config={toastConfig} />
    </>
  );
}
