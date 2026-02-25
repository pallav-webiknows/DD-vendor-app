import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle, Typography } from "@/theme";

const SUGGESTIONS = [
  "Thanks!",
  "Thank you 😊",
  "We appreciate your support!",
  "Hope to serve you again 😊",
  "Must visit again 🙌",
];

export default function ReplyModal({
  visible,
  onClose,
  onPost,
}: {
  visible: boolean;
  onClose: () => void;
  onPost: (message: string, applyToAll: boolean) => Promise<void>;
}) {
  const [selected, setSelected] = useState("");
  const [customReply, setCustomReply] = useState("");
  const [applyToAll, setApplyToAll] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const inputRef = useRef<TextInput>(null);

  /* ================= AUTO RESET ON CLOSE ================= */

  useEffect(() => {
    if (!visible) {
      setSelected("");
      setCustomReply("");
      setApplyToAll(false);
      setSubmitting(false);
    } else {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
    }
  }, [visible]);

  /* ================= HANDLE SUBMIT ================= */

  const handlePost = async () => {
    const finalReply = customReply.trim() || selected.trim();
    if (!finalReply || submitting) return;

    try {
      setSubmitting(true);

      await onPost(finalReply, applyToAll);

      // Success → close modal
      onClose();
    } catch (error) {
      // Parent handles toast
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= RENDER ================= */

  return (
    <Modal visible={visible} transparent animationType="slide">
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.keyboardWrapper}
          >
            <View style={styles.modal}>
              {/* HEADER */}
              <View style={styles.header}>
                <Text style={styles.title}>Reply to Review</Text>
                <TouchableOpacity onPress={onClose}>
                  <Ionicons name="close" size={22} />
                </TouchableOpacity>
              </View>

              {/* SUGGESTIONS */}
              <View style={styles.suggestionWrap}>
                {SUGGESTIONS.map((item) => (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.suggestionBtn,
                      selected === item && styles.activeSuggestion,
                    ]}
                    onPress={() => {
                      setSelected(item);
                      setCustomReply("");
                    }}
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

              {/* APPLY TO ALL */}
              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => setApplyToAll(!applyToAll)}
                activeOpacity={0.7}
              >
                <View
                  style={[styles.checkbox, applyToAll && styles.checkboxActive]}
                >
                  {applyToAll && (
                    <Ionicons name="checkmark" size={14} color="#fff" />
                  )}
                </View>
                <Text style={styles.checkboxText}>
                  Apply to all 4-star reviews
                </Text>
              </TouchableOpacity>

              {/* INPUT */}
              <TextInput
                ref={inputRef}
                placeholder="Write your reply..."
                value={customReply}
                onChangeText={(text) => {
                  setCustomReply(text);
                  if (text) setSelected("");
                }}
                multiline
                style={styles.input}
                maxLength={250}
              />

              {/* FOOTER */}
              <View style={styles.footer}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={onClose}
                  disabled={submitting}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.postBtn,
                    !selected &&
                      !customReply.trim() && {
                        opacity: 0.5,
                      },
                  ]}
                  onPress={handlePost}
                  disabled={submitting || (!selected && !customReply.trim())}
                >
                  {submitting ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.postText}>Post</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },

  keyboardWrapper: {
    width: "100%",
  },

  modal: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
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
    marginBottom: 16,
  },

  suggestionBtn: {
    backgroundColor: "#E8F5E9",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },

  activeSuggestion: {
    backgroundColor: "#2E7D32",
  },

  suggestionText: {
    fontSize: 12,
    color: "#2E7D32",
  },

  activeText: {
    color: "#fff",
  },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#2E7D32",
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  checkboxActive: {
    backgroundColor: "#2E7D32",
  },

  checkboxText: {
    fontSize: 12,
    flex: 1,
  },

  input: {
    backgroundColor: "#F4F4F4",
    borderRadius: 14,
    padding: 14,
    minHeight: 90,
    marginBottom: 20,
    textAlignVertical: "top",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  cancelBtn: {
    backgroundColor: "#ECECEC",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 6,
  },

  cancelText: {
    color: Colors.brandRed,
    fontFamily: fontStyle.regular,
    fontSize: Typography.small,
  },

  postBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 6,
  },

  postText: {
    color: Colors.textLight,
    fontFamily: fontStyle.regular,
    fontSize: Typography.small,
  },
});
