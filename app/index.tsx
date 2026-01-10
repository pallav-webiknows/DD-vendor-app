import { Redirect } from "expo-router";
import { useAuthStore } from "@/store/auth.store";
import AppLoader from "@/components/common/AppLoader";
import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
export default function Index() {
  const { hydrated, token, user } = useAuthStore();
  const [language, setLanguage] = useState<string | null>(null);

  useEffect(() => {
    SecureStore.getItemAsync("LANGUAGE").then(setLanguage);
  }, []);
  // 1️⃣ Zustand not hydrated yet
  if (!hydrated || language === null) {
    return <AppLoader label="Preparing your app..." />;
  }
  if (!language) {
    return <Redirect href="/(selectLanguage)/select-language-screen" />;
  }
  if (token && !user) {
    return <AppLoader label="Fetching your profile..." />;
  }
  // 2️⃣ No token → auth flow
  if (!token) {
    return <Redirect href="/(auth)" />;
  }

  // 3️⃣ Token exists but user not fetched yet
  if (!user) {
    return <AppLoader label="Fetching your profile..." />;
  }

  // 4️⃣ Step-based routing (backend flags)

  if (user.terms_accepted === 0) {
    return <Redirect href="/(auth)/termCondition" />;
  }

  if (user.onboarding_completed === 0) {
    return <Redirect href="/(onboarding)/onboardStep1" />;
  }

  if (user.isVerified === 0) {
    return <Redirect href="/(verifications)/verify-vendor" />;
  }

  if (user.isAdminVerified === 0) {
    return <Redirect href="/(verifications)/verify-vendor" />;
  }

  // 5️⃣ Everything completed
  return <Redirect href="/(branch)" />;
}
