import { View, ScrollView } from "react-native";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import Toast from "react-native-toast-message";

import { ONBOARDING_FLOW } from "@/config/onboarding.flow";
import TopProgressStepper from "../ui/TopProgressStepper";
import StepAccordion from "../ui/OnBoardStepFormAccordion";
import { useOnboardingStore } from "@/store/onboarding.store";

type OnboardingFlowProps = {
  vendorId: keyof typeof ONBOARDING_FLOW;
};

export default function OnboardingFlow({ vendorId }: OnboardingFlowProps) {
  const router = useRouter();
  const flow = ONBOARDING_FLOW[vendorId];

  const { steps, onboardingCompleted, fetchOnboardStatus } =
    useOnboardingStore();

  const [expandedSteps, setExpandedSteps] = useState<number[]>([]);

  useEffect(() => {
    fetchOnboardStatus();
  }, []);

  useEffect(() => {
    if (onboardingCompleted) {
      router.replace("/verify-vendor" as any);
    }
  }, [onboardingCompleted]);

  if (!flow) return null;

  const totalSteps = flow.steps.length;

  /* ---------------- BACKEND COMPLETED ---------------- */

  const completedStepNames = steps
    .filter((s) => s.is_completed === 1)
    .map((s) => s.step_name);

  const completedIndexes = flow.steps
    .map((step, index) => (completedStepNames.includes(step.id) ? index : null))
    .filter((i): i is number => i !== null);

  /* ---------------- AUTO OPEN FIRST INCOMPLETE ---------------- */

  useEffect(() => {
    const firstIncomplete = flow.steps.findIndex(
      (step) => !completedStepNames.includes(step.id)
    );

    if (firstIncomplete !== -1) {
      setExpandedSteps([firstIncomplete]);
    }
  }, [steps]);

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
          const isExpanded = expandedSteps.includes(index);
          const isCompleted = completedIndexes.includes(index);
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
              onPress={() => toggleStep(index)}
            >
              {isExpanded && <Form onSuccess={() => handleSuccess(index)} />}
            </StepAccordion>
          );
        })}
      </ScrollView>
    </View>
  );

  function toggleStep(index: number) {
    setExpandedSteps((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  }
}
