import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const SUGGESTIONS = [
  "Thanks",
  "Thankyou!",
  "😊",
  "Thankyou, Do Order Again 😊",
  "Must Visit Again",
];

export default function ReplyModal({ visible, onClose, onPost }: any) {
  const [selected, setSelected] = useState("");
  const [customReply, setCustomReply] = useState("");
  const [applyToAll, setApplyToAll] = useState(false);

  const handlePost = () => {
    const finalReply = customReply || selected;
    if (!finalReply.trim()) return;

    onPost(finalReply, applyToAll);
    setSelected("");
    setCustomReply("");
    setApplyToAll(false);
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Suggestions</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={22} />
            </TouchableOpacity>
          </View>

          {/* Suggestions */}
          <View style={styles.suggestionWrap}>
            {SUGGESTIONS.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.suggestionBtn,
                  selected === item && styles.activeSuggestion,
                ]}
                onPress={() => setSelected(item)}
              >
                <Text
                  style={[
                    styles.suggestionText,
                    selected === item && styles.activeText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Add more */}
          <TouchableOpacity>
            <Text style={styles.addMore}>+ Add More</Text>
          </TouchableOpacity>

          {/* Checkbox */}
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setApplyToAll(!applyToAll)}
          >
            <View
              style={[styles.checkbox, applyToAll && styles.checkboxActive]}
            />
            <Text style={styles.checkboxText}>
              Add Same comment on every 4 star review
            </Text>
          </TouchableOpacity>

          {/* Input */}
          <TextInput
            placeholder="Add your reply*"
            value={customReply}
            onChangeText={setCustomReply}
            multiline
            style={styles.input}
          />

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.postBtn} onPress={handlePost}>
              <Text style={styles.postText}>Post</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    padding: 20,
  },
  modal: {
    backgroundColor: "#F3F3F3",
    borderRadius: 20,
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  suggestionWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 14,
  },
  suggestionBtn: {
    backgroundColor: "#DDEBD8",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  activeSuggestion: {
    backgroundColor: "#4CAF50",
  },
  suggestionText: {
    fontSize: 12,
    color: "#2E7D32",
  },
  activeText: {
    color: "#fff",
  },
  addMore: {
    color: "#4CAF50",
    marginBottom: 14,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: "#4CAF50",
    borderRadius: 4,
    marginRight: 10,
  },
  checkboxActive: {
    backgroundColor: "#4CAF50",
  },
  checkboxText: {
    fontSize: 12,
    flex: 1,
  },
  input: {
    backgroundColor: "#E9E9E9",
    borderRadius: 14,
    padding: 14,
    minHeight: 90,
    marginBottom: 16,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cancelBtn: {
    backgroundColor: "#E0E0E0",
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  cancelText: {
    color: "red",
  },
  postBtn: {
    backgroundColor: "#CFE3C6",
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 10,
  },
  postText: {
    color: "#2E7D32",
    fontWeight: "600",
  },
});
