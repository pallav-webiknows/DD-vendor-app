import { io, Socket } from "socket.io-client";

import { useOrderStore } from "@/store/orderStore";

let socket: Socket | null = null;

export const connectVendorSocket = (vendorId: string, branchId: string) => {
  if (socket?.connected) return;

  socket = io("https://dd-backend.webiknows.cloud", {
 transports: ["polling", "websocket"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    forceNew: true,
  });

  /* ================= CONNECT ================= */

  socket.on("connect", () => {
    console.log("🟢 Vendor socket connected");
    const vendorNumber = Number(vendorId);
    const branchNumber = Number(branchId);
    socket?.emit("register", {
      userId: vendorNumber,
      role: "vendor",
    });

    if (!branchNumber) {
      console.warn("❌ Invalid branchId");
      return;
    }

    socket?.emit("joinBranch", {
      branchId: branchNumber,
    });
  });

  socket.on("disconnect", () => {
    console.log("🔴 Vendor socket disconnected");
  });

  socket.on("NEW_ORDER", async (order) => {
    console.log("🆕 New order received", order);
    // useOrderStore.getState().addOrder(order);
     useOrderStore.getState().upsertOrder(order);
  });

  socket.on("STATUS_UPDATE", (order) => {
    // useOrderStore.getState().updateOrderStatus(orderId, status);
     useOrderStore.getState().upsertOrder(order);
  });

  socket.on("DELIVERY_ASSIGNED", (data) => {
  console.log("Delivery Assigned:", data);

  // useOrderStore.getState().updateOrder({
  //   orderId: data.orderId,
  //   status: data.status,
  //   delivery: data.delivery,
  // });
});

};


export const disconnectVendorSocket = () => {
  socket?.removeAllListeners();
  socket?.disconnect();
  socket = null;
};
