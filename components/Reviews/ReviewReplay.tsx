import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  Modal,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle, Typography } from "@/theme";

const SUGGESTIONS = [
  "Really appreciate it!",
  "Glad you liked it 😊",
  "Thanks",
  "We’ll improve, thanks 🙏",
  "Hope to see you again!",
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
  const inputRef = useRef<TextInput>(null);

  const [selected, setSelected] = useState("");
  const [customReply, setCustomReply] = useState("");
  const [applyToAll, setApplyToAll] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });

    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);
  /* ================= AUTO FOCUS ================= */

  useEffect(() => {
    if (visible) {
      setTimeout(() => inputRef.current?.focus(), 300);
    } else {
      setSelected("");
      setCustomReply("");
      setApplyToAll(false);
      setSubmitting(false);
    }
  }, [visible]);

  /* ================= HANDLE POST ================= */

  const handlePost = async () => {
    const finalReply = customReply.trim() || selected.trim();
    if (!finalReply || submitting) return;

    try {
      setSubmitting(true);
      await onPost(finalReply, applyToAll);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= UI ================= */

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.overlay}>
          <View style={{ width: "100%", justifyContent: "flex-end" }}>
            <View style={[styles.sheet, { marginBottom: keyboardHeight }]}>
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
                    !selected && !customReply.trim() && { opacity: 0.5 },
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
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}
/* ================= STYLES ================= */

const styles = StyleSheet.create({
  /* ===== OVERLAY ===== */
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)", // dim background
    justifyContent: "flex-end",
  },

  /* ===== CONTAINER ===== */
  container: {
    width: "100%",
  },

  /* ===== BOTTOM SHEET ===== */
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 30,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },

  /* ===== HEADER ===== */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  title: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  /* ===== SUGGESTIONS ===== */
  suggestionWrap: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  suggestionBtn: {
    flexBasis: "48%",
    marginBottom: 12,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#E8F5E9",
  },

  activeSuggestion: {
    backgroundColor: Colors.primary,
  },

  suggestionText: {
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
    color: Colors.primary,
  },

  activeText: {
    color: "#fff",
  },

  /* ===== INPUT ===== */
  input: {
    backgroundColor: "#F5F5F5",
    borderRadius: 14,
    padding: 14,
    minHeight: 100,
    marginBottom: 20,
    textAlignVertical: "top",
    fontSize: Typography.body,
    fontFamily: fontStyle.regular,
    color: Colors.textDark,
  },

  /* ===== FOOTER ===== */
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 20,
  },

  cancelBtn: {
    flex: 1,
    backgroundColor: "#F1F1F1",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  cancelText: {
    color: Colors.brandRed,
    fontFamily: fontStyle.medium,
    fontSize: Typography.body,
  },

  postBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  postText: {
    color: "#fff",
    fontFamily: fontStyle.medium,
    fontSize: Typography.body,
  },
});
