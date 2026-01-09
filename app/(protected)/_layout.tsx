import { Slot, useRouter } from "expo-router";
import { useEffect, useRef } from "react";

import { useAuthStore } from "@/store/auth.store";
import { useComplianceStore } from "@/store/compliance.store";
import { useOnboardingStore } from "@/store/onboarding.store";

export default function ProtectedLayout() {
  const router = useRouter();
  const redirected = useRef(false);

  const { token, user, hydrated } = useAuthStore();
  console.log(token);
  const { termsAccepted, fetchTermStatus } = useComplianceStore();
  const { selectedWorkingMode, getSelectedWorkingMode } = useOnboardingStore();
  console.log(selectedWorkingMode);
  useEffect(() => {
    if (!hydrated) return;
    if (!token) return;
    if (!user?.id) return;
    if (termsAccepted !== null) return;

    fetchTermStatus();
  }, [hydrated, token, user?.id, termsAccepted]);

  useEffect(() => {
    if (!hydrated) return;
    if (!token) return;
    if (!user?.id) return;
    if (selectedWorkingMode !== null) return;

    getSelectedWorkingMode();
  }, [hydrated, token, user?.id, selectedWorkingMode]);

  useEffect(() => {
    if (!hydrated) return;
    if (redirected.current) return;
    if (!token) {
      redirected.current = true;
      router.replace("/(auth)");
      return;
    }
    if (!user) return;
    if (termsAccepted === null) return;

    if (termsAccepted !== 1) {
      redirected.current = true;
      router.replace("/(auth)/termCondition");
      return;
    }

    if (selectedWorkingMode === null) return;

    // onboarding not done
    if (selectedWorkingMode.length === 0) {
      redirected.current = true;
      router.replace("/(onboarding)/onboardStep1");
      return;
    }
    if (selectedWorkingMode.length > 0) {
      redirected.current = true;
      router.replace("/(onboarding)/onboardStep2");
      return;
    }
  }, [hydrated, token, user, termsAccepted, selectedWorkingMode]);

  if (!hydrated) return null;
  if (!token) return null;
  if (!user) return null;

  return <Slot />;
}
