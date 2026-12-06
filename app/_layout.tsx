import { Slot } from "expo-router";
import {
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
} from "react-native";
import { useEffect, useState, useCallback } from "react";
import NetInfo from "@react-native-community/netinfo";
import * as SecureStore from "expo-secure-store";
import Toast from "react-native-toast-message";
import * as SplashScreen from "expo-splash-screen";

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
import { useAppUpdate } from "@/hooks/useAppUpdate";
import AppUpdateModal from "@/components/common/AppUpdateModle";

const maxFontSizeMultiplier = 1.15;

const TextWithDefaults = Text as typeof Text & {
  defaultProps?: TextProps;
};
TextWithDefaults.defaultProps = {
  ...TextWithDefaults.defaultProps,
  maxFontSizeMultiplier,
};

const TextInputWithDefaults = TextInput as typeof TextInput & {
  defaultProps?: TextInputProps;
};
TextInputWithDefaults.defaultProps = {
  ...TextInputWithDefaults.defaultProps,
  maxFontSizeMultiplier,
};

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  const hydrateAuth = useAuthStore((s) => s.hydrate);

  usePendingOrderSound();

  const [isConnected, setIsConnected] = useState(true);

  const [phase, setPhase] = useState<"gradient" | "video" | "app">("gradient");

  const [bootFinished, setBootFinished] = useState(false);
  const [shouldPlayVideo, setShouldPlayVideo] = useState(false);
  const [nativeHidden, setNativeHidden] = useState(false);
  const { updateInfo, closeUpdate } = useAppUpdate();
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

    let cancelled = false;

    const bootstrap = async () => {
      try {
        await Promise.all([initI18n(), hydrateAuth()]);

        const firstLaunch = await SecureStore.getItemAsync("FIRST_LAUNCH");

        if (cancelled) return;

        setShouldPlayVideo(!firstLaunch);

        if (!firstLaunch) {
          await SecureStore.setItemAsync("FIRST_LAUNCH", "DONE");
        }
      } catch (e) {
        console.log("Bootstrap Error", e);
      } finally {
        if (!cancelled) {
          setBootFinished(true);
        }
      }
    };

    bootstrap();

    return () => {
      cancelled = true;
    };
  }, [fontsLoaded, hydrateAuth]);

  /* ---------------- HIDE NATIVE SPLASH ---------------- */

  const onGradientLayout = useCallback(() => {
    if (nativeHidden) return;

    requestAnimationFrame(async () => {
      try {
        await SplashScreen.hideAsync();
        setNativeHidden(true);
      } catch {}
    });
  }, [nativeHidden]);

  /* ---------------- SPLASH FLOW ---------------- */

  const onGradientFinish = useCallback(() => {
    if (!bootFinished) return;

    if (shouldPlayVideo) {
      setPhase("video");
    } else {
      setPhase("app");
    }
  }, [bootFinished, shouldPlayVideo]);

  const onVideoFinish = useCallback(() => {
    setPhase("app");
  }, []);

  if (phase === "gradient") {
    return (
      <View style={{ flex: 1 }} onLayout={onGradientLayout}>
        <GradientSplashScreen onFinish={onGradientFinish} />
      </View>
    );
  }

  if (phase === "video") {
    return <VideoSplashScreen onFinish={onVideoFinish} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {!isConnected && <OfflineScreen />}

      <View
        style={{
          flex: 1,
          backgroundColor: Colors.primary,
        }}
      >
        <Slot />
        <Toast config={toastConfig} />
        {updateInfo && (
          <AppUpdateModal
            visible={true}
            forceUpdate={updateInfo.forceUpdate}
            appUrl={updateInfo.appUrl}
            onClose={closeUpdate}
          />
        )}
      </View>
    </GestureHandlerRootView>
  );
}
