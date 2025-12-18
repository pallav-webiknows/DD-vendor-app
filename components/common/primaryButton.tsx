import { Colors, fontStyle } from "@/theme";
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from "react-native";

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;

  /** Layout ***/
  fullWidth?: boolean; // true = 100% width
  style?: ViewStyle;
  textStyle?: TextStyle;

  /** States */
  loading?: boolean;
  disabled?: boolean;

  /** Colors */
  backgroundColor?: string;
  textColor?: string;
}

export function PrimaryButton({
  title,
  onPress,
  fullWidth = false,
  loading = false,
  disabled = false,
  backgroundColor = Colors.primary,
  textColor = Colors.textLight,
  style,
  textStyle,
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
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
    fontFamily:fontStyle.regular,
  },
});
