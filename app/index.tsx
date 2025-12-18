// import { Redirect } from "expo-router";

// export default function Index() {
//   return <Redirect href="/(tabs)" />;
// }


// import { useAuthStore } from "@/store/auth.store"; // Zustand / Context
// import { Redirect } from "expo-router";

// export default function Index() {
// const { token, status, onboardingStep } = useAuthStore();

//   // Not logged in
//   if (!token) {
//     return <Redirect href="/(auth)" />;
//   }

//   // Logged in but onboarding not done
//   if (status === "AUTHENTICATED" || status === "ONBOARDING") {
//     return <Redirect href="/(onboarding)" />;
//   }

//   // Submitted but not approved
//   if (status === "UNDER_VERIFICATION") {
//     return <Redirect href="/(verification)" />;
//   }

//   // Approved vendor
//   if (status === "APPROVED") {
//     return <Redirect href="/(tabs)" />;
//   }

//   return null;
// }


import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { useAuthStore } from '@/store/auth.store';
import GradientSplash from '@/components/layout/CustomSplashScreen';

export default function Index() {
  const { token, status, hydrated } = useAuthStore();

  useEffect(() => {
    if (hydrated) {
      SplashScreen.hideAsync();
    }
  }, [hydrated]);

  // 🔥 Show splash until Zustand is ready
  if (!hydrated) {
    return <GradientSplash />;
  }

  // Not logged in
  if (!token) {
    return <Redirect href="/(auth)" />;
  }

  // Logged in but onboarding not done
  if (status === 'AUTHENTICATED' || status === 'ONBOARDING') {
    return <Redirect href="/(onboarding)" />;
  }

  // Submitted but not approved
  if (status === 'UNDER_VERIFICATION') {
    return <Redirect href="/(verification)" />;
  }

  // Approved vendor
  if (status === 'APPROVED') {
    return <Redirect href="/(tabs)" />;
  }

  return null;
}
