import { Colors, fontStyle, Typography } from "@/theme";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { fs, lh } from "@/utils/scale";

/* ---------------- TYPES ---------------- */

type FloatingInputType = "text" | "number" | "email" | "password" | "message";

interface FloatingInputProps extends Omit<TextInputProps, "onChange"> {
  label: string;
  value: string;
  error?: string;
  required?: boolean;
  type?: FloatingInputType;
  onChange?: (text: string) => void;
  onSubmitEditing?: () => void;
}

/* ---------------- COMPONENT ---------------- */

export function FloatingInput({
  label,
  value,
  error,
  required = false,
  type = "text",
  onChange,
  onFocus,
  onBlur,
  returnKeyType = "next",
  blurOnSubmit = false,
  ...props
}: FloatingInputProps) {
  const animated = useRef(new Animated.Value(value ? 1 : 0)).current;
  const isError = !!error;
  const isMessage = type === "message";

  /* -------- Animate label on value change -------- */
  useEffect(() => {
    Animated.timing(animated, {
      toValue: value ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [value]);

  /* -------- Input type config -------- */
  const inputConfig = (() => {
    switch (type) {
      case "number":
        return {
          keyboardType: "numeric" as const,
        };

      case "email":
        return {
          keyboardType: "email-address" as const,
          autoCapitalize: "none" as const,
        };

      case "password":
        return {
          secureTextEntry: true,
          autoCapitalize: "none" as const,
        };

      case "message":
        return {
          multiline: true,
          numberOfLines: 4,
          textAlignVertical: "top" as const,
          returnKeyType: "default" as const,
        };

      default:
        return {};
    }
  })();

  /* -------- Handlers -------- */
  const handleFocus = (e: any) => {
    Animated.timing(animated, {
      toValue: 1,
      duration: 180,
      useNativeDriver: false,
    }).start();
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    if (!value) {
      Animated.timing(animated, {
        toValue: 0,
        duration: 180,
        useNativeDriver: false,
      }).start();
    }
    onBlur?.(e);
  };

  /* -------- Animated Label -------- */
  const labelStyle = {
    top: animated.interpolate({
      inputRange: [0, 1],
      outputRange: [16, -6],
    }),
    fontSize: animated.interpolate({
      inputRange: [0, 1],
      outputRange: [fs(16), fs(12)],
    }),
    color: isError ? Colors.brandRed : Colors.gray600,
  };

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.container,
          isMessage && styles.messageContainer,
          isError && styles.errorBorder,
        ]}
      >
        <Animated.Text style={[styles.label, labelStyle]}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Animated.Text>

        <TextInput
          {...props}
          {...inputConfig}
          value={value}
          style={[styles.input, isMessage && styles.messageInput]}
          onChangeText={(text) => {
            const finalText =
              type === "number" ? text.replace(/[^0-9]/g, "") : text;

            onChange?.(finalText);
          }}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onSubmitEditing={props.onSubmitEditing}
          returnKeyType={returnKeyType}
          placeholder=""
          blurOnSubmit={blurOnSubmit}
        />
      </View>

      {error && (
        <Text style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },
  container: {
    height: 56,
    borderRadius: 12,
    backgroundColor: Colors.gray100,
    paddingHorizontal: 14,
    justifyContent: "center",
    marginVertical: 12,
    borderWidth: 1,
    borderColor: Colors.gray300,
  },
  messageContainer: {
    height: 120,
    justifyContent: "flex-start",
    paddingTop: 18,
  },
  label: {
    position: "absolute",
    left: 14,
    backgroundColor: Colors.gray100,
    borderRadius: 6,
    paddingHorizontal: 4,
    fontFamily: fontStyle.medium,
    zIndex: 20,
  },
  required: {
    color: Colors.brandRed,
  },
  input: {
    fontSize: fs(16),
    color: Colors.textDark,
    height: "100%",
    fontWeight: "600",
  },
  messageInput: {
    lineHeight: lh(22),
    fontSize: fs(16),
  },
  errorBorder: {
    borderWidth: 1,
    borderColor: Colors.brandRed,
  },
  error: {
    fontSize: fs(12),
    fontFamily: fontStyle.regular,
    color: Colors.brandRed,
  },
});
