import { Redirect, router } from "expo-router";
import { useAuthStore } from "@/store/auth.store";
import { useOnboardingStore } from "@/store/onboarding.store";
import AppLoader from "@/components/common/AppLoader";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { connectVendorSocket } from "@/service/socket";
import { getBranch } from "@/utils/storage";
export default function Index() {
  const { token, user, profileLoading, authLoading, isAuthReady } =
    useAuthStore();
  const {
    selectedWorkingMode,
    getSelectedWorkingMode,
    workingModeLoading,
    selectedWorkingModeLoading,
  } = useOnboardingStore();
  /* ---------------- LANGUAGE ---------------- */
  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);
  useEffect(() => {
    (async () => {
      const lang = await SecureStore.getItemAsync("LANGUAGE");
      setHasLanguage(Boolean(lang));
      setLanguageChecked(true);
    })();
  }, []);

  /* ---------------- PREFETCH ONBOARDING DATA ---------------- */
  useEffect(() => {
    if (
      token &&
      user?.onboarding_completed === 0 &&
      selectedWorkingMode.length === 0
    ) {
      getSelectedWorkingMode();
    }
  }, [token, user?.onboarding_completed, selectedWorkingMode.length]);

  useEffect(() => {
    connectVendorSocket("4");
  }, []);
  useEffect(() => {
    const checkSaved = async () => {
      const saved = await getBranch();

      if (saved) {
        router.replace("/(tabs)/home");
      }
    };

    checkSaved();
  }, []);
  /* ---------------- HARD GATE ---------------- */
  if (!languageChecked) {
    return <AppLoader label="Loading preferences..." />;
  }

  if (!isAuthReady()) {
    return (
      <AppLoader
        label={
          profileLoading ? "Getting your profile..." : "Preparing your app..."
        }
      />
    );
  }

  /* ---------------- LANGUAGE FLOW ---------------- */
  if (!hasLanguage) {
    return <Redirect href="/select-language-screen" />;
  }

  /* ---------------- AUTH FLOW ---------------- */
  if (!token) {
    return <Redirect href="/(auth)" />;
  }

  /* ---------------- TERMS ---------------- */
  if (!user || user.terms_accepted === 0) {
    return <Redirect href="/(auth)/termCondition" />;
  }

  /* ---------------- ONBOARDING DONE ---------------- */
  if (user.onboarding_completed === 1) {
    if (user.isAdminVerified === 0) {
      return <Redirect href="/(verifications)/verify-vendor" />;
    }
    return <Redirect href="/(branch)" />;
  }

  /* ---------------- ONBOARDING IN PROGRESS ---------------- */
  if (
    token &&
    user?.onboarding_completed === 0 &&
    (workingModeLoading || selectedWorkingModeLoading)
  ) {
    return <AppLoader label="Preparing onboarding..." />;
  }

  if (!selectedWorkingMode || selectedWorkingMode.length === 0) {
    return <Redirect href="/(onboarding)/onboardStep1" />;
  }

  return <Redirect href="/(onboarding)/onboardStep2" />;
}
