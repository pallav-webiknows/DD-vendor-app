import { create } from "zustand";

/* =====================================================
   TYPES (match backend payload)
===================================================== */

export type OrderItem = {
  title: string;
  qty: number;
  price: number;
  total: number;
};

export type Order = {
  order_id: number;
  order_number: string;

  customer_name: string;
  customer_phone: string;

  address: string;

  items: OrderItem[];

  total_payment: number;

  payment_mode: string;
  payment_status: string;

  status: string; // pending | accepted | preparing | ready | delivered
  created_at: string;
};

/* =====================================================
   STORE
===================================================== */

type OrderStore = {
  orders: Order[];

  alertVisible: boolean;
  sheetOpen: boolean;

  /* actions */
  addOrder: (order: Order) => void;
  updateOrderStatus: (orderId: number, status: string) => void;
  removeOrder: (orderId: number) => void;

  openSheet: () => void;
  closeSheet: () => void;

  clearAlert: () => void;
  clearOrders: () => void;
};

export const useOrderStore = create<OrderStore>((set, get) => ({
  /* ================= state ================= */

  orders: [],
  alertVisible: false,
  sheetOpen: false,

  /* ================= actions ================= */

  /* ---------- NEW ORDER ---------- */
  addOrder: (order) =>
    set((state) => {
      // prevent duplicates (important)
      const exists = state.orders.find(
        (o) => o.order_id === order.order_id
      );

      if (exists) return state;

      return {
        orders: [order, ...state.orders],
        alertVisible: true,
      };
    }),

  /* ---------- STATUS UPDATE ---------- */
  updateOrderStatus: (orderId, status) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.order_id === orderId ? { ...o, status } : o
      ),
    })),

  /* ---------- ACCEPT / REJECT ---------- */
  removeOrder: (orderId) =>
    set((state) => ({
      orders: state.orders.filter((o) => o.order_id !== orderId),
    })),

  /* ---------- UI ---------- */

  openSheet: () =>
    set({
      sheetOpen: true,
      alertVisible: false,
    }),

  closeSheet: () =>
    set({
      sheetOpen: false,
    }),

  clearAlert: () =>
    set({
      alertVisible: false,
    }),

  clearOrders: () =>
    set({
      orders: [],
    }),
}));
