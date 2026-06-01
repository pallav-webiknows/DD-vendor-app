import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const categoryApi = {
  getCategories: () => api.get(ENDPOINTS.CATEGORY_MANAGEMENT.GET_CATEGORIES),
  createCategory: (payload: { name: string }) =>
    api.post(ENDPOINTS.CATEGORY_MANAGEMENT.CREATE_CATEGORY, payload),
  getSingleCategory: (id: number) =>
    api.get(ENDPOINTS.CATEGORY_MANAGEMENT.GET_SINGLE_CATEGORY(id)),
  updateCategory: (id: number, payload: { name: string }) =>
    api.put(ENDPOINTS.CATEGORY_MANAGEMENT.UPDATE_CATEGORY(id), payload),
  deleteCategory: (id: number) =>
    api.delete(ENDPOINTS.CATEGORY_MANAGEMENT.DELETE_CATEGORY(id)),

  createSubCategory: (payload: { category_id: number; name: string }) =>
    api.post(ENDPOINTS.CATEGORY_MANAGEMENT.CREATE_SUBCATEGORY, payload),
  getSubCategories: (categoryId: number) =>
    api.get(ENDPOINTS.CATEGORY_MANAGEMENT.GET_SUBCATEGORIES(categoryId)),
  deleteSubCategory: (id: number) =>
    api.delete(ENDPOINTS.CATEGORY_MANAGEMENT.DELETE_SUBCATEGORY(id)),
  updateSubCategory: (id: number, payload: { name: string }) =>
    api.put(ENDPOINTS.CATEGORY_MANAGEMENT.UPDATE_SUBCATEGORY(id), payload),
  createDishType: (payload: { category_id: number; name: string }) =>
    api.post(ENDPOINTS.CATEGORY_MANAGEMENT.CREATE_DISH_TYPE, payload),
  getDishTypes: (categoryId: number) =>
    api.get(ENDPOINTS.CATEGORY_MANAGEMENT.GET_DISH_TYPES(categoryId)),
  deleteDishType: (id: number) =>
    api.delete(ENDPOINTS.CATEGORY_MANAGEMENT.DELETE_DISH_TYPE(id)),
  updateDishType: (id: number, payload: { name: string }) =>
    api.put(ENDPOINTS.CATEGORY_MANAGEMENT.UPDATE_DISH_TYPE(id), payload),
  createDietaryOption: (payload: { category_id: number; name: string }) =>
    api.post(ENDPOINTS.CATEGORY_MANAGEMENT.CREATE_DIETARY_OPTION, payload),
  getDietaryOptions: (categoryId: number) =>
    api.get(ENDPOINTS.CATEGORY_MANAGEMENT.GET_DIETARY_OPTIONS(categoryId)),
};
