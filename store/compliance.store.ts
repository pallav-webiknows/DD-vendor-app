import { create } from "zustand";
import { authApi } from "@/api";
import { useAuthStore } from "@/store/auth.store";

interface ComplianceState {
  termsAccepted: boolean | null;
  loading: boolean;

  fetchTermStatus: () => Promise<void>;
  acceptTermCondition: () => Promise<void>;
  reset: () => void;
}

export const useComplianceStore = create<ComplianceState>((set) => ({
  termsAccepted: null,
  loading: false,

  // 🔎 Fetch terms acceptance status
  fetchTermStatus: async () => {
    const user = useAuthStore.getState().user;

    // ✅ NOT an error — user just not ready yet
    if (!user?.id) {
      console.log("Compliance: user not ready, skipping term status");
      return;
    }

    try {
      set({ loading: true });

      const res = await authApi.get_term_status(Number(user.id));

      set({
        termsAccepted: Boolean(res.data.terms_accepted),
        loading: false,
      });
    } catch (e) {
      console.log("Failed to fetch term status", e);
      set({ loading: false });
    }
  },

  // ✅ Accept terms
  acceptTermCondition: async () => {
    const user = useAuthStore.getState().user;

    if (!user?.id) {
      console.log("Cannot accept terms: user not ready");
      return;
    }

    try {
      set({ loading: true });

      await authApi.accept_term_condition({
        vendor_id: user.id,
        terms_accepted: true,
      });

      set({
        termsAccepted: true,
        loading: false,
      });
    } catch (e) {
      console.log("Failed to accept terms", e);
      set({ loading: false });
    }
  },

  reset: () =>
    set({
      termsAccepted: null,
      loading: false,
    }),
}));
