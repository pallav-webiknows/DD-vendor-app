import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors, fontStyle, Radius, Shadows, Spacing, Typography } from "@/theme";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "expo-router";
import { ms } from "react-native-size-matters";

const ApprovalPendingScreen = () => {
  const router = useRouter();
  const { user, fetchVendorProfile } = useAuthStore();

  const [approved, setApproved] = useState(false);

  useEffect(() => {
    if (approved) return;

    const interval = setInterval(fetchVendorProfile, 5000);
    return () => clearInterval(interval);
  }, [approved]);

  useEffect(() => {
    if (!approved && user?.isAdminVerified === 1) {
      setApproved(true);

      const timeout = setTimeout(() => {
        router.replace("/(branch)");
      }, 4000);

      return () => clearTimeout(timeout);
    }
  }, [user?.isAdminVerified]);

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
            {approved
              ? "🎉 Your account has been approved!\nRedirecting to dashboard..."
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
logo:{
  width:ms(100),
  height:ms(100)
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
    borderRadius:Radius.round
  },

  message: {
    textAlign: "center",
    fontSize: Typography.body,
    color: Colors.textDark,
    fontFamily: fontStyle.regular,
    lineHeight: Typography.h1,
  },
});
