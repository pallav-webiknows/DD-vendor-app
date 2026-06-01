import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Typography, Spacing, fontStyle } from "@/theme";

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
        <Ionicons name="add" size={24}  color={Colors.textDark} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
wrapper: {
  flexDirection: "row",
  alignItems: "center",
  gap: Spacing.sm,
  width: "100%", 
  justifyContent:"space-between",
},


  btn: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: Colors.gray50,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    borderColor:Colors.gray400,
    borderWidth:1,
  },

  pressed: {
    transform: [{ scale: 0.94 }],
  },

  disabled: {
    opacity: 0.3,
  },

  valueBox: {
    minWidth: 200,
    height: 52,
    borderRadius: 8,
    backgroundColor: Colors.gray50,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
  },

  valueText: {
    fontFamily: fontStyle.medium,
    fontSize: Typography.body,
    color: Colors.textPrimary,
  },
});
