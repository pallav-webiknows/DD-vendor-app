import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { fontStyle, Typography } from "@/theme";

type UploadButtonProps = {
  label?: string;
  bgColor?: string;
  textColor?: string;
  iconName?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  height?: number;
  borderRadius?: number;
  fileType?: "image" | "file";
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
  fileType = "file",
  onPick,
  loading = false,
}) => {
  const pickFile = async () => {
    try {
      if (fileType === "image") {
        const permission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) return;

        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 1,
        });

        if (!result.canceled) {
          onPick(result.assets[0]);
        }
      } else {
        const result = await DocumentPicker.getDocumentAsync({
          type: "*/*",
          copyToCacheDirectory: true,
        });

        if (result.assets?.length) {
          onPick(result.assets[0]);
        }
      }
    } catch (err) {
      console.log("File pick error:", err);
    }
  };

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
      onPress={() => pickFile()}
      disabled={loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          <Text style={[styles.text, { color: textColor }]}>{label}</Text>
          <Ionicons name={iconName} size={24} color={iconColor} />
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    marginVertical: 8,
  },
  text: {
    fontFamily: fontStyle.regular,
    fontSize: Typography.h3,
  },
});

export default UploadButton;
