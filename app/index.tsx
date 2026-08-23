import { Redirect, router } from "expo-router";
import { useAuthStore } from "@/store/auth.store";
import { useOnboardingStore } from "@/store/onboarding.store";
import AppLoader from "@/components/common/AppLoader";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";

import { getApp } from "@react-native-firebase/app";
import FirebaseMessagingService from "@/service/pushNotificationService";
import { useNotificationStore } from "@/store/notificationStore";
import FCMTokenStorage from "@/utils/fcmTokenStorage";
import {
  getMessaging,
  setBackgroundMessageHandler,
} from "@react-native-firebase/messaging";
const messaging = getMessaging(getApp());
setBackgroundMessageHandler(messaging, async (remoteMessage) => {
  console.log("🌙 Background/Killed notification:", remoteMessage);
});

export default function Index() {
  const { token, user, profileLoading, authLoading, isAuthReady } =
    useAuthStore();
  const {
    selectedWorkingMode,
    getSelectedWorkingMode,
    workingModeLoading,
    selectedWorkingModeLoading,
    activeModeId,
    setActiveModeId,
  } = useOnboardingStore();
  const { updateFcmToken } = useNotificationStore();
  /* ---------------- LANGUAGE ---------------- */
  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);

  const [fcmInitialized, setFcmInitialized] = useState(false);
  useEffect(() => {
    (async () => {
      const lang = await SecureStore.getItemAsync("LANGUAGE");
      setHasLanguage(Boolean(lang));
      setLanguageChecked(true);
    })();
  }, []);
  /* ---------------- PREFETCH ONBOARDING DATA ---------------- */
  useEffect(() => {
    if (token && selectedWorkingMode.length === 0) {
      getSelectedWorkingMode();
    }
  }, [token, user?.onboarding_completed, selectedWorkingMode.length]);

  console.log(selectedWorkingMode);

  useEffect(() => {
    const modeIds = selectedWorkingMode?.[0]?.mode_id ?? [];

    if (
      user?.onboarding_completed === 1 &&
      modeIds.length === 1 &&
      activeModeId !== modeIds[0]
    ) {
      setActiveModeId(modeIds[0]);
    }
  }, [user?.onboarding_completed, selectedWorkingMode, activeModeId]);

  useEffect(() => {
    if (!token || fcmInitialized) {
      return;
    }

    let cancelled = false;

    let unsubscribeForeground: (() => void) | undefined;
    let unsubscribeNotificationOpened: (() => void) | undefined;
    let unsubscribeTokenRefresh: (() => void) | undefined;

    const setupFCM = async () => {
      try {
        console.log("🚀 Starting FCM setup...");

        /* -------------------------------------------------------------- */
        /* REQUEST NOTIFICATION PERMISSION                                */
        /* -------------------------------------------------------------- */

        const permission = await FirebaseMessagingService.requestPermission();

        if (!permission) {
          console.log("ℹ️ Notification permission not granted");

          if (!cancelled) {
            setFcmInitialized(true);
          }

          return;
        }

        console.log("✅ FCM permission granted");

        /* -------------------------------------------------------------- */
        /* GET FCM TOKEN                                                   */
        /* -------------------------------------------------------------- */

        const fcmToken = await FirebaseMessagingService.getFCMToken();

        if (!fcmToken) {
          console.log("⚠️ FCM token unavailable");

          if (!cancelled) {
            setFcmInitialized(true);
          }

          return;
        }

        console.log("✅ FCM token received");

        /* -------------------------------------------------------------- */
        /* SAVE TOKEN                                                      */
        /* -------------------------------------------------------------- */

        await FCMTokenStorage.saveToken(fcmToken);

        /* -------------------------------------------------------------- */
        /* UPDATE BACKEND                                                  */
        /* -------------------------------------------------------------- */

        try {
          await updateFcmToken({
            fcm_token: fcmToken,
          });

          console.log("✅ FCM token synced with backend");
        } catch (error) {
          /*
           * Backend token sync failure should NOT
           * prevent the app from opening.
           */
          console.log("⚠️ Failed to sync FCM token:", error);
        }

        /* -------------------------------------------------------------- */
        /* NOTIFICATION LISTENERS                                         */
        /* -------------------------------------------------------------- */

        if (!cancelled) {
          unsubscribeForeground = FirebaseMessagingService.listenForeground();

          unsubscribeNotificationOpened =
            FirebaseMessagingService.listenNotificationOpened();

          unsubscribeTokenRefresh =
            FirebaseMessagingService.listenTokenRefresh();

          await FirebaseMessagingService.checkInitialNotification();
        }

        if (!cancelled) {
          setFcmInitialized(true);
        }

        console.log("✅ FCM setup completed");
      } catch (error: any) {
        /*
         * VERY IMPORTANT:
         *
         * FCM is NOT a startup dependency.
         *
         * Even if Firebase/APNs fails,
         * the vendor must still enter the app.
         */
        console.log("⚠️ FCM setup failed:", error?.message || error);

        if (!cancelled) {
          setFcmInitialized(true);
        }
      }
    };

    setupFCM();

    return () => {
      cancelled = true;

      unsubscribeForeground?.();
      unsubscribeNotificationOpened?.();
      unsubscribeTokenRefresh?.();
    };
  }, [token, fcmInitialized, updateFcmToken]);
  /* ---------------- HARD GATE ---------------- */
  if (!languageChecked) {
    return <AppLoader label="Loading preferences..." />;
  }

  if (token && selectedWorkingMode.length === 0 && selectedWorkingModeLoading) {
    return <AppLoader label="Loading workspace..." />;
  }
  if (!isAuthReady()) {
    return (
      <AppLoader
        label={
          profileLoading ? "Getting your profile..." : "Preparing your app..."
        }
      />
    );
  }
  console.log(token);
  /* ---------------- LANGUAGE FLOW ---------------- */
  if (!hasLanguage) {
    return <Redirect href="/select-language-screen" />;
  }

  /* ---------------- AUTH FLOW ---------------- */
  if (!token) {
    return <Redirect href="/(auth)" />;
  }

  /* ---------------- TERMS ---------------- */
  if (!user || user.terms_accepted === 0) {
    return <Redirect href="/(auth)/termCondition" />;
  }

  /* ---------------- ONBOARDING DONE ---------------- */
  if (user.onboarding_completed === 1) {
    if (user.isAdminVerified === 0) {
      return <Redirect href="/(verifications)/verify-vendor" />;
    }
    const modeIds = selectedWorkingMode?.[0]?.mode_id ?? [];
    if (!modeIds.length) {
      return <AppLoader label="Loading workspace..." />;
    }
    if (modeIds.length === 1) {
      return <Redirect href="/(branch)" />;
    }
    if (modeIds.length > 1) {
      if (!activeModeId || !modeIds.includes(activeModeId)) {
        return <Redirect href="/(working-mode)" />;
      }

      return <Redirect href="/(branch)" />;
    }
  }

  /* ---------------- ONBOARDING IN PROGRESS ---------------- */
  if (
    token &&
    user?.onboarding_completed === 0 &&
    (workingModeLoading || selectedWorkingModeLoading)
  ) {
    return <AppLoader label="Preparing onboarding..." />;
  }

  if (!selectedWorkingMode || selectedWorkingMode.length === 0) {
    return <Redirect href="/(onboarding)/onboardStep1" />;
  }

  return <Redirect href="/(onboarding)/onboardStep2" />;
}
