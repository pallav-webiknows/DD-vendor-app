import { create } from "zustand";
import { homeChefApi } from "@/api/homeChef.api";

/* ================= TYPES ================= */

export type HomeChefItem = {
  item_id: number;
  quantity: number;
  item_price: string;
  total_price: string;
  item_name: string;
  item_image: string;
};

export type HomeChefOrder = {
  order_id: number;
  branch_id: number;

  order_status: string;

  payment_mode: "cod" | "online";
  payment_status: "pending" | "paid";

  user_name: string;

  delivery_date: string;
  delivery_time: string;

  meal_type: string;

  items: HomeChefItem[];

  grand_total: number;

  created_at: string;
};

export type HomeChefOrderDetails = {
  order_id: number;
  branch_id: number;
  isAccepted: "accepted" | "rejected";
  preparation_time: string;
};

/* ================= STORE TYPE ================= */

type HomeChefStore = {
  /* ---------- STATE ---------- */

  pendingOrders: HomeChefOrder[];
  orders: HomeChefOrder[];
  history: HomeChefOrder[];

  selectedOrder: HomeChefOrderDetails | null;

  loading: boolean;
  error: string | null;

  /* ---------- MENU ---------- */

  addMenuItem: (payload: any) => Promise<any>;
  getMenuItems: () => Promise<any>;
  deleteMenuItem: (id: number) => Promise<void>;

  /* ---------- ORDERS ---------- */

  fetchPendingOrders: (branchId: number) => Promise<void>;

  fetchOrders: (params: {
    branch_id: number;
    status?: string[];
  }) => Promise<void>;

  fetchOrderDetails: (orderId: number, branchId: number) => Promise<void>;

  orderDecision: (payload: {
    order_id: number;
    branch_id: number;
    isAccepted: "accepted" | "rejected";
    preparation_time?: string;
  }) => Promise<void>;

  markOrderReady: (orderId: number) => Promise<void>;

  fetchOrderHistory: (params: {
    timeline: "daily" | "weekly" | "monthly" | "yearly";
    branch_id: number;
    page?: number;
    limit?: number;
  }) => Promise<void>;
};

/* ================= STORE ================= */

export const useHomeChefStore = create<HomeChefStore>((set, get) => ({
  /* ---------- STATE ---------- */

  pendingOrders: [],
  orders: [],
  history: [],

  selectedOrder: null,

  loading: false,
  error: null,

  /* ================= MENU ================= */

  addMenuItem: async (payload) => {
    try {
      set({ loading: true, error: null });

      const res = await homeChefApi.addItemInPlan(payload);

      return res.data;
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  getMenuItems: async () => {
    try {
      set({ loading: true, error: null });

      const res = await homeChefApi.getMenuList();

      return res.data?.data || [];
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  deleteMenuItem: async (id) => {
    try {
      set({ loading: true, error: null });

      await homeChefApi.deleteItem(id);
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  /* ================= PENDING ORDERS ================= */

  fetchPendingOrders: async (branchId) => {
    try {
      set({ loading: true, error: null });

      const res = await homeChefApi.getPendingOrders(branchId);

      set({
        pendingOrders: res.data?.data || [],
      });
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ loading: false });
    }
  },

  /* ================= ORDERS ================= */

  fetchOrders: async (params) => {
    try {
      set({ loading: true, error: null });

      const res = await homeChefApi.getOrders(params);

      set({
        orders: res.data?.data || [],
      });
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ loading: false });
    }
  },

  /* ================= ORDER DETAILS ================= */

  fetchOrderDetails: async (orderId, branchId) => {
    try {
      set({ loading: true, error: null });

      const res = await homeChefApi.getOrderDetails(orderId, branchId);

      set({
        selectedOrder: res.data?.data || null,
      });
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ loading: false });
    }
  },

  /* ================= ACCEPT / REJECT ================= */

  orderDecision: async (payload) => {
    const prevPending = get().pendingOrders;

    try {
      set({ loading: true, error: null });

      await homeChefApi.orderDecision(payload);

      // optimistic update
      set((state) => ({
        pendingOrders: state.pendingOrders.filter(
          (order) => order.order_id !== payload.order_id,
        ),

        orders: state.orders.map((order) =>
          order.order_id === payload.order_id
            ? {
                ...order,
                order_status:
                  payload.isAccepted === "accepted" ? "preparing" : "cancelled",
              }
            : order,
        ),
      }));
    } catch (err: any) {
      set({
        pendingOrders: prevPending,
        error: err.message,
      });

      throw err;
    } finally {
      set({ loading: false });
    }
  },

  /* ================= MARK READY ================= */

  markOrderReady: async (orderId) => {
    const prevOrders = get().orders;

    try {
      set({ loading: true, error: null });

      await homeChefApi.markOrderReady(orderId);

      // optimistic update
      set((state) => ({
        orders: state.orders.map((order) =>
          order.order_id === orderId
            ? {
                ...order,
                order_status: "ready",
              }
            : order,
        ),
      }));
    } catch (err: any) {
      set({
        orders: prevOrders,
        error: err.message,
      });

      throw err;
    } finally {
      set({ loading: false });
    }
  },

  /* ================= HISTORY ================= */

  fetchOrderHistory: async (params) => {
    try {
      set({ loading: true, error: null });

      const res = await homeChefApi.getOrderHistory(params);

      set({
        history: res.data?.data || [],
      });
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ loading: false });
    }
  },
}));
