import { io, Socket } from "socket.io-client";
import * as Notifications from "expo-notifications";
import * as Haptics from "expo-haptics";
import { useOrderStore } from "@/store/orderStore";
import { Audio } from "expo-av";

let socket: Socket | null = null;
let sound: Audio.Sound | null = null;

/* =================================================
   CONNECT
================================================= */

export const connectVendorSocket = (
  vendorId: string,
  branchId: string
) => {
  if (socket?.connected) return;

  socket = io("http://192.168.0.123:3001", {
    transports: ["websocket"],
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

  console.log("📍 Joining vendor:", vendorNumber);
  console.log("📍 Joining branch:", branchNumber);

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

  /* ================= DEBUG ================= */

  socket.onAny((event, ...args) => {
    console.log("📡 SOCKET EVENT:", event, args);
  });

  /* =================================================
     🔥 NEW ORDER (most important)
  ================================================= */

  socket.on("NEW_ORDER", async (order) => {
    console.log("🆕 New order received", order);

    const { addOrder } = useOrderStore.getState();

    addOrder(order);

    await playOrderSound();
    Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success
    );

    Notifications.scheduleNotificationAsync({
      content: {
        title: "New Order Received 🍔",
        body: `Order #${order.orderId}`,
      },
      trigger: null,
    });
  });

  /* =================================================
     🔥 STATUS UPDATE
  ================================================= */

  socket.on("STATUS_UPDATE", (data) => {
    console.log("📦 Status update", data);

    const { updateOrderStatus } = useOrderStore.getState();

    updateOrderStatus(data.orderId, data.status);
  });
};

/* =================================================
   DISCONNECT
================================================= */

export const disconnectVendorSocket = () => {
  socket?.removeAllListeners();
  socket?.disconnect();
  socket = null;
};

/* =================================================
   SOUND
================================================= */

async function playOrderSound() {
  try {
    if (!sound) {
      const { sound: s } = await Audio.Sound.createAsync(
        require("../assets/audio/orders.mp3")
      );
      sound = s;
    }
    await sound.replayAsync();
  } catch (e) {
    console.log(e);
  }
}
