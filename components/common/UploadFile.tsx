import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { fontStyle, Typography } from "@/theme";

type FileType = "image" | "pdf" | "audio" | "csv" | "any";

type UploadButtonProps = {
  label?: string;
  bgColor?: string;
  textColor?: string;
  iconName?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  height?: number;
  borderRadius?: number;
  fileType?: FileType;
  onPick: (file: any) => void;
  loading?: boolean;
};

const UploadButton: React.FC<UploadButtonProps> = ({
  label = "Upload here",
  bgColor = "#59C33C",
  textColor = "#000",
  iconName = "cloud-upload-outline",
  iconColor = "#000",
  height = 56,
  borderRadius = 12,
  fileType = "any",
  onPick,
  loading = false,
}) => {
  /* ================= PICK HANDLER ================= */

  const pickFile = async () => {
    try {
      /* ---------- IMAGE ---------- */
      if (fileType === "image") {
        const permission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
          Alert.alert("Permission required", "Allow gallery access");
          return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 1,
        });

        if (!result.canceled && result.assets?.length) {
          onPick(result.assets[0]);
        }

        return;
      }

      /* ---------- MIME MAP ---------- */
      const typeMap: Record<FileType, string | string[]> = {
        pdf: "application/pdf",
        audio: "audio/*",
        csv: ["text/csv", "application/csv", "application/vnd.ms-excel"],
        any: "*/*",
        image: "*/*", // unused here
      };

      /* ---------- DOCUMENT PICK ---------- */
      const result = await DocumentPicker.getDocumentAsync({
        type: typeMap[fileType],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets?.length) {
        onPick(result.assets[0]);
      }
    } catch (err) {
      console.log("File pick error:", err);
      Alert.alert("Error", "Failed to pick file");
    }
  };

  /* ================= UI ================= */

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: bgColor,
          height,
          borderRadius,
        },
      ]}
      onPress={pickFile}
      disabled={loading}
      activeOpacity={0.85}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          <Text style={[styles.text, { color: textColor }]}>{label}</Text>
          <Ionicons name={iconName} size={22} color={iconColor} />
        </>
      )}
    </TouchableOpacity>
  );
};

export default UploadButton;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    marginVertical: 8,
  },
  text: {
    fontFamily: fontStyle.regular,
    fontSize: Typography.h3,
  },
});
