import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const menuApi = {
  /**
   * CREATE MENU ITEM
   * Accepts FormData ONLY (multipart/form-data)
   */
  createMenuItem: (formData: FormData) =>
    api.post(ENDPOINTS.MENU_MANAGEMENT.CREATE_MENU_ITEM, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  getMenuItems: (params: {
    category?: number;
    sub_category?: number;
    dish_type?: number;
    search?: string;
  }) => api.get(ENDPOINTS.MENU_MANAGEMENT.GET_MENU_ITEMS, { params }),

  getSingleMenuItem: (id: number) =>
    api.get(ENDPOINTS.MENU_MANAGEMENT.GET_SINGLE_MENU_ITEM(id)),

  updateMenuItem: (id: number, payload: any) =>
    api.put(ENDPOINTS.MENU_MANAGEMENT.UPDATE_MENU_ITEM(id), payload),

  deleteMenuItem: (id: number) =>
    api.delete(ENDPOINTS.MENU_MANAGEMENT.DELETE_MENU_ITEM(id)),
};
