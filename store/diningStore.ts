import { create } from "zustand";
import { diningApi } from "@/api/dining";

interface DiningState {
  loading: boolean;
  success: boolean;
  error: string | null;
  createDiningSetup: (payload: any) => Promise<void>;
  reset: () => void;
}

export const useDiningStore = create<DiningState>((set) => ({
  loading: false,
  success: false,
  error: null,

  createDiningSetup: async (payload) => {
    try {
      set({ loading: true, error: null, success: false });

      const res = await diningApi.createDiningSetup(payload);
      set({
        loading: false,
        success: true,
      });
      return res.data;
    } catch (error: any) {
      set({
        loading: false,
        success: false,
        error: error?.response?.data?.message || error?.message,
      });
    }
  },

  reset: () =>
    set({
      loading: false,
      success: false,
      error: null,
    }),
}));
