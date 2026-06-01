import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const cateringApi = {
  /* ================= DISH ================= */
  createDish: (payload: any) =>
    api.post(ENDPOINTS.CATERING_FLOW.DISH.CREATE, payload, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),
  updateDish: (id: number, payload: any) =>
    api.put(ENDPOINTS.CATERING_FLOW.DISH.UPDATE(id), payload, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  deleteDish: (id: number) =>
    api.delete(ENDPOINTS.CATERING_FLOW.DISH.DELETE(id)),

  getDishes: (params?: any) =>
    api.get(ENDPOINTS.CATERING_FLOW.DISH.LIST, { params }),

  /* ================= DISH ITEM ================= */
  createDishItem: (payload: any) =>
    api.post(ENDPOINTS.CATERING_FLOW.DISH_ITEM.CREATE, payload),

  updateDishItem: (id: number, payload: any) =>
    api.put(ENDPOINTS.CATERING_FLOW.DISH_ITEM.UPDATE(id), payload),

  deleteDishItem: (id: number) =>
    api.delete(ENDPOINTS.CATERING_FLOW.DISH_ITEM.DELETE(id)),

  getDishItems: (params: { dish_id: number }) =>
    api.get(ENDPOINTS.CATERING_FLOW.DISH_ITEM.LIST, { params }),

  /* ================= ORDER ================= */
  cateringOrderDecision: (payload: any) =>
    api.post(ENDPOINTS.CATERING_FLOW.ORDER.DECISION, payload),

  getCateringOrders: (params?: any) =>
    api.get(ENDPOINTS.CATERING_FLOW.ORDER.LIST, { params }),

  getCateringOrderHistory: (params?: any) =>
    api.get(ENDPOINTS.CATERING_FLOW.ORDER.HISTORY, { params }),

  getCateringUserOrders: (params: { branch_id: number }) =>
    api.get(ENDPOINTS.CATERING_FLOW.ORDER.USER_ORDERS, { params }),
  updateStatus: (payload: any) =>
    api.put(ENDPOINTS.CATERING_FLOW.ORDER.CHANGE_STATUS, payload, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),
};
