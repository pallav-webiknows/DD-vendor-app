import ImageUploadButton from "@/components/common/ImageUploadButton";
import { PrimaryButton } from "@/components/common/primaryButton";
import UploadButton from "@/components/common/UploadFile";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function RestaurantAddressModal({
  visible,
  onClose,
  onSave,
}: any) {
  const [directions, setDirections] = useState("");
  const [images, setImages] = useState({
    front: null,
    right: null,
    left: null,
    kitchen: null,
  });

  const handleSave = () => {
    onSave({ directions, images });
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

          {/* DIRECTIONS */}
          <View style={styles.card}>
            <Text style={styles.label}>
              Directions To Reach{" "}
              <Text style={styles.hint}>
                (E.g. Take the first left to the red box)
              </Text>
            </Text>
            <UploadButton
              onPick={() => {}}
              label="Add picture of your restaurant"
              textColor={Colors.darkGreen}
              bgColor={Colors.lightBackground}
              iconColor={Colors.textDark}
              iconName="mic-outline"
            />
          </View>

          {/* MAIN UPLOAD BUTTON */}
          <View style={styles.section}>
            <UploadButton
              onPick={() => {}}
              label="Add picture of your restaurant"
              textColor="#fff"
              iconName="camera-outline"
            />
          </View>

          {/* PHOTO SECTION */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Upload Photos</Text>

            <View style={styles.grid}>
              <ImageUploadButton
                label="Front Pic"
                value={images.front}
                onChange={(v: any) => setImages({ ...images, front: v })}
              />

              <ImageUploadButton
                label="Right Angle Pic"
                value={images.right}
                onChange={(v: any) => setImages({ ...images, right: v })}
              />

              <ImageUploadButton
                label="Left Angle Pic"
                value={images.left}
                onChange={(v: any) => setImages({ ...images, left: v })}
              />

              <ImageUploadButton
                label="Kitchen Pic"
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
    lineHeight: 20,
  },

  hint: {
    color: "#16a34a",
    fontWeight: "500",
    marginBottom: 8,
  },

  voiceBtn: {
    backgroundColor: "#ecfdf5",
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  voiceText: {
    color: "#16a34a",
    fontWeight: "600",
    fontSize: 15,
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

  saveBtn: {
    backgroundColor: "#65c33a",
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: "center",
    marginTop: "auto",
    marginBottom: 20,
  },

  saveText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
