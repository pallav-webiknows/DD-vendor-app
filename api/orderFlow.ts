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
  setVendorOnlineStatus: (isOnline: boolean, branchId: number) =>
    api.put(ENDPOINTS.VENDOR_ORDER_FLOW.VENDOR_ONLiNE_STATUS, {
      is_online: isOnline,
      branch_id: branchId,
    }),
  getVendorPendingOrders: (params?: any) =>
    api.get(ENDPOINTS.VENDOR_ORDER_FLOW.VENDOR_PENDING_ORDERS, { params }),
};
