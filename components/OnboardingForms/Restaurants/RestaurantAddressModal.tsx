import ImageUploadButton, {
  UploadImageFile,
} from "@/components/common/ImageUploadButton";
import { PrimaryButton } from "@/components/common/primaryButton";
import CommonHeader from "@/components/common/stackHeader";
import UploadButton from "@/components/common/UploadFile";
import GradientScreen from "@/components/layout/ScreenLayout";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { Colors, fontStyle } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useMemo, useState } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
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
  const requiredKeys = ["front"];

  const isValid = useMemo(() => {
    return requiredKeys.every((k) => images?.[k]);
  }, [images]);

  const validateMedia = () => {
    if (!images.front) {
      setErrorMsg("Front side image is required");
      return false;
    }

    setErrorMsg(null);
    return true;
  };

  /* ================= SAVE ================= */

  const handleSave = () => {
    if (!validateMedia()) return;
    onSave({
      images,
      audio,
    });

    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide">
      <GradientScreen>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={Colors.textLight} />
          </TouchableOpacity>
        </View>
        <BottomDrawer
          headerTitle="Restaurant address Details"
          heightPercent={0.85}
        >
          <View>
            <View style={styles.card}>
              <Text style={styles.label}>
                Voice Directions{" "}
                <Text style={styles.hint}>
                  (Optional – help riders reach you easily)
                </Text>
                <Text style={{ color: Colors.brandRed, marginBottom: 12 }}>
                  (Max 5 MB Allowed *)
                </Text>
              </Text>

              <UploadButton
                onPick={pickAudio}
                fileType="audio"
                label={audio ? "Audio added ✓" : "Add voice directions"}
                textColor={Colors.darkGreen}
                bgColor={Colors.lightBackground}
                iconColor={Colors.darkGreen}
                iconName="mic-outline"
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Upload Photos / Videos (Optional)
              </Text>
              <Text style={{ color: Colors.brandRed, marginBottom: 12 }}>
                (Max 5 MB Allowed each*)
              </Text>
              <View style={styles.grid}>
                <ImageUploadButton
                  label="Front"
                  value={images.front}
                  onChange={(v) => {
                    setImages((p) => ({ ...p, front: v }));
                    setErrorMsg(null); // clear instantly
                  }}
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
            </View>
            {errorMsg && <Text style={styles.inlineError}>{errorMsg}</Text>}

            <PrimaryButton
              title="Save"
              onPress={handleSave}
              // disabled={!isValid}
              fullWidth
            />
          </View>
        </BottomDrawer>
      </GradientScreen>
      <Toast />
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 20,
  },
  backBtn: {
    padding: 6,
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.textLight,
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
  inlineError: {
    color: "#ef4444",
    fontSize: 16,
    marginBottom: 12,
    fontWeight: "600",
    textAlign: "center",
    fontFamily: fontStyle.regular,
  },
});
