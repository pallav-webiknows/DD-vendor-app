import { create } from "zustand";
import { onboardApi } from "@/api";

/* ---------------- TYPES ---------------- */

export interface OnboardingStep {
  step_name: string;
  is_completed: number;
  completed_at: string | null;
  stars_earned: number;
  points: number;
}

export interface WorkingModeOption {
  id: number;
  option: string;
}

export interface WorkingMode {
  id: number;
  name: string;
  image: string;
  options: WorkingModeOption[];
}

interface AddVendorWorkingPayload {
  mode_id: number;
  option_id: number;
}

/* ---------------- STATE ---------------- */

interface OnboardingState {
  // onboarding progress
  steps: OnboardingStep[];
  totalSteps: number;
  stepsCompleted: number;
  onboardingCompleted: boolean;
  // working modes
  workingModes: WorkingMode[];
  loading: boolean;
  selectedWorkingMode: any[] | null;
  fetchOnboardStatus: () => Promise<void>;
  fetchAllWorkingModes: () => Promise<void>;
  getSelectedWorkingMode: () => void;
  addVendorWorking: (payload: AddVendorWorkingPayload) => Promise<void>;
  reset: () => void;
}

/* ---------------- STORE ---------------- */

export const useOnboardingStore = create<OnboardingState>((set) => ({
  steps: [],
  totalSteps: 0,
  stepsCompleted: 0,
  onboardingCompleted: false,
  workingModes: [],
  loading: false,
  selectedWorkingMode: [],

  // 🔎 Fetch onboarding progress
  fetchOnboardStatus: async () => {
    try {
      set({ loading: true });

      const res = await onboardApi.getOnboardStatus();

      set({
        steps: res.data.steps,
        totalSteps: res.data.totalSteps,
        stepsCompleted: res.data.stepsCompleted,
        onboardingCompleted: !!res.data.onboardingCompleted,
        loading: false,
      });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  // ⚙️ Fetch working modes
  fetchAllWorkingModes: async () => {
    try {
      set({ loading: true });

      const res = await onboardApi.getAllWorkingModes();

      set({
        workingModes: res.data,
        loading: false,
      });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  // ➕ Add vendor working mode + option
  addVendorWorking: async ({ mode_id, option_id }) => {
    try {
      set({ loading: true });

      await onboardApi.add_vendor_working_mode({
        mode_id,
        option_id,
      });

      set({ loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },
  getSelectedWorkingMode: async () => {
    try {
      set({ loading: true });
      const res = await onboardApi.getSelectedWorkingMode();

      set({
        selectedWorkingMode: Array.isArray(res.data?.data) ? res.data.data : [],
        loading: false,
      });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },
  // 🔄 Reset on logout
  reset: () =>
    set({
      steps: [],
      totalSteps: 0,
      stepsCompleted: 0,
      onboardingCompleted: false,
      workingModes: [],
      loading: false,
    }),
}));
