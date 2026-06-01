import { create } from "zustand";
import { categoryApi } from "@/api";

/* ================= TYPES ================= */

type Category = { id: number; name: string };
type SubCategory = { id: number; name: string; category_id: number };
type DishType = { id: number; name: string; category_id: number };
type DietaryType = { id: number; name: string; category_id: number };

interface CategoryManagementState {
  categories: Category[];
  subCategories: SubCategory[];
  dishTypes: DishType[];
  dietaryTypes: DietaryType[];
  loading: boolean;

  fetchCategories: () => Promise<void>;
  fetchSubCategories: (categoryId: number) => Promise<void>;
  fetchDishTypes: (categoryId: number) => Promise<void>;
  fetchDietaryTypes: (categoryId: number) => Promise<void>;

  createCategory: (name: string) => Promise<void>;
  createSubCategory: (categoryId: number, name: string) => Promise<void>;
  createDishType: (categoryId: number, name: string) => Promise<void>;
  createDietaryType: (categoryId: number, name: string) => Promise<void>;

  reset: () => void;
}

/* ================= STORE ================= */

export const useCategoryManagementStore = create<CategoryManagementState>(
  (set, get) => ({
    categories: [],
    subCategories: [],
    dishTypes: [],
    dietaryTypes: [],
    loading: false,

    /* ---------- CATEGORY ---------- */
    fetchCategories: async () => {
      try {
        set({ loading: true });
        const res = await categoryApi.getCategories();
        set({
          categories: res.data?.categories ?? [],
          loading: false,
        });
      } catch {
        set({ categories: [], loading: false });
      }
    },

    createCategory: async (name) => {
     
      try {
        set({ loading: true });
     const res=    await categoryApi.createCategory({ name });
        await get().fetchCategories();
        set({ loading: false });
        return res.data;
      } catch {
        set({ loading: false });
      }
    },

    /* ---------- SUB CATEGORY ---------- */
    fetchSubCategories: async (categoryId) => {
      try {
        set({ loading: true });
        const res = await categoryApi.getSubCategories(categoryId);
        set({
          subCategories: res.data?.subcategories ?? [],
          loading: false,
        });
      } catch {
        set({ subCategories: [], loading: false });
      }
    },

    createSubCategory: async (categoryId, name) => {
      try {
        set({ loading: true });
        await categoryApi.createSubCategory({ category_id: categoryId, name });
        await get().fetchSubCategories(categoryId);
        set({ loading: false });
      } catch {
        set({ loading: false });
      }
    },

    /* ---------- DISH TYPE ---------- */
    fetchDishTypes: async (categoryId) => {
      try {
        set({ loading: true });
        const res = await categoryApi.getDishTypes(categoryId);
        set({
          dishTypes: res.data?.dishTypes ?? [],
          loading: false,
        });
      } catch {
        set({ dishTypes: [], loading: false });
      }
    },

    createDishType: async (categoryId, name) => {
      try {
        set({ loading: true });
        await categoryApi.createDishType({ category_id: categoryId, name });
        await get().fetchDishTypes(categoryId);
        set({ loading: false });
      } catch {
        set({ loading: false });
      }
    },

    /* ---------- DIETARY TYPE ---------- */
    fetchDietaryTypes: async (categoryId) => {
      try {
        set({ loading: true });
        const res = await categoryApi.getDietaryOptions(categoryId);

        set({
          dietaryTypes: res.data?.dietaryTypes ?? [],
          loading: false,
        });
      } catch {
        set({ dietaryTypes: [], loading: false });
      }
    },

    createDietaryType: async (categoryId, name) => {
      try {
        set({ loading: true });
        await categoryApi.createDietaryOption({
          category_id: categoryId,
          name,
        });
        await get().fetchDietaryTypes(categoryId);
        set({ loading: false });
      } catch {
        set({ loading: false });
      }
    },

    /* ---------- RESET ---------- */
    reset: () =>
      set({
        categories: [],
        subCategories: [],
        dishTypes: [],
        dietaryTypes: [],
        loading: false,
      }),
  }),
);
