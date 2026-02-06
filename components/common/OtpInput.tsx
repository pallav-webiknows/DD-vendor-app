import { Colors, Radius, Spacing, Typography, fontStyle } from "@/theme";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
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
  inputLabel?: string;
  secure?: boolean;
  autoFocus?: boolean;
}

export const OtpInput = ({
  length = 6,
  value,
  onChange,
  inputLabel,
  secure,
  autoFocus = false,
}: OtpInputProps) => {
  const inputs = useRef<TextInput[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (autoFocus) {
      // small delay avoids layout issues (BottomSheet, Drawer)
      setTimeout(() => {
        inputs.current[0]?.focus();
      }, 300);
    }
  }, [autoFocus]);

  const HORIZONTAL_PADDING = 34;
  const GAP = 8;
  const availableWidth = width - HORIZONTAL_PADDING - GAP * (length - 1);
  const boxSize = Math.min(54, availableWidth / length);

  const handleChange = (text: string, index: number) => {
    const digit = text.replace(/[^0-9]/g, "");
    const newValue = [...value];
    newValue[index] = digit;
    onChange(newValue);

    if (digit && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleBackspace = (index: number) => {
    if (value[index] === "" && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };
useEffect(() => {
  if (value.every(v => v !== "")) {
    Keyboard.dismiss();
  }
}, [value]);
  return (
    <View style={styles.containerWrapper}>
      {inputLabel && <Text style={styles.otpLabel}>{inputLabel}</Text>}

      <View style={[styles.container, { gap: GAP }]}>
        {Array.from({ length }).map((_, index) => {
          const isActive = focusedIndex === index || Boolean(value[index]);

          return (
            <TextInput
              key={index}
              autoCorrect={false}
autoComplete="one-time-code"
importantForAutofill="yes"

              ref={(ref) => {
                if (ref) inputs.current[index] = ref;
              }}
              style={[
                styles.input,
                {
                  width: boxSize,
                  height: boxSize,
                },
                isActive && styles.activeInput,
              ]}
              value={value[index] || ""}
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex(null)}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === "Backspace") {
                  handleBackspace(index);
                }
              }}
              keyboardType={Platform.OS === "ios" ? "number-pad" : "numeric"}
              returnKeyType="done"
              secureTextEntry={secure}
              textContentType={secure ? "oneTimeCode" : "none"}
              maxLength={1}
              textAlign="center"
              textAlignVertical="center"
              padding={0}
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
    marginBottom:Spacing.sm,
  },

  container: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: Spacing.md,
  },

  input: {
    borderRadius:Radius.md,
    backgroundColor: Colors.gray100,
    fontSize: Typography.h1,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    borderWidth: 1.5,
    borderColor: Colors.gray300,
  },

  activeInput: {
    borderColor: Colors.primary, 
    color: Colors.primary, 
  },
});
