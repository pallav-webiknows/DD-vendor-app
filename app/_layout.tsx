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
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const [isReady, setIsReady] = useState(false); // Single ready state
  const [showVideoSplash, setShowVideoSplash] = useState<boolean | null>(null);
  const didHydrate = useRef(false);

  // load fonts at top-level (hooks must be called at top level)
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  const [baseLoaded, setBaseLoaded] = useState(false);

  // Parallel loading: auth + first install check (fonts handled by fontsLoaded)
  useEffect(() => {
    if (didHydrate.current) return;
    didHydrate.current = true;

    (async () => {
      await Promise.all([
        hydrateAuth(),
        (async () => {
          const installed = await SecureStore.getItemAsync("APP_INSTALLED");
          setShowVideoSplash(installed ? false : true);
        })(),
      ]);
      setBaseLoaded(true);
    })();
  }, []);

  // when both base tasks and fonts are loaded, mark ready
  useEffect(() => {
    if (baseLoaded && fontsLoaded) {
      setIsReady(true);
    }
  }, [baseLoaded, fontsLoaded]);

  const [isConnected, setIsConnected] = useState(true);
  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsConnected(Boolean(state.isConnected));
    });
    return unsub;
  }, []);

  // Sequential splash phases after ready
  const [phase, setPhase] = useState<"gradient" | "video" | "app">("gradient");

  useEffect(() => {
    if (!isReady || showVideoSplash === null) return;
    // Gradient always first (2-3s), then video if first install
    const timer = setTimeout(() => {
      if (showVideoSplash) {
        setPhase("video");
      } else {
        setPhase("app");
      }
    }, 2500); // Adjust gradient duration
    return () => clearTimeout(timer);
  }, [isReady, showVideoSplash]);

  const onVideoFinish = useCallback(() => {
    // Mark as installed on video end
    SecureStore.setItemAsync("APP_INSTALLED", "true");
    setPhase("app");
  }, []);

  const onGradientFinish = useCallback(() => {
    // Advance from gradient to video or app depending on first install
    if (showVideoSplash) {
      setPhase("video");
    } else {
      setPhase("app");
    }
  }, [showVideoSplash]);

  useEffect(() => {
    if (phase === "app") {
      SplashScreen.hideAsync();
    }
  }, [phase]);

  if (!isConnected) return <OfflineScreen />;

  if (phase === "gradient") {
    return <GradientSplashScreen onFinish={onGradientFinish} />; // Auto-advance or pass onFinish
  }

  if (phase === "video") {
    return <VideoSplashScreen onFinish={onVideoFinish} />;
  }

  return (
    <>
      <Slot />
      <Toast config={toastConfig} />
    </>
  );
}
