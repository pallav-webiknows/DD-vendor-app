import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as SecureStore from "expo-secure-store";

import { useAuthStore } from "@/store/auth.store";
import GradientSplash from "@/components/layout/CustomSplashScreen";
const SKIP_AUTH = process.env.EXPO_PUBLIC_DEV_SKIP_AUTH === "true";

export default function Index() {


  const { token, status, hydrated } = useAuthStore();

  

  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);

  // 🔹 Hide native splash after Zustand hydration
  useEffect(() => {
    if (hydrated) {
      SplashScreen.hideAsync();
    }
  }, [hydrated]);


  // 🔹 Check language ONCE
  useEffect(() => {
    (async () => {
      const lang = await SecureStore.getItemAsync("LANGUAGE");
      setHasLanguage(!!lang);
      setLanguageChecked(true);
    })();
  }, []);

    if (SKIP_AUTH) {
    return <Redirect href="/(branch)" />;
  }

  // 🔥 Wait until everything is ready
  if (!hydrated || !languageChecked) {
    return <GradientSplash />;
  }

  // 🌍 Language not selected → FIRST priority
  if (!hasLanguage) {
    return <Redirect href="/select-language-screen" />;
  }

  // 🔐 Not logged in
  if (!token) {
    return <Redirect href="/(tabs)" />;
  }

  // 🧭 Logged in but onboarding not done
  if (status === "AUTHENTICATED" || status === "ONBOARDING") {
    return <Redirect href="/(onboarding)" />;
  }

  // 🕵️ Under verification
  if (status === "UNDER_VERIFICATION") {
    return <Redirect href="/(verification)" />;
  }

  // ✅ Approved
  if (status === "APPROVED") {
    return <Redirect href="/(tabs)" />;
  }

  return null;
}
