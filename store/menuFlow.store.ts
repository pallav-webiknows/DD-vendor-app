import { create } from "zustand";
import { menuApi } from "@/api";

/* ================= STATE ================= */

interface MenuFlowState {
  loading: boolean;
  items: any;
  createMenuItem: (formData: FormData) => Promise<void>;
  fetchMenuItems: (params?: {
    category?: number;
    sub_category?: number;
    dish_type?: number;
    search?: string;
  }) => Promise<void>;

  reset: () => void;
}

export const useMenuFlowStore = create<MenuFlowState>((set) => ({
  loading: false,
  items: [],
  createMenuItem: async (formData: FormData) => {
    try {
      set({ loading: true });

      await menuApi.createMenuItem(formData);

      set({ loading: false });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
  fetchMenuItems: async (params) => {
    try {
      set({ loading: true });

      const res = await menuApi.getMenuItems(params);

      set({
        items: res.data?.data || res.data || [],
        loading: false,
      });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
  reset: () => {
    set({ loading: false, items: [] });
  },
}));

/* ================= TYPES ================= */

/* ================= STATE ================= */
