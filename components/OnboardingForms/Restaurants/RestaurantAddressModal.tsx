import ImageUploadButton from "@/components/common/ImageUploadButton";
import { PrimaryButton } from "@/components/common/primaryButton";
import UploadButton from "@/components/common/UploadFile";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useState } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function RestaurantAddressModal({
  visible,
  onClose,
  onSave,
}: any) {
  const [audio, setAudio] = useState<any>(null);

  const [images, setImages] = useState<{
    front?: any;
    right?: any;
    left?: any;
    kitchen?: any;
  }>({});

  /* ---------------- AUDIO PICKER ---------------- */
  const pickAudio = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: "*/*",
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (!res.canceled) {
      const file = res.assets[0];

      // ✅ Validate audio
      if (!file.mimeType?.startsWith("audio/")) {
        alert("Please select an audio file");
        return;
      }

      setAudio(file);
    }
  };

  /* ---------------- SAVE ---------------- */
  const handleSave = () => {
    onSave({
      audio,
      images,
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide">
      <GradientScreen>
        <View style={styles.container}>
          {/* HEADER */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={24} color="#1f2937" />
            </TouchableOpacity>
            <Text style={styles.title}>Restaurant Address Details</Text>
          </View>

          {/* AUDIO */}
          <View style={styles.card}>
            <Text style={styles.label}>
              Voice Directions{" "}
              <Text style={styles.hint}>
                (Optional – help riders reach you easily)
              </Text>
            </Text>

            <UploadButton
              onPick={pickAudio}
              label={audio ? "Audio added ✓" : "Add voice directions"}
              textColor={Colors.darkGreen}
              bgColor={Colors.lightBackground}
              iconColor={Colors.textDark}
              iconName="mic-outline"
            />
          </View>

          {/* PHOTOS / VIDEOS */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Upload Photos / Videos (Optional)
            </Text>

            <View style={styles.grid}>
              <ImageUploadButton
                label="Front"
                value={images.front}
                onChange={(v: any) => setImages({ ...images, front: v })}
              />

              <ImageUploadButton
                label="Right Angle"
                value={images.right}
                onChange={(v: any) => setImages({ ...images, right: v })}
              />

              <ImageUploadButton
                label="Left Angle"
                value={images.left}
                onChange={(v: any) => setImages({ ...images, left: v })}
              />

              <ImageUploadButton
                label="Kitchen"
                value={images.kitchen}
                onChange={(v: any) => setImages({ ...images, kitchen: v })}
              />
            </View>
          </View>

          <PrimaryButton fullWidth title="Save" onPress={handleSave} />
        </View>
      </GradientScreen>
    </Modal>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 50,
    marginBottom: 24,
  },
  backBtn: {
    padding: 6,
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1f2937",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: "#374151",
    marginBottom: 12,
  },
  hint: {
    color: "#16a34a",
    fontWeight: "500",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 12,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 16,
  },
});
