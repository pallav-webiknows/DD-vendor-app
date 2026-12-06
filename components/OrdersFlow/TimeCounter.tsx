import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Typography, Spacing, fontStyle } from "@/theme";
import { fs } from "@/utils/scale";

export default function Counter({
  min = 10,
  max = 30,
  step = 5,
  initial = 10,
  onChange,
}) {
  const [value, setValue] = useState(initial);

  const update = (newVal) => {
    setValue(newVal);
    onChange?.(newVal);
  };

  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={() => value > min && update(value - step)}
        style={({ pressed }) => [
          styles.btn,
          value <= min && styles.disabled,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons name="remove" size={24} color={Colors.textDark} />
      </Pressable>

      <View style={styles.valueBox}>
        <Text style={styles.valueText}>{value} min</Text>
      </View>

      <Pressable
        onPress={() => value < max && update(value + step)}
        style={({ pressed }) => [
          styles.btn,
          value >= max && styles.disabled,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons name="add" size={24} color={Colors.textDark} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },

  btn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.gray50,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.gray300,
  },

  pressed: {
    transform: [{ scale: 0.95 }],
  },

  disabled: {
    opacity: 0.4,
  },

  valueBox: {
    flex: 1,
    marginHorizontal: 10,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.gray50,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.gray300,
  },

  valueText: {
    fontFamily: fontStyle.semiBold,
    fontSize: fs(16),
    color: Colors.textPrimary,
  },
});
