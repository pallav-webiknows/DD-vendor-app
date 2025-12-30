import { View, ScrollView } from "react-native";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { ONBOARDING_FLOW } from "@/config/onboarding.flow";
import TopProgressStepper from "../ui/TopProgressStepper";
import StepAccordion from "../ui/OnBoardStepFormAccordion";
import { ToastUI } from "../toast/toastUi";
import Toast from "react-native-toast-message";

type OnboardingFlowProps = {
  vendorId: keyof typeof ONBOARDING_FLOW;
};

export default function OnboardingFlow({ vendorId }: OnboardingFlowProps) {
  const flow = ONBOARDING_FLOW[vendorId];
  const router = useRouter();

  const [activeStep, setActiveStep] = useState<number | null>(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  if (!flow) return null;

  const totalSteps = flow.steps.length;

  // ✅ SINGLE STEP FLOW
  if (totalSteps === 1) {
    const SingleForm = flow.steps[0].Form;
    return (
      <SingleForm
        onSuccess={() => router.push("/(verification)/index" as any)}
      />
    );
  }



 const handleSuccess = (index: number) => {
  // 🛑 prevent duplicate reward
  if (completedSteps.includes(index)) return;

  const step = flow.steps[index];
  const pointsEarned = step.points ?? 0;

  // ✅ mark step completed
  const updatedSteps = [...completedSteps, index];
  setCompletedSteps(updatedSteps);

  // 🎉 SHOW POINTS TOAST
  if (pointsEarned > 0) {
    Toast.show({
      type: "success",
      text1:`You have  earned ${pointsEarned} points ⭐`,
    });
  }

  // 👉 auto-open next step
  const nextStep = index + 1;
  setActiveStep(nextStep < totalSteps ? nextStep : null);

  // 🏁 ALL STEPS COMPLETED → VERIFY SCREEN
  if (updatedSteps.length === totalSteps) {
    router.replace("/verify-vendor" as any);
  }
};


  return (
    <View style={{ flex: 1 }}>
      {/* 🔒 FIXED HEADER */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <TopProgressStepper
          total={totalSteps}
          completed={completedSteps.length}
        />
      </View>

      {/* 📜 CONTENT */}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 40,
          flexGrow: activeStep !== null ? 1 : undefined,
        }}
        showsVerticalScrollIndicator={false}
      >
        {flow.steps.map((step, index) => {
          if (activeStep !== null && activeStep !== index) {
            return null;
          }

          const Form = step.Form;

          return (
            <StepAccordion
              key={step.id}
              stepIndex={index}
              title={step.title}
              shortDisc={step.shortDisc}
              points={step.points}
              isActive={activeStep === index}
              isCompleted={completedSteps.includes(index)}
              onPress={() =>
                setActiveStep((prev) =>
                  prev === index ? null : index
                )
              }
            >
              {activeStep === index && (
                <Form onSuccess={() => handleSuccess(index)} />
              )}
            </StepAccordion>
          );
        })}
      </ScrollView>
    </View>
  );
}
