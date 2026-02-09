import { profileFlow } from "@/api/profile";
import { create } from "zustand";

interface ProfileManagementState {
  businessData: any;
  loading: boolean;
  getBusinessInfo: () => Promise<void>;
  reset: () => void;
}

/* ================= STORE ================= */

export const useProfileManagementStore = create<ProfileManagementState>(
  (set) => ({
    businessData: null,
    loading: false,

    getBusinessInfo: async () => {
      try {
        set({ loading: true });

        const res = await profileFlow.get_busnessInfo();

        set({
          businessData: res.data,
          loading: false,
        });
      } catch (e) {
        set({
          businessData: null,
          loading: false,
        });
      }
    },

    reset: () =>
      set({
        businessData: null,
        loading: false,
      }),
  }),
);
