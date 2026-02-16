// import { create } from "zustand";
// import {
//   playOrderSound,
//   stopOrderSound,
// } from "@/service/orderSound";

// /* ================= TYPES (match backend EXACTLY) ================= */

// export type OrderItem = {
//   id: string;
//   name: string;
//   qty: number;
//   price: number;
//   type: "veg" | "nonveg";
// };

// export type Order = {
//   orderId: string;
//   branchId: number; // 🔥 IMPORTANT
//   status: string;

//   customerName: string;
//   formattedTime: string;

//   payment: {
//     total: number;
//     paid: boolean;
//     mode: string;
//   };

//   instructions?: string | null;
//   items: OrderItem[];
// };

// type OrderStore = {
//   orders: Order[];
//   alertVisible: boolean;
//   sheetOpen: boolean;

//   addOrder: (order: Order) => void;
//   updateOrderStatus: (id: string, status: string) => void;
//   removeOrder: (id: string) => void;

//   openSheet: () => void;
//   closeSheet: () => void;
// };

// export const useOrderStore = create<OrderStore>((set, get) => ({
//   orders: [],
//   alertVisible: false,
//   sheetOpen: false,

//   addOrder: (order) =>
//     set((state) => {
//       const exists = state.orders.some((o) => o.orderId === order.orderId);
//       if (exists) return state;
// if (state.orders.length === 0) {
//   playOrderSound();

//   setTimeout(() => {
//     const currentOrders = get().orders;
//     if (currentOrders.length > 0) {
//       stopOrderSound();
//     }
//   }, 15000); // 15 sec timeout
// }

//       return {
//         orders: [order, ...state.orders],
//         alertVisible: true,
//       };
//     }),

//   updateOrderStatus: (id, status) =>
//     set((state) => {
//       const updatedOrders = state.orders.map((o) =>
//         o.orderId === id ? { ...o, status } : o,
//       );

//       return { orders: updatedOrders };
//     }),

// removeOrder: (id) =>
//   set((state) => {
//     const updated = state.orders.filter((o) => o.orderId !== id);

//     if (updated.length === 0) {
//       stopOrderSound();
//     }

//     return {
//       orders: updated,
//       alertVisible: updated.length > 0,
//       sheetOpen: updated.length > 0,
//     };
//   }),


//   openSheet: () =>{
//  stopOrderSound();
//     set({
//       sheetOpen: true,
//       alertVisible: false, 
//     });
//   },
    
//   closeSheet: () => set({ sheetOpen: false }),
// }));






import { create } from "zustand";

/* ================= TYPES ================= */

export type OrderItem = {
  id: string;
  name: string;
  qty: number;
  price: number;
  type: "veg" | "nonveg";
};

export type Order = {
  orderId: string;
  branchId: number;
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

/* ================= STORE ================= */

type OrderStore = {
  orders: Order[];

  sheetOpen: boolean;

  /* ---------- Data Actions ---------- */

  hydrateOrders: (orders: Order[]) => void;
  upsertOrder: (order: Order) => void;
  updateStatus: (id: string, status: string) => void;
  removeOrder: (id: string) => void;
  clearAll: () => void;

  /* ---------- UI Actions ---------- */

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
      const index = merged.findIndex(
        (o) => o.orderId === incoming.orderId
      );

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
      const index = state.orders.findIndex(
        (o) => o.orderId === order.orderId
      );

      if (index >= 0) {
        const updated = [...state.orders];
        updated[index] = order;
        return { orders: updated };
      }

      return { orders: [order, ...state.orders] };
    }),

  /* ================= STATUS UPDATE ================= */
  updateStatus: (id, status) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.orderId === id ? { ...o, status } : o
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
