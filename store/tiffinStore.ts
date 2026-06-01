import { create } from "zustand";
import { tiffinApi } from "@/api/tiffin.api";

/* ================= TYPES ================= */

type Tiffin = {
  id: number;
  name: string;
};

type TiffinOrder = {
  order_id: number;
  order_status: string;
  payment_status: string;
  ordered_at: string;
  order_by: string;
  data: any; // depends on API
};

/* ================= STORE ================= */

type TiffinStore = {
  /* ---------- STATE ---------- */
  tiffins: Tiffin[];
  orders: TiffinOrder[];
  history: TiffinOrder[];

  loading: boolean;
  error: string | null;

  /* ---------- TIFFIN ---------- */
  fetchTiffins: (branchId: number) => Promise<void>;
  createTiffin: (payload: any) => Promise<void>;
  updateTiffin: (id: number, payload: any) => Promise<void>;
  deleteTiffin: (id: number) => Promise<void>;

  /* ---------- ITEMS ---------- */
  createTiffinItem: (payload: any) => Promise<void>;
  createTiffinItemType: (payload: any) => Promise<void>;

  /* ---------- ORDERS ---------- */
  fetchOrders: (params: { branch_id: number }) => Promise<void>;
  fetchHistory: (params?: any) => Promise<void>;
  tiffinOrderDecision: (payload: any) => Promise<void>;
};

/* ================= STORE ================= */

export const useTiffinStore = create<TiffinStore>((set, get) => ({
  tiffins: [],
  orders: [],
  history: [],

  loading: false,
  error: null,

  /* ================= TIFFIN ================= */

  fetchTiffins: async (vendorId) => {
    try {
      set({ loading: true, error: null });
      const res = await tiffinApi.getTiffins(vendorId);
      set({ tiffins: res.data?.data || [], loading: false });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  createTiffin: async (payload) => {
    console.log("Creating tiffin with payload:", payload);
    try {
      const res = await tiffinApi.createTiffin(payload);
      console.log(res.data.message);
      set((state) => ({
        tiffins: [res.data, ...state.tiffins],
      }));
      return res.data;
    } catch (err: any) {
      set({ error: err.message });
    }
  },
  updateTiffin: async (id, payload) => {
    const prevTiffins = get().tiffins;

    try {
      set({ loading: true, error: null });
      const res = await tiffinApi.updateTiffin(id, payload);
      console.log(res.data.message);

      // ✅ Optimistic update
      set((state) => ({
        tiffins: state.tiffins.map((t) =>
          t.id === id ? { ...t, ...res.data } : t,
        ),
      }));
    } catch (err: any) {
      console.log("Error updating tiffin:", err);
      set({ tiffins: prevTiffins, error: err.message });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  deleteTiffin: async (id) => {
    const prevTiffins = get().tiffins;

    try {
      set({ loading: true, error: null });

      // ✅ optimistic remove
      set((state) => ({
        tiffins: state.tiffins.filter((t) => t.id !== id),
      }));

      await tiffinApi.deleteTiffin(id);
    } catch (err: any) {
      // 🔁 rollback
      set({ tiffins: prevTiffins, error: err.message });
      throw err;
    } finally {
      set({ loading: false });
    }
  },
  /* ================= ITEMS ================= */

  createTiffinItem: async (payload) => {
    try {
      await tiffinApi.createTiffinItem(payload);
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  createTiffinItemType: async (payload) => {
    try {
      const res = await tiffinApi.createTiffinItemType(payload);

      return res.data;
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  /* ================= ORDERS ================= */

  fetchOrders: async (params) => {
    try {
      set({ loading: true });

      const res = await tiffinApi.getSubscriptionOrders(params);

      set({ orders: res.data?.data || [], loading: false });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  fetchHistory: async (params?: {
    status?: string;
    page?: number;
    limit?: number;
    from_date?: string;
    to_date?: string;
  }) => {
    try {
      set({ loading: true });

      const res = await tiffinApi.getTiffinOrderHistory({
        status: params?.status,
        page: params?.page || 1,
        limit: params?.limit || 10,
        from_date: params?.from_date,
        to_date: params?.to_date,
      });

      set({ history: res.data?.data || [], loading: false });
    } catch (e) {
      console.log("fetchHistory error", e);
    } finally {
      set({ loading: false });
    }
  },

  tiffinOrderDecision: async (payload) => {
    try {
      await tiffinApi.tiffinOrderDecision(payload);

      // ✅ Optimistic update (same as catering)
      set((state) => ({
        orders: state.orders.map((o) =>
          o.order_id === payload.order_id
            ? { ...o, order_status: payload.status }
            : o,
        ),
      }));
    } catch (err: any) {
      set({ error: err.message });
    }
  },
}));
