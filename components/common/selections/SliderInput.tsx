import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Slider from "@react-native-community/slider";
import { Colors, Typography } from "@/theme";

type SliderInputProps = {
  label: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
};

const SliderInput = ({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unit = "%",
}: SliderInputProps) => {
  return (
    <View style={styles.container}>
      {/* Top Label */}
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>
          {value}
          {unit}
        </Text>
      </View>

      {/* Slider */}
      <Slider
        value={value}
        minimumValue={min}
        maximumValue={max}
        step={step}
        onValueChange={onChange}
        minimumTrackTintColor={Colors.primary}
        maximumTrackTintColor={Colors.gray300}
        thumbTintColor={Colors.primary}
        style={styles.slider}
      />

      {/* Bottom Min / Max */}
      <View style={styles.rangeRow}>
        <Text style={styles.rangeText}>
          {min}
          {unit}
        </Text>
        <Text style={styles.rangeText}>
          {max}
          {unit}
        </Text>
      </View>
    </View>
  );
};

export default SliderInput;
const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },

  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  label: {
    ...Typography.body,
    color: Colors.gray600,
  },

  value: {
    ...Typography.small,
    color: Colors.primary,
  },

  slider: {
    height: 40,
  },

  rangeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: -4,
  },

  rangeText: {
    ...Typography.small,
    color: Colors.gray600,
  },
});
