import { Slot, useRouter } from "expo-router";
import { useEffect, useRef } from "react";

import { useAuthStore } from "@/store/auth.store";
import { useComplianceStore } from "@/store/compliance.store";
import { useOnboardingStore } from "@/store/onboarding.store";

export default function ProtectedLayout() {
  const router = useRouter();
  const redirected = useRef(false);

  const { token, user, hydrated } = useAuthStore();
  const { termsAccepted, fetchTermStatus } = useComplianceStore();
  const { selectedWorkingMode, getSelectedWorkingMode } = useOnboardingStore();

  /* ---------- Fetch terms ---------- */
  useEffect(() => {
    if (!hydrated || !token || !user?.id) return;
    if (termsAccepted !== null) return;

    fetchTermStatus();
  }, [hydrated, token, user?.id, termsAccepted]);

  /* ---------- Fetch onboarding ---------- */
  useEffect(() => {
    if (!hydrated || !token || !user?.id) return;
    if (selectedWorkingMode === null) {
      getSelectedWorkingMode();
    }
  }, [hydrated, token, user?.id, selectedWorkingMode]);

  /* ---------- Gatekeeper ---------- */
  useEffect(() => {
    if (!hydrated || redirected.current) return;

    // 1️⃣ Auth
    if (!token) {
      redirected.current = true;
      router.replace("/(auth)");
      return;
    }

    if (!user) return;

    // 2️⃣ Terms
    if (termsAccepted === null) return;
    if (termsAccepted !== 1) {
      redirected.current = true;
      router.replace("/(auth)/termCondition");
      return;
    }

    // 3️⃣ Verification
    if (user.isVerified !== 1) {
      redirected.current = true;
      router.replace("/(verifications)/verify-vendor");
      return;
    }

    // 4️⃣ Admin approval
    if (user.isAdminVerified !== 1) {
      redirected.current = true;
      router.replace("/(verifications)/verify-vendor");
      return;
    }

    // 5️⃣ Onboarding
    if (selectedWorkingMode === null) return;

    if (selectedWorkingMode.length === 0) {
      redirected.current = true;
      router.replace("/(onboarding)/onboardStep1");
      return;
    }

    if (!user.onboarding_completed) {
      redirected.current = true;
      router.replace("/(onboarding)/onboardStep2");
      return;
    }

    // 6️⃣ Branch (ONLY AFTER onboarding fully done)
    redirected.current = true;
    router.replace("/(branch)");
  }, [hydrated, token, user, termsAccepted, selectedWorkingMode]);

  if (!hydrated || !token || !user) return null;

  return <Slot />;
}
