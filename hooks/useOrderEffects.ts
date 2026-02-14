import { useEffect, useRef } from "react";
import { useOrderStore } from "@/store/orderStore";
import { preloadNotifications, triggerOrderAlert } from "@/service/orderEffects";
import * as Notifications from "expo-notifications";

export function useOrderEffects() {
  const orders = useOrderStore((s) => s.orders);
  const lastOrderId = useRef<string | null>(null);

  useEffect(() => {
    preloadNotifications();

    // Ensure notifications show in foreground
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  }, []);

  useEffect(() => {
    if (!orders.length) {
      lastOrderId.current = null;
      return;
    }

    const latest = orders[0]?.orderId;
    if (!latest) return;

    if (latest !== lastOrderId.current) {
      triggerOrderAlert(latest);
      lastOrderId.current = latest;
    }
  }, [orders]);
}
