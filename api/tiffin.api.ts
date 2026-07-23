import { get } from "react-native/Libraries/TurboModule/TurboModuleRegistry";
import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const tiffinApi = {
  /* ================= TIFFIN ================= */
  createTiffin: (payload: any) =>
    api.post(ENDPOINTS.TIFFIN_FLOW.TIFFIN.CREATE, payload, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  updateTiffin: (id: number, payload: any) =>
    api.put(ENDPOINTS.TIFFIN_FLOW.TIFFIN.UPDATE(id), payload, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  deleteTiffin: (id: number) =>
    api.delete(ENDPOINTS.TIFFIN_FLOW.TIFFIN.DELETE(id)),

  getTiffins: (branchId: number) =>
    api.get(ENDPOINTS.TIFFIN_FLOW.TIFFIN.LIST(branchId)),

  /* ================= ITEMS ================= */
  createTiffinItem: (payload: any) =>
    api.post(ENDPOINTS.TIFFIN_FLOW.ITEM.CREATE, payload),

  createTiffinItemType: (payload: any) =>
    api.post(ENDPOINTS.TIFFIN_FLOW.ITEM_TYPE.CREATE, payload),

  /* ================= ORDER ================= */
  tiffinOrderDecision: (payload: any) =>
    api.post(ENDPOINTS.TIFFIN_FLOW.ORDER.DECISION, payload),

  getSubscriptionOrders: (params: { branch_id: number }) =>
    api.get(ENDPOINTS.TIFFIN_FLOW.ORDER.SUBSCRIPTION_LIST, { params }),

  getTiffinOrderHistory: (params?: any) =>
    api.get(ENDPOINTS.TIFFIN_FLOW.ORDER.HISTORY, { params }),
  pauseSubscription: (payload: any) =>
    api.post(ENDPOINTS.TIFFIN_FLOW.ORDER.PAUSE_ORDER, payload),
  resumeSubscription: (payload: any) =>
    api.post(ENDPOINTS.TIFFIN_FLOW.ORDER.RESUME_ORDER, payload),
  getTiffinOrderDeliveries: (params: {
    user_tiffin_order_id: number;
    branch_id: number;
  }) => api.get(ENDPOINTS.TIFFIN_FLOW.TIFFIN.ORDER_DETAILS, { params }),

  addItemsInPlan: (payload: any) =>
    api.post(ENDPOINTS.TIFFIN_FLOW.ADD_PLAN_ITEMS.CREATE, payload),
  addFoodItems: (payload: any) =>
    api.post(ENDPOINTS.TIFFIN_FLOW.ADD_PLAN_ITEMS.ADD_FOOD_ITEM, payload),
  getPlanItems: (id: number) =>
    api.get(ENDPOINTS.TIFFIN_FLOW.ADD_PLAN_ITEMS.GETPLAN_ITEMS(id)),
  updatePlanItems: (payload: any) =>
    api.put(ENDPOINTS.TIFFIN_FLOW.ADD_PLAN_ITEMS.UPDATE_PLAN_ITEMS, payload),
  deletePlanItems: (payload: any) =>
    api.delete(ENDPOINTS.TIFFIN_FLOW.ADD_PLAN_ITEMS.DELETE_PLAN_ITEM, {
      data: payload,
    }),
};
