import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from "react-native";
import * as Haptics from "expo-haptics";
import { Colors, fontStyle } from "@/theme";

interface PrimaryButtonProps {
  title: string;
  onPress: () => void | Promise<void>;

  /** Layout */
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;

  /** State */
  loading?: boolean;
  disabled?: boolean;

  /** Colors */
  backgroundColor?: string;
  textColor?: string;

  /** Haptics */
  haptic?: "light" | "medium" | "heavy" | "none";
}

export function PrimaryButton({
  title,
  onPress,
  fullWidth = false,
  loading = false,
  disabled = false,
  backgroundColor = Colors.primary,
  textColor = Colors.textLight,
  haptic = "light",
  style,
  textStyle,
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  const handlePress = async () => {
    if (isDisabled) return;

    // 🔔 Haptic feedback
    if (haptic !== "none") {
      const hapticMap = {
        light: Haptics.ImpactFeedbackStyle.Light,
        medium: Haptics.ImpactFeedbackStyle.Medium,
        heavy: Haptics.ImpactFeedbackStyle.Heavy,
      };

      try {
        await Haptics.impactAsync(hapticMap[haptic]);
      } catch {
        // ignore haptic failures
      }
    }

    await onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      android_ripple={{ color: "#ffffff33" }}
      style={({ pressed }) => [
        styles.button,
        fullWidth && styles.fullWidth,
        {
          backgroundColor,
          opacity: isDisabled ? 0.6 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor }, textStyle]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  fullWidth: {
    alignSelf: "stretch",
  },
  text: {
    fontSize: 18,
    fontFamily: fontStyle.regular,
  },
});
