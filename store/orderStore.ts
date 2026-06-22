import { create } from "zustand";

/* ================= TYPES ================= */

export type Delivery = {
  id: number;
  name: string;
  phone: string;
  vehicle?: {
    licencePlate: string;
    model: string;
  };
};
export type OrderItem = {
  id: string;
  name: string;
  qty: number;
  price: number;
  type: "veg" | "nonveg";
};

export type Order = {
  createdAt: string | null | undefined;
  orderId: string;
  branchId: number;
  status: string;
  decisionAt?: string | null;
  preparationTime?: any | null;
  customerName: string;
  formattedTime: string;

  payment: {
    total: number;
    paid: boolean;
    mode: string;
  };
  deliveryAgentDetails?: Delivery | null;
  instructions?: string | null;
  items: OrderItem[];
};

/* ================= STORE ================= */

type OrderStore = {
  orders: Order[];

  sheetOpen: boolean;

  /* ---------- Data Actions ---------- */

  hydrateOrders: (orders: Order[]) => void;
  upsertOrder: (order: Order) => void;
  updateStatus: (id: string, status: string, extra?: Partial<Order>) => void;
  removeOrder: (id: string) => void;
  clearAll: () => void;

  /* ---------- UI Actions ---------- */
  updateOrderDelivery: (id: string, delivery: Delivery) => void;
  openSheet: () => void;
  closeSheet: () => void;
};

export const useOrderStore = create<OrderStore>((set, get) => ({
  orders: [],

  sheetOpen: false,

  /* ================= HYDRATE (API MERGE) ================= */
  hydrateOrders: (incomingOrders) =>
    set((state) => {
      const merged = [...state.orders];

      incomingOrders.forEach((incoming) => {
        const index = merged.findIndex((o) => o.orderId === incoming.orderId);

        if (index >= 0) {
          // Preserve latest local status if it's different
          merged[index] = {
            ...merged[index],
            ...incoming,
          };
        } else {
          merged.push(incoming);
        }
      });

      return { orders: merged };
    }),

  /* ================= UPSERT (SOCKET) ================= */
  upsertOrder: (order) =>
    set((state) => {
      const index = state.orders.findIndex((o) => o.orderId === order.orderId);

      if (index >= 0) {
        const updated = [...state.orders];
        updated[index] = order;
        return { orders: updated };
      }

      return { orders: [order, ...state.orders] };
    }),

  /* ================= STATUS UPDATE ================= */
  updateStatus: (id, status, extra = {}) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.orderId === id
          ? {
              ...o,
              status,
              ...extra,
            }
          : o,
      ),
    })),
  updateOrderDelivery: (id, delivery) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.orderId === id
          ? {
              ...o,
              deliveryAgentDetails: delivery,
            }
          : o,
      ),
    })),
  /* ================= REMOVE (DELIVERED / CANCELLED) ================= */
  removeOrder: (id) =>
    set((state) => ({
      orders: state.orders.filter((o) => o.orderId !== id),
    })),

  clearAll: () => set({ orders: [] }),

  /* ================= SHEET CONTROL ================= */
  openSheet: () => set({ sheetOpen: true }),

  closeSheet: () => set({ sheetOpen: false }),
}));
