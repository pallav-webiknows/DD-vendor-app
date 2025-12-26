import type { ComponentType } from "react";
import RestaurantForm from "@/components/OnbaordingForms/Restaurants";
import HomeChefForm from "@/components/OnbaordingForms/HomeChef";
import BusinessInfoForm from "@/components/OnbaordingForms/BusinessInfoForm";
import BranchInforForm from "@/components/OnbaordingForms/BranchInfoForm";
import MenuSetupForm from "@/components/OnbaordingForms/MenuSetupForm";
import LegalDocForm from "@/components/OnbaordingForms/LegalDocForm";
import BanknPayForm from "@/components/OnbaordingForms/BanknPayForm";
import BrandingForm from "@/components/OnbaordingForms/BrandingForm";
import SetupMpinForm from "@/components/OnbaordingForms/SetupMpinForm";

type Step = {
  id: string;
  header?: string;
  shortDisc?: string;
  title: string;
  points?: number;
  Form: ComponentType<{ onSuccess: () => void }>;
  lockUntilPrevComplete?: boolean;
};

type OnboardingFlowConfig = {
  name: string;
  singleStep?: boolean;
  steps: Step[];
};

export const ONBOARDING_FLOW: Record<number, OnboardingFlowConfig> = {
  1: {
    name: "Restaurant",
    steps: [
      {
        id: "business",
        header: "step 1",
        title: "Business Information",
        shortDisc:
          "Food Safety License (FSSAI)/ Pan & GSTIN details/Trade License/ Owner ID Proof",
        points: 50,
        Form: BusinessInfoForm,
        lockUntilPrevComplete: false,
      },
      {
        id: "branches",
        header: "step 2",
        title: "Branch Information",
        shortDisc: "Add your restaurant branches Details",
        points: 30,
        Form: BranchInforForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "menus",
        header: "step 3",
        title: "Menu Setup",
        shortDisc: "Add your restaurant menu details",
        points: 20,
        Form: MenuSetupForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "legal",
        header: "step 4",
        title: "Legal Documentation",
        shortDisc: "Location/ Owners details/ closing & oping hrs.",
        points: 20,
        Form: LegalDocForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "payment",
        header: "step 5",
        title: "Bank & Payment Setup",
        shortDisc: "Add your payment details",
        points: 20,
        Form: BanknPayForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "branding",
        header: "step 6",
        title: "Branding Setup",
        shortDisc: "Add your branding details",
        points: 20,
        Form: BrandingForm,
        lockUntilPrevComplete: true,
      },
      {
        id: "mpin",
        header: "step 7",
        title: "M-PIN Setup",
        shortDisc: "Add your M-PIN details",
        points: 20,
        Form: SetupMpinForm,
        lockUntilPrevComplete: true,
      },
    ],
  },

  // future
  4: {
    name: "Home Chef",
    singleStep: true,
    steps: [
      {
        id: "basic",
        title: "Basic Information",
        Form: HomeChefForm,
      },
    ],
  },
};
