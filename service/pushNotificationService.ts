import { Platform, PermissionsAndroid } from "react-native";

import { getApp } from "@react-native-firebase/app";

import FCMTokenStorage from "@/utils/fcmTokenStorage";

import {
  getMessaging,
  requestPermission,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  getInitialNotification,
  onTokenRefresh,
  AuthorizationStatus,
  registerDeviceForRemoteMessages,
  isDeviceRegisteredForRemoteMessages,
} from "@react-native-firebase/messaging";

import Toast from "react-native-toast-message";
import logo from "../assets/images/adaptive-icon.png";
class FirebaseMessagingService {
  private messaging = getMessaging(getApp());

  /* ---------------------------------------------------------------------- */
  /* REGISTER DEVICE FOR REMOTE MESSAGES                                   */
  /* ---------------------------------------------------------------------- */

  async registerForRemoteMessages(): Promise<boolean> {
    try {
      const alreadyRegistered = await isDeviceRegisteredForRemoteMessages(
        this.messaging,
      );

      if (alreadyRegistered) {
        console.log("✅ Device already registered for remote messages");

        return true;
      }

      await registerDeviceForRemoteMessages(this.messaging);

      console.log("📲 Device registered for remote messages");

      return true;
    } catch (error) {
      console.error("❌ Remote message registration failed:", error);

      return false;
    }
  }

  /* ---------------------------------------------------------------------- */
  /* REQUEST NOTIFICATION PERMISSION                                        */
  /* ---------------------------------------------------------------------- */

  async requestPermission(): Promise<boolean> {
    try {
      /* ------------------------------------------------------------------ */
      /* ANDROID 13+                                                        */
      /* ------------------------------------------------------------------ */

      if (Platform.OS === "android" && Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log("❌ Android notification permission denied");

          return false;
        }

        console.log("✅ Android notification permission granted");

        /*
         * Android doesn't need the same APNs
         * registration flow as iOS.
         */
        return true;
      }

      /* ------------------------------------------------------------------ */
      /* IOS                                                                 */
      /* ------------------------------------------------------------------ */

      const authStatus = await requestPermission(this.messaging);

      const enabled =
        authStatus === AuthorizationStatus.AUTHORIZED ||
        authStatus === AuthorizationStatus.PROVISIONAL;

      console.log("🔔 iOS notification authorization:", authStatus);

      if (!enabled) {
        console.log("❌ iOS notification permission denied");

        return false;
      }

      console.log("✅ iOS notification permission granted");

      /*
       * Explicitly register the device with APNs
       * before attempting to retrieve FCM token.
       */
      const registered = await this.registerForRemoteMessages();

      if (!registered) {
        console.log("❌ iOS remote message registration failed");

        return false;
      }

      return true;
    } catch (error) {
      console.error("❌ FCM permission error:", error);

      return false;
    }
  }

  /* ---------------------------------------------------------------------- */
  /* GET FCM TOKEN                                                          */
  /* ---------------------------------------------------------------------- */

  async getFCMToken(): Promise<string | null> {
    try {
      console.log("🔄 Preparing FCM token...");

      /*
       * IMPORTANT:
       *
       * Always make sure the device is registered
       * before calling getToken().
       *
       * This protects against:
       *
       * messaging/unregistered
       */
      if (Platform.OS === "ios") {
        const registered = await this.registerForRemoteMessages();

        if (!registered) {
          console.log(
            "❌ Cannot fetch FCM token because device is not registered",
          );

          return null;
        }
      }

      console.log("🔄 Fetching FCM token...");

      const token = await getToken(this.messaging);

      if (!token) {
        console.log("⚠️ FCM returned an empty token");

        return null;
      }

      console.log("✅ FCM token received");

      /*
       * Save token locally.
       */
      await FCMTokenStorage.saveToken(token);

      console.log("📦 FCM token stored locally");

      return token;
    } catch (error: any) {
      console.error("❌ FCM Token error:", error?.message || error);

      return null;
    }
  }

  /* ---------------------------------------------------------------------- */
  /* FOREGROUND MESSAGE                                                    */
  /* ---------------------------------------------------------------------- */

  listenForeground() {
    return onMessage(this.messaging, async (remoteMessage) => {
      console.log(
        "📩 Foreground message:",
        JSON.stringify(remoteMessage, null, 2),
      );

      const title =
        remoteMessage?.notification?.title ||
        remoteMessage?.data?.title ||
        "New notification";

      const body =
        remoteMessage?.notification?.body || remoteMessage?.data?.body || "";

      Toast.show({
        type: "success",
        text1: `${title}`,
        text2: `${body}`,
        props: {
          imageSource: logo,
        },
      });
    });
  }

  /* ---------------------------------------------------------------------- */
  /* BACKGROUND NOTIFICATION OPEN                                          */
  /* ---------------------------------------------------------------------- */

  listenNotificationOpened() {
    return onNotificationOpenedApp(this.messaging, (remoteMessage) => {
      console.log(
        "📬 Opened from background:",
        JSON.stringify(remoteMessage, null, 2),
      );

      /*
       * Later:
       *
       * const orderId =
       *   remoteMessage?.data?.order_id;
       *
       * router.push(...)
       */
    });
  }

  /* ---------------------------------------------------------------------- */
  /* QUIT / KILLED STATE                                                   */
  /* ---------------------------------------------------------------------- */

  async checkInitialNotification() {
    try {
      const remoteMessage = await getInitialNotification(this.messaging);

      if (!remoteMessage) {
        return;
      }

      console.log(
        "🚀 Opened from quit state:",
        JSON.stringify(remoteMessage, null, 2),
      );

      /*
       * Later:
       * handle notification navigation here.
       */
    } catch (error) {
      console.log("❌ Initial notification error:", error);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* TOKEN REFRESH                                                         */
  /* ---------------------------------------------------------------------- */

  listenTokenRefresh() {
    return onTokenRefresh(this.messaging, async (token) => {
      try {
        console.log("🔄 FCM token refreshed");

        await FCMTokenStorage.saveToken(token);

        console.log("📦 Refreshed token stored locally");

        /*
         * Update backend.
         *
         * We keep this here because the token
         * can change without the user logging in
         * again.
         */
        const { updateFcmToken } =
          require("@/store/notificationStore").useNotificationStore.getState();

        await updateFcmToken({
          fcm_token: token,
        });

        console.log("✅ Refreshed FCM token synced with backend");
      } catch (error) {
        console.log("❌ Failed to update refreshed FCM token:", error);
      }
    });
  }
}

export default new FirebaseMessagingService();
