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
  // backend truth
  steps: OnboardingStep[];
  onboardingCompleted: boolean;
  mpinSet: boolean | null;
  // step-1
  workingModes: WorkingMode[];
  selectedWorkingMode: any[];

  // loaders (VERY IMPORTANT)
  statusLoading: boolean;
  workingModeLoading: boolean;
  actionLoading: boolean;

  // actions
  fetchOnboardStatus: () => Promise<void>;
  fetchAllWorkingModes: () => Promise<void>;
  getSelectedWorkingMode: () => Promise<void>;
  addVendorWorking: (payload: AddVendorWorkingPayload) => Promise<void>;
  addVendorMpin: (mpin: number) => Promise<void>;
  getVendorMpinStatus: () => Promise<void>;
  reset: () => void;
}

/* ---------------- STORE ---------------- */

export const useOnboardingStore = create<OnboardingState>((set) => ({
  /* -------- DATA -------- */
  steps: [],
  onboardingCompleted: false,
  mpinSet: null,
  workingModes: [],
  selectedWorkingMode: [],

  /* -------- LOADERS -------- */
  statusLoading: false,
  workingModeLoading: false,
  actionLoading: false,

  /* -------- API CALLS -------- */

  fetchOnboardStatus: async () => {
    try {
      set({ statusLoading: true });

      const res = await onboardApi.getOnboardStatus();

      set({
        steps: res.data.steps ?? [],
        onboardingCompleted: !!res.data.onboardingCompleted,
        statusLoading: false,
      });
    } catch (e) {
      set({ statusLoading: false });
      throw e;
    }
  },

  fetchAllWorkingModes: async () => {
    try {
      set({ workingModeLoading: true });

      const res = await onboardApi.getAllWorkingModes();

      set({
        workingModes: res.data ?? [],
        workingModeLoading: false,
      });
    } catch (e) {
      set({ workingModeLoading: false });
      throw e;
    }
  },

  getSelectedWorkingMode: async () => {
    try {
      set({ workingModeLoading: true });

      const res = await onboardApi.getSelectedWorkingMode();
      set({
        selectedWorkingMode: Array.isArray(res.data?.data) ? res.data.data : [],
        workingModeLoading: false,
      });
    } catch (e) {
      set({
        selectedWorkingMode: [],
        workingModeLoading: false,
      });
      throw e;
    }
  },

  addVendorWorking: async ({ mode_id, option_id }) => {
    try {
      set({ actionLoading: true });

      await onboardApi.add_vendor_working_mode({
        mode_id,
        option_id,
      });

      set({ actionLoading: false });
    } catch (e) {
      set({ actionLoading: false });
      throw e;
    }
  },
  getVendorMpinStatus: async () => {
    try {
      set({ statusLoading: true });
      const res = await onboardApi.get_vendor_mpin_satus();

      set({
        mpinSet: !!res.data?.is_mpin_set,
        statusLoading: false,
      });
    } catch (e) {
      set({ mpinSet: false, statusLoading: false });
      throw e;
    }
  },

  addVendorMpin: async (mpin: number) => {
    try {
      set({ actionLoading: true });

      await onboardApi.add_vendor_MPIN({ mpin });

      set({
        mpinSet: true,
        actionLoading: false,
      });
    } catch (e) {
      set({ actionLoading: false });
      throw e;
    }
  },
  /* -------- RESET -------- */

  reset: () =>
    set({
      steps: [],
      onboardingCompleted: false,
      workingModes: [],
      selectedWorkingMode: [],
      statusLoading: false,
      workingModeLoading: false,
      actionLoading: false,
      mpinSet: null,
    }),
}));
