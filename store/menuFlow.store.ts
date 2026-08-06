import { create } from "zustand";
import { menuApi } from "@/api";

interface MenuFlowState {
  loading: boolean;
  items: any;
  highlightItems: any;
  createMenuItem: (formData: FormData) => Promise<void>;
  fetchMenuItems: (params?: {
    category?: number;
    sub_category?: number;
    dish_type?: number;
    search?: string;
    vendor_service_type?: string;
  }) => Promise<void>;
  updateMenuItem: (id: number, formData: FormData) => Promise<void>;
  deleteMenuItem: (id: number) => Promise<void>;
  addHighlightItem: (payload: any) => Promise<void>;
  fetchHighlightItems: () => Promise<void>;
  clearHighlightItem: (id: number) => Promise<void>;
  createDiscount: (payload: any) => Promise<void>;
  reset: () => void;
}

export const useMenuFlowStore = create<MenuFlowState>((set, get) => ({
  loading: false,
  items: [],
  highlightItems: [],
  createMenuItem: async (formData: FormData) => {
    try {
      set({ loading: true });

      const res = await menuApi.createMenuItem(formData);

      set({ loading: false });
      return res.data;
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
  updateMenuItem: async (id: number, formData: FormData) => {
    try {
      set({ loading: true });
      await menuApi.updateMenuItem(id, formData);

      const { items } = get();
      set({
        items: items.map((item) =>
          item.id === id ? { ...item, ...formData } : item,
        ),
        loading: false,
      });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
  deleteMenuItem: async (id) => {
    try {
      set({ loading: true });
      await menuApi.deleteMenuItem(id);

      // Remove item locally
      const { items } = get();
      set({
        items: items.filter((item) => item.id !== id),
        loading: false,
      });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
  addHighlightItem: async (payload) => {
    try {
      set({ loading: true });
      const res = await menuApi.addHighlightItem(payload);

      // optionally refetch highlights
      await get().fetchHighlightItems();

      set({ loading: false });
      return res.data;
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  fetchHighlightItems: async () => {
    try {
      set({ loading: true });
      const res = await menuApi.getHighlightItem();

      set({
        highlightItems: res.data?.data || res.data || [],
        loading: false,
      });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  clearHighlightItem: async (id: number) => {
    try {
      set({ loading: true });
      await menuApi.clearHighlightItem(id);

      const { highlightItems } = get();
      set({
        highlightItems: highlightItems.filter((item) => item.id !== id),
        loading: false,
      });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
  createDiscount: async (payload) => {
    try {
      set({ loading: true });

      const res = await menuApi.createItemsDiscount(payload);
      set({ loading: false });
      return res.data;
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  reset: () => {
    set({ loading: false, items: [], highlightItems: [] });
  },
}));
