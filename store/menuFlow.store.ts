import { create } from "zustand";
import { menuApi } from "@/api";

/* ================= STATE ================= */

interface MenuFlowState {
  loading: boolean;

  /**
   * Create menu item using multipart/form-data
   * Payload MUST be FormData (same as Postman)
   */
  createMenuItem: (formData: FormData) => Promise<void>;

  reset: () => void;
}

/* ================= STORE ================= */

export const useMenuFlowStore = create<MenuFlowState>((set) => ({
  loading: false,

  createMenuItem: async (formData: FormData) => {
    try {
      set({ loading: true });

      /**
       * IMPORTANT:
       * - Do NOT stringify
       * - Do NOT convert to JSON
       * - Do NOT log formData directly
       * - Send exactly as received
       */
      await menuApi.createMenuItem(formData);

      set({ loading: false });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  reset: () => {
    set({ loading: false });
  },
}));
