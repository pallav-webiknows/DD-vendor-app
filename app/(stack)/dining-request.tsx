import React from "react";
import { View, Text, StyleSheet } from "react-native";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Typography, Spacing, fontStyle } from "@/theme";
import CommonHeader from "@/components/common/stackHeader";

const DiningRequest = () => {
  return (
    <GradientScreen>
      <CommonHeader title="Dining Requests" />
      <View style={styles.container}>
        <View style={styles.iconWrapper}>
          <Ionicons
            name="restaurant-outline"
            size={64}
            color={Colors.primary}
          />
        </View>

        <Text style={styles.title}>Dining Requests</Text>

        <Text style={styles.subtitle}>
          🚧 This feature is currently under development.
        </Text>

        <Text style={styles.description}>
          We’re working hard to bring you a seamless dining request management
          experience. Stay tuned!
        </Text>
      </View>
    </GradientScreen>
  );
};

export default DiningRequest;

/* ------------------------------------------------ */
/* STYLES */
/* ------------------------------------------------ */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  iconWrapper: {
    marginBottom: Spacing.lg,
    backgroundColor: "#F5F9F6",
    padding: 20,
    borderRadius: 100,
  },

  title: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginBottom: Spacing.sm,
  },

  subtitle: {
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
    color: Colors.primary,
    marginBottom: Spacing.md,
    textAlign: "center",
  },

  description: {
    fontSize: Typography.small,
    color: Colors.gray600,
    textAlign: "center",
    lineHeight: 20,
  },
});
