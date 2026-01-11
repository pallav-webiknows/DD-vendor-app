import { Redirect } from "expo-router";
import { useAuthStore } from "@/store/auth.store";
import { useOnboardingStore } from "@/store/onboarding.store";
import AppLoader from "@/components/common/AppLoader";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";

export default function Index() {
  const { hydrated, token, user, loading: authLoading } = useAuthStore();
  const { selectedWorkingMode, getSelectedWorkingMode, workingModeLoading } =
    useOnboardingStore();

  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);

  /* ---------------- LANGUAGE BOOTSTRAP ---------------- */
  useEffect(() => {
    (async () => {
      const lang = await SecureStore.getItemAsync("LANGUAGE");
      setHasLanguage(!!lang);
      setLanguageChecked(true);
    })();
  }, []);

  /* ---------------- PREFETCH STEP-1 (NON BLOCKING) ---------------- */
  useEffect(() => {
    if (token && user?.onboarding_completed === 0) {
      getSelectedWorkingMode();
    }
  }, [token, user?.id]);
  /* ---------------- WAIT FOR CORE BOOTSTRAP ---------------- */
  if (!languageChecked || !hydrated || authLoading) {
    // ✅ Added authLoading
    return (
      <AppLoader
        label={
          authLoading ? "Fetching your profile..." : "Preparing your app..."
        }
      />
    );
  }
  /* ---------------- LANGUAGE ---------------- */
  if (!hasLanguage) {
    return <Redirect href="/select-language-screen" />;
  }

  /* ---------------- AUTH ---------------- */
  if (!token) {
    return <Redirect href="/(auth)" />;
  }

  if (!user) {
    return <AppLoader label="Fetching your profile..." />;
  }

  /* ---------------- TERMS ---------------- */
  if (user.terms_accepted === 0) {
    return <Redirect href="/(auth)/termCondition" />;
  }

  /* ---------------- ONBOARDING DONE ---------------- */
  if (user.onboarding_completed === 1) {
    if (user.isVerified === 0 || user.isAdminVerified === 0) {
      return <Redirect href="/(verifications)/verify-vendor" />;
    }
    return <Redirect href="/(branch)" />;
  }
  if (user?.onboarding_completed === 0 && workingModeLoading) {
    return <AppLoader label="Preparing onboarding..." />;
  }
  /* ---------------- ONBOARDING IN PROGRESS ---------------- */
  if (!selectedWorkingMode || selectedWorkingMode.length === 0) {
    return <Redirect href="/(onboarding)/onboardStep1" />;
  }

  return <Redirect href="/(onboarding)/onboardStep2" />;
}
