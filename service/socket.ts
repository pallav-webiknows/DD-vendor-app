import { io, Socket } from "socket.io-client";
import * as Notifications from "expo-notifications";
import * as Haptics from "expo-haptics";
import { useOrderStore } from "@/store/orderStore";

let socket: Socket | null = null;

export const connectVendorSocket = (vendorId: string) => {
  if (socket) return; // prevent multi connect

  socket = io(process.env.EXPO_BASE_URL, {
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
  });

  socket.on("connect", () => {
    console.log("🟢 Vendor socket connected");

    socket?.emit("register", {
      userId: Number(vendorId),
      userType: "vendor",
    });
  });
socket.onAny((event, ...args) => {
  console.log("📡 SOCKET EVENT RECEIVED:", event, args);
});
  /* ================= NEW ORDER ================= */

socket.on("order:new", async (order) => {
  const { addOrder } = useOrderStore.getState();
  addOrder(order); 
  playOrderSound();
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
});


  /* ================= STATUS UPDATE ================= */

  socket.on("order:status", (data) => {
    const { updateOrderStatus } = useOrderStore.getState();
    updateOrderStatus(data.order_id, data.status);
  });
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};


/* ================= SOUND ================= */

import { Audio } from "expo-av";

let sound: Audio.Sound | null = null;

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
