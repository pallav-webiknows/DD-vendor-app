import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors, fontStyle } from "@/theme";

const ApprovalPendingScreen = () => {
  const router = useRouter();
  const [approved, setApproved] = useState(false);

  useEffect(() => {
    const approveTimer = setTimeout(() => {
      setApproved(true);
    }, 5000);

    const redirectTimer = setTimeout(() => {
      router.replace("/(tabs)"); // ✅ tabs root
    }, 8500);

    return () => {
      clearTimeout(approveTimer);
      clearTimeout(redirectTimer);
    };
  }, []);

  return (
    <GradientScreen>
      <View style={styles.container}>
        <MessageCard approved={approved} />
      </View>
    </GradientScreen>
  );
};

export default ApprovalPendingScreen;
const MessageCard = ({ approved }: { approved: boolean }) => {
  return (
    <View style={styles.card}>
      <View style={styles.logoCircle}>
        <Image
          source={require("../../assets/png/app-logo.png")}
          style={styles.logo}
        />
      </View>

      {!approved && (
        <ActivityIndicator
          size="small"
          color={Colors.primary}
          style={{ marginBottom: 12 }}
        />
      )}

      <Text style={styles.message}>
        {approved
          ? "🎉 Your account has been approved!\nRedirecting you to dashboard..."
          : "Please wait while we verify your details.\nThis usually takes a few moments."}
      </Text>
    </View>
  );
};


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
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  logo: {
    width: 90,
    height: 90,
    resizeMode: "contain",
  },
  message: {
    textAlign: "center",
    fontSize: 14,
    color: Colors.textDark,
    fontFamily: fontStyle.regular,
    lineHeight: 20,
  },
});
