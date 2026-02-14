import { create } from "zustand";

/* ================= TYPES (match backend EXACTLY) ================= */

export type OrderItem = {
  id: string;
  name: string;
  qty: number;
  price: number;
  type: "veg" | "nonveg";
};

export type Order = {
  orderId: string;
  branchId: number; // 🔥 IMPORTANT
  status: string;

  customerName: string;
  formattedTime: string;

  payment: {
    total: number;
    paid: boolean;
    mode: string;
  };

  instructions?: string | null;
  items: OrderItem[];
};

type OrderStore = {
  orders: Order[];
  alertVisible: boolean;
  sheetOpen: boolean;

  addOrder: (order: Order) => void;
  updateOrderStatus: (id: string, status: string) => void;
  removeOrder: (id: string) => void;

  openSheet: () => void;
  closeSheet: () => void;
};

export const useOrderStore = create<OrderStore>((set, get) => ({
  orders: [],
  alertVisible: false,
  sheetOpen: false,

  addOrder: (order) =>
    set((state) => {
      const exists = state.orders.some((o) => o.orderId === order.orderId);
      if (exists) return state;

      return {
        orders: [order, ...state.orders],
        alertVisible: true,
      };
    }),

  updateOrderStatus: (id, status) =>
    set((state) => {
      const updatedOrders = state.orders.map((o) =>
        o.orderId === id ? { ...o, status } : o,
      );

      return { orders: updatedOrders };
    }),

  removeOrder: (id) =>
    set((state) => {
      const updated = state.orders.filter((o) => o.orderId !== id);

      return {
        orders: updated,
        alertVisible: updated.length > 0,
        sheetOpen: updated.length > 0,
      };
    }),

  openSheet: () =>
    set({
      sheetOpen: true,
      alertVisible: false, // 🔥 hide alert when sheet opens
    }),

  closeSheet: () => set({ sheetOpen: false }),
}));
