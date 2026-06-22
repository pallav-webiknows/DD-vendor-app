import { Redirect, router } from "expo-router";
import { useAuthStore } from "@/store/auth.store";
import { useOnboardingStore } from "@/store/onboarding.store";
import AppLoader from "@/components/common/AppLoader";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { connectVendorSocket } from "@/service/socket";
import { getBranch } from "@/utils/storage";
// import { getApp } from "@react-native-firebase/app";
// import FirebaseMessagingService from "@/service/pushNotificationService";
// import { useNotificationStore } from "@/store/notificationStore";
// import FCMTokenStorage from "@/utils/fcmTokenStorage";
// import {
//   getMessaging,
//   setBackgroundMessageHandler,
// } from "@react-native-firebase/messaging";

// const messaging = getMessaging(getApp());

// // Background/Killed state handler
// setBackgroundMessageHandler(messaging, async (remoteMessage) => {
//   console.log("🌙 Background/Killed notification:", remoteMessage);
// });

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
  // const { updateFcmToken } = useNotificationStore();
  /* ---------------- LANGUAGE ---------------- */
  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);
  const [branchId, setBranchId] = useState<number | null>(null);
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
  const vendorId = user?.id;

  useEffect(() => {
    const loadBranch = async () => {
      const saved = await getBranch();

      if (saved?.id) {
        setBranchId(saved.id);
      }
    };

    loadBranch();
  }, []);
  console.log(selectedWorkingMode);
  /* connect socket ONLY when both exist */
  useEffect(() => {
    if (!vendorId || !branchId) return;
    connectVendorSocket(String(vendorId), String(branchId));
  }, [vendorId, branchId]);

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

  // useEffect(() => {
  //   if (!token) return;

  //   const setupFCM = async () => {
  //     console.log("🚀 Setting up FCM after login");
  //     if (fcmInitialized) return; // 👈 move inside

  //     const permission = await FirebaseMessagingService.requestPermission();

  //     if (!permission) {
  //       console.log("❌ Notification permission denied");
  //       return;
  //     }

  //     const fcmToken = await FirebaseMessagingService.getFCMToken();

  //     if (!fcmToken) return;
  //     console.log;
  //     const storedToken = await FCMTokenStorage.getToken();

  //     if (!storedToken || storedToken !== fcmToken) {
  //       await updateFcmToken({ fcm_token: fcmToken });
  //     } else {
  //       // 🔥 ALSO SEND if user just logged in
  //       await updateFcmToken({ fcm_token: fcmToken });
  //     }

  //     FirebaseMessagingService.listenForeground();
  //     FirebaseMessagingService.listenNotificationOpened();
  //     FirebaseMessagingService.listenTokenRefresh();
  //     FirebaseMessagingService.checkInitialNotification();

  //     setFcmInitialized(true); // ✅ prevent re-run
  //   };

  //   setupFCM();
  // }, [token, fcmInitialized]);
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
    console.log("modeIds", modeIds);
    console.log("activeModeId", activeModeId);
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
