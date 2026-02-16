import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const vendorOrderApi = {
  newOrderDecision: (payload: any) =>
    api.post(ENDPOINTS.VENDOR_ORDER_FLOW.NEW_ORDER_DECISION, payload),

  getVendorOrderHistory: (params: any) =>
    api.get(ENDPOINTS.VENDOR_ORDER_FLOW.VENDOR_ORDER_HISTORY, { params }),

  markVendorReady: (id: number) =>
    api.patch(ENDPOINTS.VENDOR_ORDER_FLOW.MARK_VENDOR_READY(id)),

  getVendorOrderStatus: (params?: any) =>
    api.get(ENDPOINTS.VENDOR_ORDER_FLOW.VENDOR_ORDER_STATUS, { params }),
};
