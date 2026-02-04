import ImageUploadButton, {
  UploadImageFile,
} from "@/components/common/ImageUploadButton";
import { PrimaryButton } from "@/components/common/primaryButton";
import UploadButton from "@/components/common/UploadFile";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useState } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type UploadAudioFile = {
  uri: string;
  name: string;
  type: string;
};

export default function RestaurantAddressModal({
  visible,
  onClose,
  onSave,
}: any) {
  const [audio, setAudio] = useState<UploadAudioFile | null>(null);

  const [images, setImages] = useState<{
    front?: UploadImageFile;
    right?: UploadImageFile;
    left?: UploadImageFile;
    kitchen?: UploadImageFile;
  }>({});

  /* ================= AUDIO ================= */

  const pickAudio = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: "audio/*",
    });

    if (!res.canceled && res.assets?.length) {
      const file = res.assets[0];

      setAudio({
        uri: file.uri,
        name: file.name || `audio-${Date.now()}.mp3`,
        type: file.mimeType || "audio/mpeg",
      });
    }
  };

  /* ================= SAVE ================= */

  const handleSave = () => {
    // 🔥 return raw files, not FormData
    onSave({
      images,
      audio,
    });

    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide">
      <GradientScreen>
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="chevron-back" size={24} />
            </TouchableOpacity>
            <Text style={styles.title}>Restaurant Address Details</Text>
          </View>

          <UploadButton
            onPick={pickAudio}
            label={audio ? "Audio added ✓" : "Add voice directions"}
            iconName="mic-outline"
          />

          <View style={styles.grid}>
            <ImageUploadButton
              label="Front"
              value={images.front}
              onChange={(v) => setImages((p) => ({ ...p, front: v }))}
            />
            <ImageUploadButton
              label="Right"
              value={images.right}
              onChange={(v) => setImages((p) => ({ ...p, right: v }))}
            />
            <ImageUploadButton
              label="Left"
              value={images.left}
              onChange={(v) => setImages((p) => ({ ...p, left: v }))}
            />
            <ImageUploadButton
              label="Kitchen"
              value={images.kitchen}
              onChange={(v) => setImages((p) => ({ ...p, kitchen: v }))}
            />
          </View>

          <PrimaryButton title="Save" onPress={handleSave} fullWidth />
        </View>
      </GradientScreen>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontSize: 18, fontWeight: "600" },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginVertical: 20,
    rowGap: 12,
  },
});
