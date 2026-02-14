import { getApp } from "@react-native-firebase/app";
import {
  getMessaging,
  getToken,
  requestPermission,
  onMessage,
  AuthorizationStatus,
} from "@react-native-firebase/messaging";

const app = getApp();
const messaging = getMessaging(app);

export async function requestUserPermission() {
  const authStatus = await requestPermission(messaging);

  const enabled =
    authStatus === AuthorizationStatus.AUTHORIZED ||
    authStatus === AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    console.log("Permission granted");
  }
}

export async function getFcmToken() {
  const token = await getToken(messaging);
  console.log("FCM TOKEN:", token);
  return token;
}

export function listenForegroundMessages() {
  return onMessage(messaging, async (remoteMessage) => {
    console.log("Foreground message:", remoteMessage);
  });
}
