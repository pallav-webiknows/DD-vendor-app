import React, { useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  Pressable,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle, Typography } from "@/theme";

type Option = {
  label: string;
  value: string;
};

type Props = {
  label?: string;
  value?: Option | null;
  options: Option[];
  onSelect: (item: Option) => void;
};

const { height: screenHeight, width: screenWidth } = Dimensions.get("window");

export default function CommonDropdown({
  label = "Select",
  value,
  options,
  onSelect,
}: Props) {
  const buttonRef = useRef<View>(null);

  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });

  // -------------------------------
  // Open dropdown (measure button)
  // -------------------------------
  const openDropdown = () => {
    buttonRef.current?.measureInWindow((x, y, width, height) => {
      setPosition({
        top: y + height + 38, // ✅ always below button
        left: Math.max(16, Math.min(x, screenWidth - width - 16)),
        width,
      });
      setVisible(true);
    });
  };

  const closeDropdown = () => setVisible(false);

  // -------------------------------
  // Select option
  // -------------------------------
  const handleSelect = useCallback(
    (item: Option) => {
      onSelect(item);
      closeDropdown();
    },
    [onSelect]
  );

  // -------------------------------
  // Render item
  // -------------------------------
  const renderItem = useCallback(
    ({ item }: { item: Option }) => {
      const isSelected = value?.value === item.value;

      return (
        <TouchableOpacity
          style={[styles.item, isSelected && styles.itemActive]}
          onPress={() => handleSelect(item)}
          activeOpacity={0.7}
        >
          <Text style={styles.itemText}>{item.label}</Text>
          {isSelected && (
            <Ionicons name="checkmark" size={20} color={Colors.darkGreen} />
          )}
        </TouchableOpacity>
      );
    },
    [value?.value, handleSelect]
  );

  // -------------------------------
  // Dropdown height (UX safe)
  // -------------------------------
  const dropdownMaxHeight = Math.min(
    340,
    screenHeight - position.top - 16
  );

  return (
    <>
      {/* Dropdown Button */}
      <View ref={buttonRef}>
        <TouchableOpacity
          style={[styles.button, visible && styles.buttonActive]}
          onPress={openDropdown}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText} numberOfLines={1}>
            {value?.label || label}
          </Text>
          <Ionicons
            name={visible ? "chevron-up" : "chevron-forward"}
            size={24}
            color={Colors.gray600}
          />
        </TouchableOpacity>
      </View>

      {/* Dropdown Modal */}
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeDropdown}
      >
        <Pressable style={styles.overlay} onPress={closeDropdown}>
          <View
            style={[
              styles.dropdown,
              {
                top: position.top,
                left: position.left,
                width: position.width,
                maxHeight: dropdownMaxHeight,
              },
            ]}
          >
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            />
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

// ===============================
// Styles
// ===============================
const styles = StyleSheet.create({
  button: {
    height: 52,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: Colors.gray100,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  buttonActive: {
    borderColor: Colors.darkGreen,
    backgroundColor: "#eff6ff",
    elevation: 4,
  },
  buttonText: {
    fontSize: Typography.body,
    fontFamily: fontStyle.regular,
    color: Colors.textDark,
    flex: 1,
    marginRight: 8,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  dropdown: {
    position: "absolute",
    backgroundColor:Colors.textLight,
    borderRadius: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  item: {
    height: 46,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 8,
    marginHorizontal: 6,
    marginVertical: 2,
  },
  itemActive: {
    backgroundColor: Colors.lightBackground,
  },
  itemText: {
    fontSize: Typography.body,
    color: Colors.textDark,
    fontFamily: fontStyle.regular,
  },
});
