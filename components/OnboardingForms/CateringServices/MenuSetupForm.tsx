import React, { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  Image,
  Alert,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Colors, fontStyle, Typography } from "@/theme";
import UploadButton from "@/components/common/UploadFile";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";

import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

import Toast from "react-native-toast-message";
import { menuApi } from "@/api";
import { fs, lh } from "@/utils/scale";

type StepFormProps = {
  onSuccess: () => void;
};

type NormalizedFile = {
  uri: string;
  name: string;
  type: string;
};

const MenuSetupForm = ({ onSuccess }: StepFormProps) => {
  const {
    addVendorMenuSetup,
    actionLoading,
    menuSetupCompleted,
    getVendorMenuSetupStatus,
  } = useOnboardingStore();

  const [cuisine, setCuisine] = useState("");
  const [menuCards, setMenuCards] = useState<NormalizedFile[]>([]);
  const [excelFile, setExcelFile] = useState<NormalizedFile | null>(null);
  const [error, setError] = useState<string>("");
  const [vendorDocument, setVendorDocument] = useState<NormalizedFile | null>(
    null,
  );

  useEffect(() => {
    getVendorMenuSetupStatus();
  }, [getVendorMenuSetupStatus]);

  const normalizeImage = (file: any): NormalizedFile | null => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    if (!asset?.uri) return null;

    const uri = asset.uri.startsWith("file://")
      ? asset.uri
      : `file://${asset.uri}`;

    return {
      uri,
      name:
        asset.fileName ||
        asset.name ||
        uri.split("/").pop() ||
        `image-${Date.now()}.jpg`,
      type: asset.mimeType || asset.type || "image/jpeg",
    };
  };

  const validateFileSize = (file: any, maxMB = 5): boolean => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;

    if (asset?.fileSize && asset.fileSize > maxMB * 1024 * 1024) {
      Toast.show({
        type: "error",
        text1: "File too large",
        text2: `Maximum ${maxMB}MB allowed`,
      });
      return false;
    }

    if (asset?.size && asset.size > maxMB * 1024 * 1024) {
      Toast.show({
        type: "error",
        text1: "File too large",
        text2: `Maximum ${maxMB}MB allowed`,
      });
      return false;
    }

    return true;
  };

  const handleVendorDocumentPick = (file: any) => {
    if (!validateFileSize(file, 10)) return;

    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;

    if (!asset?.uri) return;

    const uri = asset.uri.startsWith("file://")
      ? asset.uri
      : `file://${asset.uri}`;

    setVendorDocument({
      uri,
      name:
        asset.fileName ||
        asset.name ||
        uri.split("/").pop() ||
        `menu-document-${Date.now()}`,
      type: asset.mimeType || asset.type || "application/octet-stream",
    });

    setError("");
  };
  const handleMenuCardPick = (file: any) => {
    if (!validateFileSize(file)) return;
    if (menuCards.length >= 10) {
      Toast.show({
        type: "error",
        text1: "Limit reached",
        text2: "Maximum 10 menu cards allowed",
      });
      return;
    }

    const normalized = normalizeImage(file);
    if (!normalized) return;

    setMenuCards((prev) =>
      prev.some((p) => p.uri === normalized.uri) ? prev : [...prev, normalized],
    );
    setError("");
  };

  const handleExcelPick = (file: any) => {
    if (!validateFileSize(file)) return;

    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    if (!asset?.uri) return;

    const name = asset.fileName || asset.name || "";
    const lowerName = name.toLowerCase();

    const isXlsx = lowerName.endsWith(".xlsx");
    const isXls = lowerName.endsWith(".xls");

    if (!isXlsx && !isXls) {
      Toast.show({
        type: "error",
        text1: "Invalid file",
        text2: "Only Excel files (.xls, .xlsx) are allowed",
      });
      return;
    }

    setExcelFile({
      uri: asset.uri.startsWith("file://") ? asset.uri : `file://${asset.uri}`,
      name,
      type: isXlsx
        ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        : "application/vnd.ms-excel",
    });

    setError("");
  };

  const removeMenuCard = (index: number) => {
    setMenuCards((prev) => prev.filter((_, i) => i !== index));
  };

  const canSubmit = useMemo(() => {
    return (
      cuisine.trim().length > 0 || menuCards.length > 0 || excelFile !== null
    );
  }, [cuisine, menuCards, excelFile]);

  const handleProceed = async () => {
    if (!canSubmit) {
      setError(
        "Please add Cuisine Type, Menu Card images, or upload Menu Items Excel",
      );
      return;
    }

    try {
      const formData = new FormData();
      if (cuisine.trim()) {
        formData.append("cuisine_type", cuisine.trim());
      }

      menuCards.forEach((card) => {
        formData.append("menu_cards", card as any);
      });

      if (vendorDocument) {
        formData.append("vendor_menu_document", {
          uri: vendorDocument.uri,
          name: vendorDocument.name,
          type: vendorDocument.type,
        } as any);
      }
      const res = await addVendorMenuSetup(formData);
      if (excelFile) {
        try {
          const excelFormData = new FormData();

          excelFormData.append("excel_file", {
            uri: excelFile.uri,
            name: excelFile.name,
            type: excelFile.type,
          } as any);

          await menuApi.uploadMenu(excelFormData);
        } catch {
          Toast.show({
            type: "info",
            text1: "Menu saved",
            text2: "Excel upload failed. You can upload it later.",
          });
        }
      }

      Toast.show({
        type: "success",
        text1: `${res?.message}`,
        text2: `You earned ${res?.starsEarned?.points} points ⭐`,
      });
      onSuccess();
    } catch (e: any) {
      console.log(e?.message);
      Toast.show({
        type: "error",
        text1: `${e?.message}`,
      });
    }
  };

  const downloadExcel = async () => {
    try {
      const fileUri = FileSystem.documentDirectory + "sample-menu-items.xlsx";

      await FileSystem.downloadAsync(
        "https://dd-backend.webiknows.cloud/uploads/samples/excle-test-menu.xls",
        fileUri,
      );

      await Sharing.shareAsync(fileUri, {
        mimeType:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        dialogTitle: "Download Excel",
      });
    } catch (error) {
      console.log("Download error:", error);
      Alert.alert("Error", "Failed to download Excel");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {menuSetupCompleted && (
        <View style={styles.completedBadge}>
          <Text style={styles.completedText}>✅ Menu Setup Completed</Text>
        </View>
      )}

      <Text style={styles.label}>Cuisine Type</Text>
      <Text style={styles.helperText}>
        Add cuisine type to help customers find your restaurant easily.
      </Text>

      <FloatingInput
        label="Cuisine Type"
        placeholder="Eg. North Indian, Chinese"
        value={cuisine}
        required
        onChange={setCuisine}
      />

      <Text style={styles.sectionLabel}>
        Menu Cards ({menuCards.length}/10)
      </Text>

      <UploadButton
        label="Upload Menu Card"
        bgColor={Colors.primary}
        iconName="camera-outline"
        iconColor={Colors.textLight}
        textColor={Colors.textLight}
        fileType="image"
        onPick={handleMenuCardPick}
      />

      {menuCards.length > 0 && (
        <View style={styles.previewContainer}>
          {menuCards.map((card, index) => (
            <View key={index} style={styles.previewItem}>
              <Image source={{ uri: card.uri }} style={styles.previewImage} />
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => removeMenuCard(index)}
              >
                <Text style={styles.removeText}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <View style={styles.divider} />

      <Text style={styles.sectionLabel}>Menu Items Excel</Text>
      <Text style={styles.helperText}>
        Upload Excel to add menu items in bulk.
      </Text>

      <TouchableOpacity onPress={downloadExcel}>
        <Text style={styles.downloadText}>Download sample File</Text>
      </TouchableOpacity>

      <UploadButton
        label={
          excelFile
            ? excelFile.name.length > 22
              ? excelFile.name.slice(0, 18) + "..."
              : excelFile.name
            : "Upload Excel"
        }
        bgColor={Colors.primary}
        iconName="document-outline"
        iconColor={Colors.textLight}
        textColor={Colors.textLight}
        fileType="excel"
        onPick={handleExcelPick}
      />

      {excelFile && (
        <TouchableOpacity onPress={() => setExcelFile(null)}>
          <Text style={styles.removeCsv}>Remove Excel</Text>
        </TouchableOpacity>
      )}

      <View style={styles.divider} />

      <Text style={styles.sectionLabel}>Existing Menu File (Optional)</Text>

      <Text style={styles.optionalNote}>
        Already have your menu in a document that isn't compatible with our
        Excel format? Upload it here and we'll use it for reference.
      </Text>
      <Text style={styles.formatNote}>
        Supported formats: PDF, DOC, XLSX, CSV, JPG, PNG etc. (Max 5MB, 1 file
        only)
      </Text>

      <UploadButton
        label={
          vendorDocument
            ? vendorDocument.name.length > 22
              ? vendorDocument.name.slice(0, 18) + "..."
              : vendorDocument.name
            : "Upload Existing Menu"
        }
        bgColor={Colors.primary}
        iconName="document-attach-outline"
        iconColor={Colors.textLight}
        textColor={Colors.textLight}
        fileType="any"
        onPick={handleVendorDocumentPick}
      />

      {vendorDocument && (
        <TouchableOpacity onPress={() => setVendorDocument(null)}>
          <Text style={styles.removeCsv}>Remove Document</Text>
        </TouchableOpacity>
      )}
      <PrimaryButton
        title={
          menuSetupCompleted
            ? "Completed"
            : actionLoading
              ? "Uploading..."
              : "Save & Proceed"
        }
        fullWidth
        loading={actionLoading}
        disabled={!canSubmit || menuSetupCompleted || actionLoading}
        onPress={handleProceed}
        style={styles.submitBtn}
      />
    </ScrollView>
  );
};

export default MenuSetupForm;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingBottom: 40,
    backgroundColor: Colors.textLight,
  },
  error: {
    color: Colors.brandRed,
    margin: 16,
  },
  completedBadge: {
    backgroundColor: "#d4edda",
    padding: 16,
    borderRadius: 12,
    margin: 16,
    alignItems: "center",
  },
  completedText: {
    color: "#155724",
    fontFamily: fontStyle.semiBold,
    fontSize: fs(16),
  },
  label: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
    marginHorizontal: 8,
  },
  sectionLabel: {
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
    marginHorizontal: 8,
    marginVertical: 4,
  },
  previewContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: 16,
    marginVertical: 10,
  },
  optionalNote: {
    fontSize: fs(12),
    marginHorizontal: 8,
    marginBottom: 12,
    lineHeight: lh(18),
  },

  formatNote: {
    fontSize: fs(11),
    color: Colors.gray600,
    fontFamily: fontStyle.bold,
    marginHorizontal: 8,
    marginBottom: 12,
    lineHeight: lh(17),
  },
  previewItem: {
    position: "relative",
    margin: 6,
  },
  previewImage: {
    width: 90,
    height: 90,
    borderRadius: 12,
  },
  removeBtn: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "#dc3545",
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  removeText: {
    color: "#fff",
    fontSize: fs(18),
    fontWeight: "bold",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.gray300,
    marginVertical: 24,
  },
  submitBtn: {
    marginTop: 24,
  },
  helperText: {
    fontSize: Typography.small,
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
    marginHorizontal: 8,
    marginBottom: 4,
  },
  downloadText: {
    fontSize: fs(12),
    color: Colors.primary,
    marginHorizontal: 8,
    marginBottom: 12,
    textDecorationLine: "underline",
  },
  removeCsv: {
    color: Colors.brandRed,
    marginHorizontal: 8,
    marginTop: 6,
  },
});
