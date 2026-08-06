import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { useRouter } from "expo-router";
import { ms } from "react-native-size-matters";

import GradientScreen from "@/components/layout/ScreenLayout";
import {
  Colors,
  fontStyle,
  Radius,
  Shadows,
  Spacing,
  Typography,
} from "@/theme";

import { useAuthStore } from "@/store/auth.store";
import { useOnboardingStore } from "@/store/onboarding.store";

const ApprovalPendingScreen = () => {
  const router = useRouter();

  const { user, fetchVendorProfile } = useAuthStore();

  const { getSelectedWorkingMode, setActiveModeId } = useOnboardingStore();

  const [navigating, setNavigating] = useState(false);

  // Poll profile every 5 seconds until approved
  useEffect(() => {
    if (user?.isAdminVerified === 1) return;

    const interval = setInterval(() => {
      fetchVendorProfile();
    }, 5000);

    return () => clearInterval(interval);
  }, [user?.isAdminVerified, fetchVendorProfile]);

  // Navigate after approval
  useEffect(() => {
    if (user?.isAdminVerified !== 1 || navigating) return;

    setNavigating(true);

    const goNext = async () => {
      try {
        // Refresh latest profile & working modes
        await fetchVendorProfile();
        await getSelectedWorkingMode();

        const rawModeId =
          useOnboardingStore.getState().selectedWorkingMode?.[0]?.mode_id;

        const modeIds = Array.isArray(rawModeId)
          ? rawModeId
          : rawModeId != null
            ? [rawModeId]
            : [];

        if (modeIds.length === 1) {
          setActiveModeId(modeIds[0]);
          router.replace("/(branch)");
          return;
        }

        if (modeIds.length > 1) {
          router.replace("/(working-mode)");
          return;
        }

        // No working mode found
        router.replace("/(onboarding)/onboardStep1");
      } catch (error) {
        console.error("Navigation after approval failed:", error);
        setNavigating(false);
      }
    };

    goNext();
  }, [
    user?.isAdminVerified,
    navigating,
    fetchVendorProfile,
    getSelectedWorkingMode,
    setActiveModeId,
    router,
  ]);

  return (
    <GradientScreen>
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.logoCircle}>
            <Image
              source={require("../../assets/png/app-logo.png")}
              style={styles.logo}
            />
          </View>

          <Text allowFontScaling={false} style={styles.message}>
            {user?.isAdminVerified === 1
              ? "🎉 Your account has been approved!\nRedirecting..."
              : "Please wait while we verify your details.\nThis usually takes 48 hours."}
          </Text>
        </View>
      </View>
    </GradientScreen>
  );
};

export default ApprovalPendingScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  logo: {
    width: ms(100),
    height: ms(100),
  },
  card: {
    backgroundColor: Colors.textLight,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    ...Shadows.lg,
  },
  logoCircle: {
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
    borderRadius: Radius.round,
  },
  message: {
    textAlign: "center",
    fontSize: Typography.body,
    color: Colors.textDark,
    fontFamily: fontStyle.regular,
    lineHeight: Typography.h1,
  },
});
