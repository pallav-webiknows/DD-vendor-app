import { Slot, SplashScreen } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useEffect, useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';

import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';

import { toastConfig } from '@/components/toast/toastConfig';
import GradientSplashScreen from '@/components/layout/gradientSplashScreen';
import VideoSplashScreen from '@/components/layout/VideoSplashScreen';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  const [showGradientSplash, setShowGradientSplash] = useState(true);
  const [showVideoSplash, setShowVideoSplash] = useState(false);
  const [checkedFirstLaunch, setCheckedFirstLaunch] = useState(false);

  // Hide native splash after fonts load
  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  // Check first launch ONLY ONCE
  useEffect(() => {
    (async () => {
      const firstLaunch = await SecureStore.getItemAsync('FIRST_LAUNCH');

      if (!firstLaunch) {
        setShowVideoSplash(true);
        await SecureStore.setItemAsync('FIRST_LAUNCH', 'DONE');
      }

      setCheckedFirstLaunch(true);
    })();
  }, []);

  const hideGradientSplash = useCallback(() => {
    setShowGradientSplash(false);
  }, []);

  const hideVideoSplash = useCallback(() => {
    setShowVideoSplash(false);
  }, []);

  // Wait for fonts + storage check
  if (!loaded && !error) return null;
  if (!checkedFirstLaunch) return null;

  // 1️⃣ Gradient splash
  if (showGradientSplash) {
    return <GradientSplashScreen onFinish={hideGradientSplash} />;
  }

  // 2️⃣ Video splash (ONLY FIRST INSTALL)
  if (showVideoSplash) {
    return <VideoSplashScreen onFinish={hideVideoSplash} />;
  }

  // 3️⃣ Main app
  return (
    <>
      <Slot />
      <Toast config={toastConfig} />
    </>
  );
}
