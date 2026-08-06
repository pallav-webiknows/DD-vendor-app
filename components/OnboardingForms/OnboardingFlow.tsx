import { View, ScrollView, ActivityIndicator, Text } from "react-native";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "expo-router";
import Toast from "react-native-toast-message";

import { ONBOARDING_FLOW } from "@/config/onboarding.flow";
import TopProgressStepper from "../ui/TopProgressStepper";
import StepAccordion from "../ui/OnBoardStepFormAccordion";
import { useOnboardingStore } from "@/store/onboarding.store";
import { BACKEND_TO_UI_STEP_MAP } from "@/constants/onboardingStepMap";
import { Colors, Typography } from "@/theme";

type OnboardingFlowProps = {
  flowId: number;
};

export default function OnboardingFlow({ flowId }: OnboardingFlowProps) {
  const router = useRouter();

  const {
    steps,
    onboardingCompleted,
    fetchOnboardStatus,
    getVendorBusinessInfo,
  } = useOnboardingStore();

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [prevCompletedIds, setPrevCompletedIds] = useState<string[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [businessType, setBusinessType] = useState<string | undefined>(
    undefined,
  );

  const flow = useMemo(() => {
    return ONBOARDING_FLOW[flowId as keyof typeof ONBOARDING_FLOW] ?? null;
  }, [flowId]);

  const totalSteps = flow?.steps.length ?? 0;

  useEffect(() => {
    let isMounted = true;

    const loadStatus = async () => {
      try {
        setInitialLoading(true);
        await fetchOnboardStatus();
        await getBusinessData();
      } catch (error) {
        console.error("Failed to fetch onboarding status:", error);
      } finally {
        if (isMounted) {
          setInitialLoading(false);
        }
      }
    };

    void loadStatus();

    return () => {
      isMounted = false;
    };
  }, [fetchOnboardStatus]);

  const completedUiStepIds = useMemo(() => {
    if (!flow) return [];

    return steps
      .filter((s) => s.is_completed === 1)
      .map((s) => BACKEND_TO_UI_STEP_MAP[s.step_name])
      .filter(Boolean);
  }, [steps, flow]);

  useEffect(() => {
    if (!flow) return;

    const newlyCompleted = completedUiStepIds.filter(
      (id) => !prevCompletedIds.includes(id),
    );

    if (newlyCompleted.length === 0) return;

    setPrevCompletedIds(completedUiStepIds);
  }, [completedUiStepIds, flow, prevCompletedIds]);

  useEffect(() => {
    if (!onboardingCompleted) return;

    const t = setTimeout(() => {
      router.replace("/(verifications)/verify-vendor");
    }, 0);

    return () => clearTimeout(t);
  }, [onboardingCompleted, router]);

  const completedIndexes = useMemo(() => {
    if (!flow) return [];

    return flow.steps
      .map((step, index) =>
        completedUiStepIds.includes(step.id) ? index : null,
      )
      .filter((i): i is number => i !== null);
  }, [flow, completedUiStepIds]);

  const firstIncompleteIndex = useMemo(() => {
    if (!flow) return null;

    const idx = flow.steps.findIndex(
      (step) => !completedUiStepIds.includes(step.id),
    );

    return idx === -1 ? null : idx;
  }, [flow, completedUiStepIds]);

  useEffect(() => {
    setActiveIndex(firstIncompleteIndex);
  }, [firstIncompleteIndex]);

  const getBusinessData = async () => {
    try {
      const res = await getVendorBusinessInfo();
      console.log(res?.data?.businessInfo, "dse8uk");
      setBusinessType(res?.data?.businessInfo?.business_category);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSuccess = async (index: number) => {
    try {
      await Promise.all([fetchOnboardStatus(), getBusinessData()]);
      setActiveIndex((prev) => {
        const next = index + 1;
        return flow && next < flow.steps.length ? next : null;
      });
    } catch (error) {
      console.error("Failed to refresh onboarding status:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
        text2: "Unable to refresh onboarding progress.",
      });
    }
  };

  if (!flow) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Invalid onboarding flow</Text>
      </View>
    );
  }

  if (initialLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text
          style={{
            marginTop: 12,
            fontSize: Typography.small,
            color: Colors.darkGreen,
          }}
        >
          Loading onboarding...
        </Text>
      </View>
    );
  }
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
          const isMenuStep = step.id === "menus";
          const shouldBlockMenu = flowId === 1 && isMenuStep && !businessType;

          return (
            <StepAccordion
              key={step.id}
              stepIndex={index}
              title={step.title}
              shortDisc={step.shortDisc}
              points={step.points}
              isActive={isExpanded}
              isCompleted={isCompleted}
              onPress={() => {
                if (isCompleted) {
                  Toast.show({
                    type: "success",
                    text1: "Step already completed",
                    text2: "You cannot edit this step again",
                  });
                  return;
                }

                if (shouldBlockMenu) {
                  Toast.show({
                    type: "info",
                    text1: "Complete Business Information first",
                  });
                  return;
                }

                setActiveIndex((prev) => (prev === index ? null : index));
              }}
            >
              <View
                style={{
                  display: isExpanded && !isCompleted ? "flex" : "none",
                }}
              >
                {step.id === "menus" && flowId === 1 ? (
                  <Form
                    onSuccess={() => handleSuccess(index)}
                    businessType={businessType}
                  />
                ) : (
                  <Form onSuccess={() => handleSuccess(index)} />
                )}
                {/* <Form onSuccess={() => handleSuccess(index)} /> */}
              </View>

              <View
                style={{ display: isExpanded && isCompleted ? "flex" : "none" }}
              >
                <Text
                  style={{
                    color: Colors.gray600,
                    paddingVertical: 12,
                    textAlign: "center",
                  }}
                >
                  This step is already completed
                </Text>
              </View>
            </StepAccordion>
          );
        })}
      </ScrollView>
    </View>
  );
}
