import { Colors, Radius, Spacing, Typography, fontStyle } from "@/theme";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  InteractionManager,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

interface OtpInputProps {
  length?: number;
  value: string[];
  onChange: (val: string[]) => void;
  onComplete?: (otp: string) => void;
  inputLabel?: string;
  secure?: boolean;
  autoFocus?: boolean;
}

export const OtpInput = ({
  length = 6,
  value,
  onChange,
  onComplete,
  inputLabel,
  secure,
  autoFocus = false,
}: OtpInputProps) => {
  const inputs = useRef<Array<TextInput | null>>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  // Autofocus (safe for modals/bottom sheets)
  useEffect(() => {
    if (autoFocus) {
      InteractionManager.runAfterInteractions(() => {
        inputs.current[0]?.focus();
      });
    }
  }, [autoFocus]);

  const HORIZONTAL_PADDING = 34;
  const GAP = 8;
  const availableWidth = width - HORIZONTAL_PADDING - GAP * (length - 1);
  const boxSize = Math.min(54, availableWidth / length);

  const triggerComplete = (otpArray: string[]) => {
    if (otpArray.every((v) => v !== "")) {
      onComplete?.(otpArray.join(""));
      Keyboard.dismiss(); // dismiss only when complete
    }
  };

  const handleChange = (text: string, index: number) => {
    const cleanText = text.replace(/[^0-9]/g, "");

    if (!cleanText) return;

    let newValue = [...value];

    // 🔥 Full OTP paste (e.g. 123456)
    if (cleanText.length === length) {
      newValue = cleanText.split("").slice(0, length);
      onChange(newValue);
      inputs.current[length - 1]?.focus();
      triggerComplete(newValue);
      return;
    }

    // 🔥 Partial paste (e.g. paste from middle)
    if (cleanText.length > 1) {
      cleanText.split("").forEach((char, i) => {
        if (index + i < length) {
          newValue[index + i] = char;
        }
      });

      onChange(newValue);

      const nextIndex = Math.min(index + cleanText.length, length - 1);
      inputs.current[nextIndex]?.focus();

      triggerComplete(newValue);
      return;
    }

    // 🔥 Single digit input
    newValue[index] = cleanText;
    onChange(newValue);

    if (index < length - 1) {
      inputs.current[index + 1]?.focus();
    }

    triggerComplete(newValue);
  };

  const handleBackspace = (index: number) => {
    const newValue = [...value];

    if (value[index]) {
      newValue[index] = "";
      onChange(newValue);

      if (index > 0) {
        inputs.current[index - 1]?.focus();
      }
      return;
    }

    if (index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.containerWrapper}>
      {inputLabel && <Text style={styles.otpLabel}>{inputLabel}</Text>}

      <View style={[styles.container, { gap: GAP }]}>
        {Array.from({ length }).map((_, index) => {
          const isFocused = focusedIndex === index;

          return (
            <TextInput
              key={index}
              maxLength={index === 0 ? length : 1}
              ref={(ref) => (inputs.current[index] = ref)}
              value={value[index] || ""}
              style={[
                styles.input,
                {
                  width: boxSize,
                  height: boxSize,
                },
                isFocused && styles.activeInput,
              ]}
              keyboardType={Platform.OS === "ios" ? "number-pad" : "numeric"}
              textContentType="oneTimeCode"
              autoComplete={
                Platform.OS === "android" ? "sms-otp" : "one-time-code"
              }
              importantForAutofill="yes"
              secureTextEntry={secure}
              returnKeyType="done"
              autoCorrect={false}
              caretHidden={false}
              selectionColor={Colors.primary}
              textAlign="center"
              textAlignVertical="center"
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex(null)}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === "Backspace") {
                  handleBackspace(index);
                }
              }}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  containerWrapper: {
    alignItems: "center",
    width: "100%",
  },

  otpLabel: {
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.h3,
    marginBottom: Spacing.sm,
  },

  container: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: Spacing.md,
  },

  input: {
    borderRadius: Radius.md,
    backgroundColor: Colors.gray100,
    fontSize: Typography.h1,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    borderWidth: 1.5,
    borderColor: Colors.gray300,
    padding: 0, // ✅ fixed
  },

  activeInput: {
    borderColor: Colors.primary,
    color: Colors.primary,
  },
});
