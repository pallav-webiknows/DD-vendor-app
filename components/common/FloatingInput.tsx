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

interface FloatingInputProps extends TextInputProps {
  label: string;
  value: string;
  error?: string;
  required?: boolean;
}

export function FloatingInput({
  label,
  value,
  error,
  required = false,
  onFocus,
  onBlur,
  returnKeyType = "next",
  blurOnSubmit = false,
  ...props
}: FloatingInputProps) {
  const animated = useRef(new Animated.Value(value ? 1 : 0)).current;
  const isError = !!error;

  useEffect(() => {
    Animated.timing(animated, {
      toValue: value ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [value]);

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

  const labelStyle = {
    top: animated.interpolate({
      inputRange: [0, 1],
      outputRange: [16, -6],
    }),
    fontSize: animated.interpolate({
      inputRange: [0, 1],
      outputRange: [16, 12],
    }),
    color: isError ? Colors.brandRed : Colors.gray600,
  };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.container, isError && styles.errorBorder]}>
        <Animated.Text style={[styles.label, labelStyle]}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Animated.Text>

        <TextInput
          {...props}
          value={value}
          style={styles.input}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder=""
          returnKeyType={returnKeyType}
          blurOnSubmit={blurOnSubmit}
        />
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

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
    marginVertical: 20,
  },
  label: {
    position: "absolute",
    left: 14,
    backgroundColor: Colors.gray100,
    borderRadius: 6,
    paddingHorizontal: 4,
    fontFamily: fontStyle.medium,
  },
  required: {
    color: Colors.brandRed,
  },
  input: {
    fontSize: 18,
    color: Colors.textDark,
    height: "100%",
    fontWeight: "600",
  },
  errorBorder: {
    borderWidth: 1,
    borderColor: Colors.brandRed,
  },
  error: {
    textAlign: "center",
    fontSize: 12,
    fontFamily: fontStyle.regular,
    color: Colors.brandRed,
  },
});
