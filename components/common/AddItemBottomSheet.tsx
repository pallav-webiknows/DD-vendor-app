import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  Keyboard, // Added for keyboard dismissal
} from "react-native";
import { Colors } from "@/theme";

interface Props {
  visible: boolean;
  title: string;
  label?: string;
  placeholder: string;
  onClose: () => void;
  onSubmit: (value: string) => void;
}

const AddItemModal: React.FC<Props> = ({
  visible,
  title,
  label,
  placeholder,
  onClose,
  onSubmit,
}) => {
  const [value, setValue] = useState("");

  useEffect(() => {
    if (!visible) setValue("");
  }, [visible]);

  const handleAdd = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setValue(""); // Clear before close
    onClose();
  };

  const handleSubmit = () => {
    Keyboard.dismiss(); // Dismiss keyboard
    handleAdd();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
        style={styles.overlay}
      >
        <View style={styles.container}>
          {label && (
            <View style={styles.chip}>
              <Text style={styles.chipText}>{label}</Text>
            </View>
          )}

          <Text style={styles.title}>{title}</Text>

          <TextInput
            autoFocus
            value={value}
            onChangeText={setValue}
            placeholder={placeholder}
            style={styles.input}
            returnKeyType="done"
            onSubmitEditing={handleSubmit} // Submit on keyboard "Done"
            blurOnSubmit={false}
          />

          <View style={styles.actions}>
            <TouchableOpacity
              onPress={() => {
                Keyboard.dismiss();
                onClose();
              }}
            >
              <Text style={styles.cancel}>Back</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.addBtn, !value.trim() && styles.disabled]}
              disabled={!value.trim()}
              onPress={handleAdd}
            >
              <Text style={styles.addText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default AddItemModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  container: {
    backgroundColor: "#F1F5F4",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 100, // Increased for keyboard space
    maxHeight: "40%", // Prevents full-screen takeover
  },

  chip: {
    alignSelf: "center",
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 12,
  },

  chipText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },

  title: {
    textAlign: "center",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 12,
    padding: 14,
    backgroundColor: "#fff",
    fontSize: 16, // Improves touch target
  },

  actions: {
    marginTop: 28,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cancel: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: "500",
  },

  addBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
  },

  addText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },

  disabled: {
    opacity: 0.4,
  },
});
