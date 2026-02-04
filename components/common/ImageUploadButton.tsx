import React, { useState, useCallback } from "react";
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  Text,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle } from "@/theme";

/* ================= TYPES ================= */

export type UploadImageFile = {
  uri: string;
  name: string;
  type: string;
};

type ImageUploadButtonProps = {
  value?: UploadImageFile | null;
  onChange: (file: UploadImageFile) => void;
  size?: number;
  label?: string;
  disabled?: boolean;
};

/* ================= COMPONENT ================= */

const ImageUploadButton: React.FC<ImageUploadButtonProps> = ({
  value,
  onChange,
  size = 120,
  label = "Upload Image",
  disabled = false,
}) => {
  const [loading, setLoading] = useState(false);

  const pickImage = useCallback(async () => {
    if (disabled) return;

    try {
      setLoading(true);

      /* ---------- permissions ---------- */
      let { status } = await ImagePicker.getMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        const { status: requestStatus } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (requestStatus !== "granted") {
          Alert.alert(
            "Permission Required",
            "Please enable photo access in settings to select images.",
          );
          return;
        }
      }

      /* ---------- picker ---------- */
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        ...(Platform.OS === "android" && { selectionLimit: 1 }),
      });

      if (!result.canceled && result.assets?.length) {
        const asset = result.assets[0];

        /* ---------- normalize for FormData ---------- */
        const normalized: UploadImageFile = {
          uri: asset.uri.startsWith("file://")
            ? asset.uri
            : `file://${asset.uri}`,
          name: asset.fileName || `image-${Date.now()}.jpg`,
          type: asset.mimeType || "image/jpeg",
        };

        onChange(normalized);
      }
    } catch (error: any) {
      console.error("Image pick error:", error);
      Alert.alert("Error", "Failed to pick image. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [disabled, onChange]);

  /* ================= UI ================= */

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { width: size, height: size },
        disabled && styles.disabled,
      ]}
      onPress={pickImage}
      activeOpacity={0.8}
      disabled={loading || disabled}
    >
      {loading ? (
        <ActivityIndicator color={Colors.primary} size="small" />
      ) : value ? (
        <Image
          source={{ uri: value.uri }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.placeholder}>
          <Ionicons
            name="cloud-upload-outline"
            size={32}
            color={Colors.gray600}
          />
          <Text style={styles.label} numberOfLines={2}>
            {label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default ImageUploadButton;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.gray100,
    overflow: "hidden",
  },
  placeholder: {
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    padding: 12,
  },
  label: {
    fontSize: 12,
    color: Colors.gray600,
    textAlign: "center",
    fontFamily: fontStyle.regular,
    lineHeight: 14,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  disabled: {
    opacity: 0.5,
  },
});
