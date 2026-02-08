import { create } from "zustand";

/* ---------------- TYPES ---------------- */

export type Order = {
  id: number;
  total: number;
};

/* ---------------- STORE ---------------- */

type OrderStore = {
  orders: Order[];

  alertVisible: boolean;
  sheetOpen: boolean;

  addOrder: (order: Order) => void;
  openSheet: () => void;
  closeSheet: () => void;

  clearAlert: () => void;
  removeOrder: (id: number) => void;
  clearOrders: () => void;
};

export const useOrderStore = create<OrderStore>((set) => ({
  /* ---------------- state ---------------- */

  orders: [],
  alertVisible: false,
  sheetOpen: false,

  /* ---------------- actions ---------------- */

  // NEW ORDER ARRIVES
  addOrder: (order) =>
    set((state) => ({
      orders: [order, ...state.orders],
      alertVisible: true, // 🔊 triggers sound
    })),

  // open bottom sheet
  openSheet: () =>
    set({
      sheetOpen: true,
      alertVisible: false, // stop sound
    }),

  // close bottom sheet
  closeSheet: () =>
    set({
      sheetOpen: false,
    }),

  clearAlert: () =>
    set({
      alertVisible: false,
    }),

  // accept/reject
  removeOrder: (id) =>
    set((state) => ({
      orders: state.orders.filter((o) => o.id !== id),
    })),

  clearOrders: () =>
    set({
      orders: [],
    }),
}));
