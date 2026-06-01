import { io, Socket } from "socket.io-client";

import { useOrderStore } from "@/store/orderStore";
import { useEffect } from "react";
import { ENV } from "@/constants/env";

let socket: Socket | null = null;
const normalizeStatus = (status: string) => {
  switch (status) {
    case "PLACED":
      return "pending";
    case "ACCEPTED":
      return "preparing";
    case "READY":
      return "ready";
    case "PICKED_UP":
      return "picked_up";
    case "DELIVERED":
      return "delivered";
    default:
      return status;
  }
};

export const connectVendorSocket = (vendorId: string, branchId: string) => {
  if (socket?.connected) {
    console.log("🔄 Socket already connected:", socket.id);
    return socket;
  }
  socket = io("https://dd-backend.webiknows.cloud", {
    transports: ["websocket", "polling"], // ✅ BOTH transports
    upgrade: true,
    timeout: 15000,
    path: "/socket.io/",
    secure: true,
    reconnection: true,
    reconnectionAttempts: Infinity, // ✅ Don't spam infinite
    reconnectionDelay: 1000,
    randomizationFactor: 0.5,
    forceNew: false,
  });

  /* ================= CONNECT ================= */

  socket.on("connect", () => {
    console.log("🟢 Connected:", socket?.id);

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

    // 🔥 Rejoin all active orders (important for reconnect)
    const orders = useOrderStore.getState().orders;
    orders.forEach((order: any) => {
      socket?.emit("joinOrder", { orderId: order.orderId });
    });
  });

  socket.on("disconnect", () => {
    console.log("🔴 Vendor socket disconnected");
  });
  socket.on("connect_error", (err) => {
    console.log("❌ Connect error:", err.message);
  });

  socket.on("error", (err) => {
    console.log("❌ Socket error:", err);
  });

  socket.on("NEW_ORDER", async (order) => {
    console.log("🆕 New order received", order);
    useOrderStore.getState().upsertOrder(order);
    socket?.emit("joinOrder", { orderId: order.orderId });
  });

  socket.off("DELIVERY_ASSIGNED");
  socket.on("DELIVERY_ASSIGNED", (data) => {
    console.log("🛵 Delivery assigned:", data);

    useOrderStore.getState().updateOrderDelivery(data.orderId, data.delivery);
  });

  socket.off("STATUS_UPDATE");
  socket.on("STATUS_UPDATE", (data) => {
    const { orderId, status } = data;

    const store = useOrderStore.getState();

    const normalizedStatus = normalizeStatus(status);

    console.log("📦 Status update:", orderId, normalizedStatus);

    store.updateStatus(orderId, normalizedStatus);

    // auto remove delivered orders after delay
    if (normalizedStatus === "delivered") {
      setTimeout(() => {
        store.removeOrder(orderId);
      }, 3000);
    }
  });

  return socket;
};

export const disconnectVendorSocket = () => {
  console.log("🔴 Disconnecting vendor socket...");

  socket?.off("NEW_ORDER");
  socket?.off("STATUS_UPDATE");
  socket?.off("DELIVERY_ASSIGNED");

  socket?.disconnect();
  socket = null;
};

export const useSocketConnection = (vendorId: string, branchId: string) => {
  useEffect(() => {
    const sock = connectVendorSocket(vendorId, branchId);
    return () => disconnectVendorSocket();
  }, [vendorId, branchId]);
};
