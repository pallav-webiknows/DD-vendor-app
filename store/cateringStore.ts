import { create } from "zustand";
import { cateringApi } from "@/api/catering.api";

/* ================= TYPES ================= */

type Dish = {
  id: number;
  name: string;
  description?: string;
};

type DishItem = {
  id: number;
  dish_id: number;
  name: string;
  price: number;
};
type CateringOrder = {
  order_id: number;
  order_status: string;
  payment_status: string;
  ordered_at: string;
  order_by: string;
  events: any[];
};
/* ================= STORE ================= */

type CateringStore = {
  /* ---------- STATE ---------- */
  dishes: Dish[];
  dishItems: Record<number, DishItem[]>; // key = dish_id
  orders: CateringOrder[];

  loading: boolean;
  error: string | null;

  /* ---------- DISH ---------- */
  fetchDishes: (params?: any) => Promise<void>;
  createDish: (payload: any) => Promise<void>;
  updateDish: (id: number, payload: any) => Promise<void>;
  deleteDish: (id: number) => Promise<void>;

  /* ---------- DISH ITEMS ---------- */
  fetchDishItems: (dishId: number) => Promise<void>;
  createDishItem: (payload: any) => Promise<void>;
  updateDishItem: (id: number, payload: any) => Promise<void>;
  deleteDishItem: (id: number, dishId: number) => Promise<void>;

  /* ---------- ORDERS ---------- */
  fetchOrders: (params?: any) => Promise<void>;
  fetchOrderHistory: (params?: any) => Promise<void>;
  cateringOrderDecision: (payload: any) => Promise<void>;
  updateOrderStatus: (payload: any) => Promise<void>;
};

/* ================= STORE ================= */

export const useCateringStore = create<CateringStore>((set, get) => ({
  dishes: [],
  dishItems: {},
  orders: [],

  loading: false,
  error: null,

  /* ================= DISH ================= */

  fetchDishes: async (params) => {
    try {
      set({ loading: true, error: null });
      const res = await cateringApi.getDishes(params);
      set({ dishes: res.data?.data, loading: false });
      return res.data;
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  createDish: async (payload) => {
    try {
      set({ loading: true });
      const res = await cateringApi.createDish(payload);
      set((state) => ({
        dishes: [res.data, ...state.dishes],
        loading: false,
      }));
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  updateDish: async (id, payload) => {
    try {
      set({ loading: true });
      const res = await cateringApi.updateDish(id, payload);
      set((state) => ({
        dishes: state.dishes.map((d) => (d.id === id ? res.data : d)),
        loading: false,
      }));
    } catch (err: any) {
      console.log(err.data);
      set({ error: err.message, loading: false });
    }
  },
  deleteDish: async (id) => {
    try {
      set({ loading: true });
      await cateringApi.deleteDish(id);
      set((state) => ({
        dishes: state.dishes.filter((d) => d.id !== id),
        loading: false,
      }));
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  /* ================= DISH ITEMS ================= */

  fetchDishItems: async (dishId) => {
    try {
      set({ loading: true });

      const res = await cateringApi.getDishItems({ dish_id: dishId });
      set((state) => ({
        dishItems: {
          ...state.dishItems,
          [dishId]: res.data?.data,
        },
        loading: false,
      }));
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  createDishItem: async (payload) => {
    console.log("Creating dish item with payload:", payload);
    try {
      const res = await cateringApi.createDishItem(payload);
      console.log("resp:", res.data);
      const dishId = payload.dish_id;

      set((state) => ({
        dishItems: {
          ...state.dishItems,
          [dishId]: [res.data, ...(state.dishItems[dishId] || [])],
        },
      }));
      return res.data;
    } catch (err: any) {
      const message =
        err.response?.data?.message || err.message || "Something went wrong";

      console.log("STORE ERROR:", message);

      set({ error: message });

      throw err; // 🔥 THIS LINE IS THE FIX
    }
  },

  updateDishItem: async (id, payload) => {
    try {
      const res = await cateringApi.updateDishItem(id, payload);

      const dishId = payload.dish_id;

      set((state) => ({
        dishItems: {
          ...state.dishItems,
          [dishId]: state.dishItems[dishId]?.map((item) =>
            item.id === id ? res.data : item,
          ),
        },
      }));
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  deleteDishItem: async (id, dishId) => {
    try {
      const res = await cateringApi.deleteDishItem(id);
      console.log("delete resp:", res.data);
      set((state) => ({
        dishItems: {
          ...state.dishItems,
          [dishId]: state.dishItems[dishId]?.filter((item) => item.id !== id),
        },
      }));
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  /* ================= ORDERS ================= */

  fetchOrders: async (params) => {
    try {
      set({ loading: true });

      const res = await cateringApi.getCateringOrders(params);

      set({ orders: res.data?.data || [], loading: false });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  fetchOrderHistory: async (params) => {
    try {
      set({ loading: true });
      const res = await cateringApi.getCateringOrderHistory(params);
      set({ orders: res.data?.data || [], loading: false });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  cateringOrderDecision: async (payload) => {
    try {
      await cateringApi.cateringOrderDecision(payload);

      set((state) => ({
        orders: state.orders.map((o) =>
          o.order_id === payload.order_id
            ? {
                ...o,
                order_status:
                  payload.isAccepted === "accepted" ? "preparing" : "rejected",
              }
            : o,
        ),
      }));
    } catch (err: any) {
      set({ error: err.message });
    }
  },
  updateOrderStatus: async (payload) => {
    try {
      await cateringApi.updateStatus(payload);

      const orderId =
        payload instanceof FormData
          ? Number(payload.get("order_id"))
          : payload.order_id;

      const status =
        payload instanceof FormData ? payload.get("status") : payload.status;

      set((state) => ({
        orders: state.orders.map((o) =>
          o.order_id === orderId
            ? {
                ...o,
                order_status: status,
              }
            : o,
        ),
      }));
    } catch (err: any) {
      set({ error: err.message });
    }
  },
}));
