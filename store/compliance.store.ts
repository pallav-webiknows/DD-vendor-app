import { create } from "zustand";
import { authApi } from "@/api";
import { useAuthStore } from "@/store/auth.store";

interface ComplianceState {
  termsAccepted: 0 | 1 | null;
  loading: boolean;

  fetchTermStatus: () => Promise<void>;
  acceptTermCondition: () => Promise<void>;
  reset: () => void;
}

export const useComplianceStore = create<ComplianceState>((set) => ({
  termsAccepted: null,
  loading: false,

  fetchTermStatus: async () => {
    const user = useAuthStore.getState().user;
    if (!user?.id) return;
    try {
      set({ loading: true });

      const res = await authApi.get_term_status(user.id);
      console.log("console at 25", res.data);
      const accepted = res.data?.termsAccepted === 1 ? 1 : 0;

      set({
        termsAccepted: accepted,
        loading: false,
      });
    } catch (e) {
      console.log("fetchTermStatus failed", e);
      set({ loading: false });
    }
  },

  acceptTermCondition: async () => {
    const user = useAuthStore.getState().user;
    if (!user?.id) return;

    try {
      set({ loading: true });

      await authApi.accept_term_condition({
        vendor_id: user.id,
        terms_accepted: true,
      });

      // 🔥 Optimistic + authoritative
      set({
        termsAccepted: 1,
        loading: false,
      });
    } catch (e) {
      console.log("acceptTermCondition failed", e);
      set({ loading: false });
    }
  },

  reset: () =>
    set({
      termsAccepted: null,
      loading: false,
    }),
}));
