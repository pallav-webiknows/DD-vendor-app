import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";

import { useAuthStore } from "@/store/auth.store";
import AppLoader from "@/components/common/AppLoader";

export default function Index() {
  const { hydrated, token, user } = useAuthStore();
  const [language, setLanguage] = useState<string | null | undefined>(
    undefined
  );

  useEffect(() => {
    SecureStore.getItemAsync("LANGUAGE").then((lang) => {
      setLanguage(lang ?? null);
    });
  }, []);

  /* --------- LOADING STATES --------- */
  if (!hydrated || language === undefined) {
    return <AppLoader label="Preparing your app..." />;
  }

  /* --------- FIRST INSTALL → LANGUAGE --------- */
  if (language === null) {
    return <Redirect href="/(selectLanguage)/select-language-screen" />;
  }

  /* --------- AUTH LOADING --------- */
  if (token && !user) {
    return <AppLoader label="Fetching your profile..." />;
  }

  /* --------- NOT LOGGED IN --------- */
  if (!token) {
    return <Redirect href="/(auth)" />;
  }

  if (!user) {
    return <AppLoader label="Fetching your profile..." />;
  }

  /* --------- STEP-BASED ROUTING --------- */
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

  /* --------- APP READY --------- */
  return <Redirect href="/(branch)" />;
}
