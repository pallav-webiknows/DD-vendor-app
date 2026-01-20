import { View, ScrollView, ActivityIndicator } from "react-native";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import Toast from "react-native-toast-message";

import { ONBOARDING_FLOW } from "@/config/onboarding.flow";
import TopProgressStepper from "../ui/TopProgressStepper";
import StepAccordion from "../ui/OnBoardStepFormAccordion";
import { useOnboardingStore } from "@/store/onboarding.store";
import { BACKEND_TO_UI_STEP_MAP } from "@/constants/onboardingStepMap";

type OnboardingFlowProps = {
  vendorId: keyof typeof ONBOARDING_FLOW;
};

export default function OnboardingFlow({ vendorId }: OnboardingFlowProps) {
  const router = useRouter();
  const flow = ONBOARDING_FLOW[vendorId];

  const { steps, onboardingCompleted, fetchOnboardStatus } =
    useOnboardingStore();

  /** ✅ SINGLE ACTIVE STEP (ONLY ONE OPEN AT A TIME) */
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  /* ---------------- FETCH STATUS ---------------- */

  useEffect(() => {
    if (vendorId) {
      fetchOnboardStatus();
    }
  }, [vendorId]);

  /* ---------------- REDIRECT WHEN DONE ---------------- */

  useEffect(() => {
    if (onboardingCompleted) {
      router.replace("/verify-vendor" as any);
    }
  }, [onboardingCompleted]);

  if (!vendorId || !ONBOARDING_FLOW[vendorId]) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  const totalSteps = flow.steps.length;

  /* ---------------- BACKEND COMPLETED ---------------- */

  const completedUiStepIds = steps
    .filter((s) => s.is_completed === 1)
    .map((s) => BACKEND_TO_UI_STEP_MAP[s.step_name])
    .filter(Boolean);

  const completedIndexes = flow.steps
    .map((step, index) => (completedUiStepIds.includes(step.id) ? index : null))
    .filter((i): i is number => i !== null);

  /* ---------------- AUTO OPEN FIRST INCOMPLETE ---------------- */

  const firstIncompleteIndex = flow.steps.findIndex(
    (step) => !completedUiStepIds.includes(step.id),
  );

  useEffect(() => {
    if (firstIncompleteIndex !== -1) {
      setActiveIndex(firstIncompleteIndex);
    }
  }, [firstIncompleteIndex]);

  /* ---------------- STEP SUCCESS ---------------- */

  const handleSuccess = async (index: number) => {
    const step = flow.steps[index];
    const pointsEarned = step.points ?? 0;

    if (pointsEarned > 0) {
      Toast.show({
        type: "success",
        text1: `You earned ${pointsEarned} points ⭐`,
      });
    }

    await fetchOnboardStatus();

    /** ✅ AUTO-OPEN NEXT STEP */
    setActiveIndex((prev) => {
      if (prev === null) return null;
      const next = prev + 1;
      return next < flow.steps.length ? next : null;
    });
  };

  /* ---------------- RENDER ---------------- */

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <TopProgressStepper
          total={totalSteps}
          completed={completedIndexes.length}
        />
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 40,
        }}
        showsVerticalScrollIndicator={false}
      >
        {flow.steps.map((step, index) => {
          const isExpanded = activeIndex === index;
          const isCompleted = completedUiStepIds.includes(step.id);
          const Form = step.Form;

          return (
            <StepAccordion
              key={step.id}
              stepIndex={index}
              title={step.title}
              shortDisc={step.shortDisc}
              points={step.points}
              isActive={isExpanded}
              isCompleted={isCompleted}
              onPress={() =>
                setActiveIndex((prev) => (prev === index ? null : index))
              }
            >
              {isExpanded && (
                <Form
                  onSuccess={() => handleSuccess(index)}
                  readOnly={isCompleted}
                />
              )}
            </StepAccordion>
          );
        })}
      </ScrollView>
    </View>
  );
}
