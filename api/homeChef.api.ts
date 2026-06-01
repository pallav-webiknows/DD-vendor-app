import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const homeChefApi = {
  /* ================= MENU ================= */

  addItemInPlan: (payload: any) =>
    api.post(ENDPOINTS.HOME_CHEF_FLOW.ADD_ITEM_IN_PLAN, payload),

  getMenuList: () => api.get(ENDPOINTS.HOME_CHEF_FLOW.GET_ITEMS_PLAN),

  deleteItem: (id: number) =>
    api.delete(ENDPOINTS.HOME_CHEF_FLOW.DELETE_ITEM(id)),

  /* ================= ORDER FLOW ================= */

  // pending orders
  getPendingOrders: (branchId: number) =>
    api.get(
      `${ENDPOINTS.HOME_CHEF_FLOW.ORDER.PENDING_ORDERS}?branch_id=${branchId}`,
    ),

  // all orders with multiple statuses
  getOrders: (params: { branch_id: number; status?: string[] }) => {
    const query = new URLSearchParams();

    query.append("branch_id", String(params.branch_id));

    params.status?.forEach((status) => {
      query.append("status", status);
    });

    return api.get(
      `${ENDPOINTS.HOME_CHEF_FLOW.ORDER.LIST}?${query.toString()}`,
    );
  },

  // single order details
  getOrderDetails: (orderId: number, branchId: number) =>
    api.get(
      `${ENDPOINTS.HOME_CHEF_FLOW.ORDER.DETAILS(
        orderId,
      )}?branch_id=${branchId}`,
    ),

  // accept / reject order
  orderDecision: (payload: {
    order_id: number;
    branch_id: number;
    isAccepted: "accepted" | "rejected";
    preparation_time?: string;
  }) => api.post(ENDPOINTS.HOME_CHEF_FLOW.ORDER.DECISION, payload),

  // mark order ready
  markOrderReady: (orderId: number) =>
    api.patch(ENDPOINTS.HOME_CHEF_FLOW.ORDER.MARK_READY(orderId)),

  // order history
  getOrderHistory: (params: {
    timeline: "daily" | "weekly" | "monthly" | "yearly";
    branch_id: number;
    page?: number;
    limit?: number;
  }) => {
    const query = new URLSearchParams({
      timeline: params.timeline,
      branch_id: String(params.branch_id),
      page: String(params.page || 1),
      limit: String(params.limit || 20),
    });

    return api.get(
      `${ENDPOINTS.HOME_CHEF_FLOW.ORDER.HISTORY}?${query.toString()}`,
    );
  },
};
