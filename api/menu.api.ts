import { api } from "./client";
import { ENDPOINTS } from "./endpoints";
export interface GetMenuItemsParams {
  category?: number;
  sub_category?: number;
  dish_type?: number;
  search?: string;
}

export const menuApi = {
  createMenuItem: (formData: FormData) =>
    api.post(ENDPOINTS.MENU_MANAGEMENT.CREATE_MENU_ITEM, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  getMenuItems: (params?: GetMenuItemsParams) =>
    api.get(ENDPOINTS.MENU_MANAGEMENT.GET_MENU_ITEMS, { params }),
  updateMenuItem: (id: number, payload: any) =>
    api.put(ENDPOINTS.MENU_MANAGEMENT.UPDATE_MENU_ITEM(id), payload, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  deleteMenuItem: (id: number) =>
    api.delete(ENDPOINTS.MENU_MANAGEMENT.DELETE_MENU_ITEM(id)),

  addHighlightItem: (formData: any) =>
    api.post(ENDPOINTS.ITEM_HIGHLIGHT_FLOW.ADD_ITEM_HIGHLIGHT, formData),
  getHighlightItem: () =>
    api.get(ENDPOINTS.ITEM_HIGHLIGHT_FLOW.GET_HIGHLIGHT_ITEM),
  clearHighlightItem: (id: number) =>
    api.delete(ENDPOINTS.ITEM_HIGHLIGHT_FLOW.CLEAR_ITEM_HIGHLIGHT(id)),

  uploadMenu: (formData: FormData) =>
    api.post(ENDPOINTS.MENU_MANAGEMENT.UPLOAD_MENU, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  createItemsDiscount: (payload: any) =>
    api.post(ENDPOINTS.MENU_MANAGEMENT.CREATE_DISCOUNT_ITEMS, payload),

  getVendorDiscount: (id) =>
    api.get(ENDPOINTS.MENU_MANAGEMENT.GET_VENDOR_DISCOUNT(id)),
  deleteVendorDiscount: (id) =>
    api.delete(ENDPOINTS.MENU_MANAGEMENT.DELETE_VENDOR_DISCOUNT(id)),
};
