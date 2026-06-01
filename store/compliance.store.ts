import { create } from "zustand";
import { authApi } from "@/api";
import { useAuthStore } from "@/store/auth.store";

interface ComplianceState {
  termsAccepted: 0 | 1 | null;
  loading: boolean;

  fetchTermStatus: () => Promise<boolean>;
acceptTermCondition: () => Promise<boolean>;
  reset: () => void;
}

export const useComplianceStore = create<ComplianceState>((set) => ({
  termsAccepted: null,
  loading: false,

fetchTermStatus: async (): Promise<boolean> => {
  const user = useAuthStore.getState().user;

  if (!user?.id) return false;

  try {
    set({ loading: true });

    const res = await authApi.get_term_status(user.id);

    console.log("Fetch Term Status Response:", res.data);

    const accepted = res.data?.termsAccepted === 1 ? 1 : 0;

    set({
      termsAccepted: accepted,
      loading: false,
    });

    return accepted === 1;
  } catch (error: any) {
    console.log("Error fetching term status:", error?.message);

    set({ loading: false });

    return false;
  }
},

acceptTermCondition: async (): Promise<boolean> => {
  const user = useAuthStore.getState().user;

  if (!user?.id) return false;

  try {
    set({ loading: true });

    const res = await authApi.accept_term_condition({
      vendor_id: user.id,
      terms_accepted: true,
    });

    console.log("Accept Term Condition Response:", res.data);

    set({
      termsAccepted: 1,
      loading: false,
    });

    return res.data?.success === true;
  } catch (error: any) {
    console.log("Error accepting term condition:", error?.message);

    set({ loading: false });

    return false;
  }
},
  reset: () =>
    set({
      termsAccepted: null,
      loading: false,
    }),
}));
