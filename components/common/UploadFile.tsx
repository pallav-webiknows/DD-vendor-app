import React, { useState } from "react";
import {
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
import Toast from "react-native-toast-message";

type FileType =
  | "image"
  | "pdf"
  | "audio"
  | "csv"
  | "excel"
  | "spreadsheet"
  | "any";

type NormalizedFile = {
  uri: string;
  name: string;
  type: string;
  size?: number;
};

type UploadButtonProps = {
  label?: string;
  bgColor?: string;
  textColor?: string;
  iconName?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  height?: number;
  borderRadius?: number;
  fileType?: FileType;
  onPick: (file: NormalizedFile) => void;
  loading?: boolean;
  maxSizeMB?: number;
};

const DEFAULT_MAX_FILE_SIZE_MB = 5;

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
  maxSizeMB,
}) => {
  const [internalLoading, setInternalLoading] = useState(false);

  const isBusy = loading || internalLoading;

  const normalizeFile = (asset: any): NormalizedFile => {
    return {
      uri: asset.uri,
      name: asset.name || asset.fileName || `file-${Date.now()}`,
      type:
        asset.mimeType ??
        asset.type ??
        (fileType === "image"
          ? "image/jpeg"
          : fileType === "excel"
            ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            : "application/octet-stream"),
      size: asset.size,
    };
  };

  const validateSize = (size?: number) => {
    const limitMB = maxSizeMB ?? DEFAULT_MAX_FILE_SIZE_MB;
    if (!size) return true;

    const maxBytes = limitMB * 1024 * 1024;
    if (size > maxBytes) {
      Toast.show({
        type: "error",
        text1: "File too large",
        text2: `Please select a file smaller than ${limitMB} MB.`,
        visibilityTime: 3500,
      });
      return false;
    }

    return true;
  };

  const isValidExcelFile = (asset: any) => {
    const name = (asset?.name || asset?.fileName || "").toLowerCase();
    const mimeType = asset?.mimeType || "";

    const validExcelMimeTypes = [
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    return (
      name.endsWith(".xls") ||
      name.endsWith(".xlsx") ||
      validExcelMimeTypes.includes(mimeType)
    );
  };

  const isValidCsvFile = (asset: any) => {
    const name = (asset?.name || asset?.fileName || "").toLowerCase();
    const mimeType = asset?.mimeType || "";

    return (
      name.endsWith(".csv") ||
      ["text/csv", "application/csv", "application/vnd.ms-excel"].includes(
        mimeType,
      )
    );
  };

  const isValidSpreadsheetFile = (asset: any) => {
    return isValidCsvFile(asset) || isValidExcelFile(asset);
  };

  const pickFile = async () => {
    if (isBusy) return;

    try {
      setInternalLoading(true);

      if (fileType === "image") {
        const permission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
          Toast.show({
            type: "error",
            text1: "Permission required",
            text2: "Allow gallery access",
          });
          return;
        }

        await new Promise((resolve) => setTimeout(resolve, 200));

        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: false,
          quality: 0.9,
        });

        if (!result.canceled && result.assets?.length) {
          const asset = result.assets[0];
          const size = asset.fileSize ?? asset.size;

          if (!validateSize(size)) return;

          const file = normalizeFile(asset);
          onPick(file);
        }

        return;
      }

      const typeMap: Record<FileType, string | string[]> = {
        pdf: "application/pdf",
        audio: ["audio/*", "audio/mpeg", "audio/mp3", "audio/m4a"],
        csv: ["text/csv", "application/csv", "application/vnd.ms-excel"],
        excel: [
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ],
        spreadsheet: [
          "text/csv",
          "application/csv",
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ],
        any: "*/*",
        image: ["image/*"],
      };

      const result = await DocumentPicker.getDocumentAsync({
        type: typeMap[fileType],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets?.length) {
        const asset = result.assets[0];

        if (!validateSize(asset.size)) return;

        if (fileType === "excel" && !isValidExcelFile(asset)) {
          Toast.show({
            type: "error",
            text1: "Invalid file",
            text2: "Please select only .xls or .xlsx file",
          });
          return;
        }

        if (fileType === "csv" && !isValidCsvFile(asset)) {
          Toast.show({
            type: "error",
            text1: "Invalid file",
            text2: "Please select only .csv file",
          });
          return;
        }

        if (fileType === "spreadsheet" && !isValidSpreadsheetFile(asset)) {
          Toast.show({
            type: "error",
            text1: "Invalid file",
            text2: "Please select a CSV or Excel file",
          });
          return;
        }

        const file = normalizeFile(asset);
        onPick(file);
      }
    } catch (err) {
      console.log("File pick error:", err);
      Alert.alert("Error", "Failed to pick file");
    } finally {
      setInternalLoading(false);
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
      onPress={pickFile}
      disabled={isBusy}
      activeOpacity={0.85}
    >
      {isBusy ? (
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
