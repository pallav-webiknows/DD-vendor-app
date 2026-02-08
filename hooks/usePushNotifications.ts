import { useEffect } from "react";
import { registerForPushNotifications } from "@/service/pushNotification/registerPush";
import { setupNotificationListeners } from "@/service/pushNotification/listner";

export function usePushNotifications() {
  useEffect(() => {
    registerForPushNotifications();
    setupNotificationListeners();
  }, []);
}
