import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Colors, Typography, fontStyle } from "@/theme";
import { MaterialIcons } from "@expo/vector-icons";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  type?: "radio" | "checkbox";
};

const SelectionItem = ({
  label,
  selected,
  onPress,
  type = "checkbox",
}: Props) => {
  const size = 20;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 14,
      }}
    >
      {/* Selection Box */}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: type === "radio" ? size / 2 : 4,
          borderWidth: 1.5,
          marginTop: 2,
          borderColor: selected ? Colors.primary : Colors.primary,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 14,
          backgroundColor:
            selected && type === "checkbox" ? Colors.primary : "transparent",
        }}
      >
        {/* Checkbox Icon */}
        {selected && type === "checkbox" && (
          <MaterialIcons name="check" size={14} color="#fff" />
        )}

        {/* Radio Dot */}
        {selected && type === "radio" && (
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: Colors.primary,
            }}
          />
        )}
      </View>

      {/* Label */}
      <Text
        style={{
          fontSize: Typography.body,
          fontFamily: fontStyle.regular,
          color: Colors.textDark,
          lineHeight: Typography.body * 1.4, // ✅ helps vertical balance
          flexShrink: 1, // ✅ allows text to wrap and prevents overflow
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export default SelectionItem;
