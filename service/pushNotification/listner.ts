import * as Notifications from "expo-notifications";

export function setupNotificationListeners() {
  // foreground
  Notifications.addNotificationReceivedListener((notification) => {
    console.log("Foreground notification:", notification);
  });

  // user tapped notification
  Notifications.addNotificationResponseReceivedListener((response) => {
    console.log("User tapped:", response);

    const data = response.notification.request.content.data;

    // navigate using your router
    // router.push(data.screen)
  });
}
