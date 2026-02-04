import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors, fontStyle, Typography } from "@/theme";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "expo-router";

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

          <Text style={styles.message}>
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
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: Colors.textLight,
    borderRadius: 18,
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    width: "100%",
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  logo: {
    width: 100,
    height: 100,
    resizeMode: "contain",
  },
  message: {
    textAlign: "center",
    fontSize: Typography.body,
    color: Colors.textDark,
    fontFamily: fontStyle.regular,
    lineHeight: Typography.h1,
  },
});
