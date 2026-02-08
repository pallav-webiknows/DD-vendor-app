import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
// import { savePushToken } from "../api/pushApi";
export async function registerForPushNotifications() {
  if (!Device.isDevice) {
    console.log("Must use physical device");
    return null;
  }

  // Create channel first for Android 13+
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  console.log("Requesting permissions...");
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  console.log("Existing status:", existingStatus);

  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    console.log("New status:", status);
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("Permission denied");
    return null;
  }

  try {
    console.log("Fetching FCM token...");
    const tokenResponse = await Notifications.getDevicePushTokenAsync();
    const fcmToken = tokenResponse.data;
    console.log("FCM Token:", fcmToken);
    return fcmToken;
  } catch (error) {
    console.error("Token error:", error);
    return null;
  }
}
