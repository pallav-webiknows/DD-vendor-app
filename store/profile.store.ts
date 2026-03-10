import { profileFlow } from "@/api/profile";
import { create } from "zustand";

interface ProfileManagementState {
  businessData: any;
  legalData: any;
  bankData: any;
  brandingData: any;
  loading: boolean;

  getBusinessInfo: () => Promise<void>;
  getLegalDocumentation: () => Promise<void>;
  getBankPayment: () => Promise<void>;
  getBranding: () => Promise<void>;

  reset: () => void;
}

export const useProfileManagementStore = create<ProfileManagementState>(
  (set) => ({
    businessData: null,
    legalData: null,
    bankData: null,
    brandingData: null,
    loading: false,

    /* ================= BUSINESS ================= */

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

    /* ================= LEGAL ================= */

    getLegalDocumentation: async () => {
      try {
        set({ loading: true });

        const res = await profileFlow.get_legalDocumentation();

        set({
          legalData: res.data,
          loading: false,
        });
      } catch {
        set({
          legalData: null,
          loading: false,
        });
      }
    },

    /* ================= BANK ================= */

    getBankPayment: async () => {
      try {
        set({ loading: true });

        const res = await profileFlow.get_bankPayment();

        set({
          bankData: res.data,
          loading: false,
        });
      } catch {
        set({
          bankData: null,
          loading: false,
        });
      }
    },

    /* ================= BRANDING ================= */

    getBranding: async () => {
      try {
        set({ loading: true });

        const res = await profileFlow.get_branding();

        set({
          brandingData: res.data,
          loading: false,
        });
      } catch {
        set({
          brandingData: null,
          loading: false,
        });
      }
    },

    /* ================= RESET ================= */

    reset: () =>
      set({
        businessData: null,
        legalData: null,
        bankData: null,
        brandingData: null,
        loading: false,
      }),
  }),
);
