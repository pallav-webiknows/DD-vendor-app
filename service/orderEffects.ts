import * as Device from "expo-device";

let isInitialized = false;

/* ============================= */
/* Lazy Load Modules */
/* ============================= */

async function loadModules() {
  const Notifications = await import("expo-notifications");
  const Haptics = await import("expo-haptics");
  return { Notifications, Haptics };
}

/* ============================= */
/* PRELOAD + CHANNEL SETUP */
/* ============================= */

export async function preloadNotifications() {
  if (!Device.isDevice) {
    console.log("❌ Not physical device");
    return;
  }

  try {
    const { Notifications } = await loadModules();

    if (isInitialized) return;

    // 🔔 Request permission
    const { status } = await Notifications.getPermissionsAsync();

    if (status !== "granted") {
      const request = await Notifications.requestPermissionsAsync();
      if (request.status !== "granted") {
        console.log("❌ Notification permission denied");
        return;
      }
    }

    // 📢 Android channel with custom sound
    await Notifications.setNotificationChannelAsync("orders-v2", {
      name: "Orders",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 300, 200, 300],
      sound: "orders", // 🔥 filename WITHOUT extension
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });

    isInitialized = true;
    console.log("✅ Notification channel ready");
  } catch (e) {
    console.log("❌ preload error", e);
  }
}

/* ============================= */
/* TRIGGER ORDER ALERT */
/* ============================= */

export async function triggerOrderAlert(orderId: string) {
  if (!Device.isDevice) return;

  try {
    const { Notifications, Haptics } = await loadModules();

    // 📳 Haptic
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // 🔔 Local notification (plays bundled orders.wav)
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "New Order 🍔",
        body: `Order #${orderId}`,
        sound: "orders.wav", // 🔥 extension required here
        priority: Notifications.AndroidNotificationPriority.MAX,
      },
      trigger: null,
    });

    console.log("🔥 Order alert triggered:", orderId);
  } catch (e) {
    console.log("❌ trigger error", e);
  }
}
