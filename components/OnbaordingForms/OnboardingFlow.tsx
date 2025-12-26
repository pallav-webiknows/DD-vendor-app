import { View, ScrollView } from "react-native";
import { useState } from "react";
import { ONBOARDING_FLOW } from "@/config/onboarding.flow";
import TopProgressStepper from "../ui/TopProgressStepper";
import StepAccordion from "../ui/OnBoardStepFormAccordion";

type OnboardingFlowProps = {
  vendorId: keyof typeof ONBOARDING_FLOW;
};

export default function OnboardingFlow({ vendorId }: OnboardingFlowProps) {
  const flow = ONBOARDING_FLOW[vendorId];
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  if (!flow) return null;

  // ✅ SINGLE STEP FLOW
  if (flow.steps.length === 1) {
    const SingleForm = flow.steps[0].Form;
    return <SingleForm onSuccess={() => {}} />;
  }

  const handleSuccess = (index: number) => {
    setCompletedSteps((prev) => [...new Set([...prev, index])]);

    // 👉 auto-open next step or exit focused mode
    const nextStep = index + 1;
    setActiveStep(nextStep < flow.steps.length ? nextStep : null);
  };

  return (
    <View style={{ flex: 1 }}>
      {/* 🔒 FIXED HEADER */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <TopProgressStepper
          total={flow.steps.length}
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
          // 🔥 FOCUSED MODE: hide other steps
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
