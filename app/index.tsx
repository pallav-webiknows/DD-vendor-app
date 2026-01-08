import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as SecureStore from "expo-secure-store";

import { useAuthStore } from "@/store/auth.store";
import { useComplianceStore } from "@/store/compliance.store";
import GradientSplash from "@/components/layout/CustomSplashScreen";

export default function Index() {
 
  const { termsAccepted, fetchTermStatus, loading } = useComplianceStore();

  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);
const { token, hydrated, hydrate,user } = useAuthStore();

useEffect(() => {
  hydrate(); // 🔑 REQUIRED
}, []);
  // Hide native splash

console.log(token);
  // Check language once
  useEffect(() => {
    (async () => {
      const lang = await SecureStore.getItemAsync("LANGUAGE");
      setHasLanguage(!!lang);
      setLanguageChecked(true);
    })();
  }, []);

  // 🔑 Fetch terms status once token exists
 useEffect(() => {
  if (token && user) {
    fetchTermStatus();
  }
}, [token, user]);
console.log(token)
  // ⏳ Wait until app is ready
  if (!hydrated || !languageChecked) {
    return <GradientSplash />;
  }

  // 🌍 Language gate
  if (!hasLanguage) {
    return <Redirect href="/select-language-screen" />;
  }

  // 🔐 Auth gate
  if (!token) {
    return <Redirect href="/(auth)" />;
  }

  // ⏳ Compliance not resolved yet
  if (termsAccepted === null || loading) {
    return <GradientSplash />;
  }

  // 📜 Terms not accepted
  if (termsAccepted === false) {
    return <Redirect href="/(auth)/termCondition" />;
  }

  // 🚀 Terms accepted → onboarding flow decides next
  return <Redirect href="/(onboarding)/onboardStep1" />;
}
