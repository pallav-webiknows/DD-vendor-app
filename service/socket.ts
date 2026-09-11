import { io, Socket } from "socket.io-client";
import { useOrderStore } from "@/store/orderStore";
import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";

let socket: Socket | null = null;
let currentBranchId: number | null = null;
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
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;
export const connectVendorSocket = () => {
  if (socket?.connected) {
    console.log("🔄 Socket already connected:", socket.id);
    return socket;
  }
  const token = useAuthStore.getState().token;
  socket = io(`${API_BASE_URL}`, {
    auth: {
      token: token,
    },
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
    if (currentBranchId !== null) {
      joinBranch(currentBranchId);
    }
    const orders = useOrderStore.getState().orders;

    orders.forEach((order: any) => {
      joinOrder(order.orderId);
    });
  });

  socket.on("disconnect", (reason) => {
    console.log("🔴 Disconnected:", reason);
  });

  socket.on("connect_error", (err) => {
    console.log("❌ Connect Error:", err.message);
  });

  registerEvents();

  return socket;
};

export const disconnectSocket = () => {
  if (!socket) return;
  console.log("🔴 Disconnect Socket");
  socket.removeAllListeners();
  socket.disconnect();
  socket = null;
};

export const joinBranch = (branchId: number) => {
  currentBranchId = branchId;
  if (!socket?.connected) {
    console.log("Waiting for connection...");
    return;
  }
  socket.emit("joinBranch", { branchId }, (response) => {
    if (!response.success) {
      console.log(response.message);
      return;
    }
  });

  console.log("🏪 Joined Branch:", branchId);
};

export const joinOrder = (orderId: number) => {
  if (!socket?.connected) return;

  socket.emit("joinOrder", {
    orderId,
  });

  console.log("📦 Joined Order:", orderId);
};

export const joinGroup = (groupId: number) => {
  if (!socket?.connected) return;

  socket.emit("joinGroup", {
    groupId,
  });
};

const registerEvents = () => {
  if (!socket) return;

  socket.off("NEW_ORDER");

  socket.on("NEW_ORDER", (order) => {
    console.log("🆕 NEW_ORDER", order);

    useOrderStore.getState().upsertOrder(order);

    joinOrder(order.orderId);
  });

  socket.off("STATUS_UPDATE");

  socket.on("STATUS_UPDATE", (data) => {
    const store = useOrderStore.getState();

    const status = normalizeStatus(data.status);

    console.log("📦 STATUS_UPDATE", data.orderId, status);

    store.updateStatus(data.orderId, status);

    if (status === "delivered") {
      setTimeout(() => {
        store.removeOrder(data.orderId);
      }, 3000);
    }
  });

  socket.off("DELIVERY_ASSIGNED");

  socket.on("DELIVERY_ASSIGNED", (data) => {
    console.log("🚚 DELIVERY_ASSIGNED");

    useOrderStore.getState().updateOrderDelivery(data.orderId, data.delivery);
  });

  socket.off("REMOVE_ORDER");

  socket.on("REMOVE_ORDER", ({ orderId }) => {
    console.log("❌ REMOVE_ORDER", orderId);

    useOrderStore.getState().removeOrder(orderId);
  });
};
export const useSocketConnection = (branchId: string) => {
  useEffect(() => {
    connectVendorSocket();

    if (branchId) {
      joinBranch(Number(branchId));
    }
    return () => {
      disconnectSocket();
    };
  }, [branchId]);
};
