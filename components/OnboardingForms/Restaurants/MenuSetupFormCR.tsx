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

type VendorServiceType = "Restaurant" | "Catering";

const MAX_FILE_MB = 5;
const MAX_MENU_CARDS = 10;

const EXCEL_MIME = {
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xls: "application/vnd.ms-excel",
};

const MenuSetupFormRestaurant = ({ onSuccess }: StepFormProps) => {
  const {
    addVendorMenuSetup,
    actionLoading,
    menuSetupCompleted,
    getVendorMenuSetupStatus,
  } = useOnboardingStore();

  const [cuisine, setCuisine] = useState("");
  const [menuCards, setMenuCards] = useState<NormalizedFile[]>([]);
  const [vendorDocument, setVendorDocument] = useState<NormalizedFile | null>(
    null,
  );

  const [restaurantExcelFile, setRestaurantExcelFile] =
    useState<NormalizedFile | null>(null);
  const [cateringExcelFile, setCateringExcelFile] =
    useState<NormalizedFile | null>(null);

  const [error, setError] = useState("");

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

  const normalizeExcelFile = (file: any): NormalizedFile | null => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    if (!asset?.uri) return null;

    const rawName =
      asset.fileName || asset.name || asset.uri.split("/").pop() || "";
    const lowerName = rawName.toLowerCase();

    const isXlsx = lowerName.endsWith(".xlsx");
    const isXls = lowerName.endsWith(".xls");

    if (!isXlsx && !isXls) {
      Toast.show({
        type: "error",
        text1: "Invalid file",
        text2: "Only Excel files (.xls, .xlsx) are allowed",
      });
      return null;
    }

    return {
      uri: asset.uri.startsWith("file://") ? asset.uri : `file://${asset.uri}`,
      name: rawName || `menu-${Date.now()}.${isXlsx ? "xlsx" : "xls"}`,
      type: isXlsx ? EXCEL_MIME.xlsx : EXCEL_MIME.xls,
    };
  };

  const validateFileSize = (file: any, maxMB = MAX_FILE_MB): boolean => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    const size = asset?.fileSize || asset?.size || 0;

    if (size > maxMB * 1024 * 1024) {
      Toast.show({
        type: "error",
        text1: "File too large",
        text2: `Maximum ${maxMB}MB allowed`,
      });
      return false;
    }

    return true;
  };

  const handleMenuCardPick = (file: any) => {
    if (!validateFileSize(file)) return;

    if (menuCards.length >= MAX_MENU_CARDS) {
      Toast.show({
        type: "error",
        text1: "Limit reached",
        text2: `Maximum ${MAX_MENU_CARDS} menu cards allowed`,
      });
      return;
    }

    const normalized = normalizeImage(file);
    if (!normalized) return;

    setMenuCards((prev) =>
      prev.some((item) => item.uri === normalized.uri)
        ? prev
        : [...prev, normalized],
    );
    setError("");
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

  const handleExcelPick = (file: any, serviceType: VendorServiceType) => {
    if (!validateFileSize(file)) return;

    const normalized = normalizeExcelFile(file);
    if (!normalized) return;

    if (serviceType === "Restaurant") {
      setRestaurantExcelFile(normalized);
    } else {
      setCateringExcelFile(normalized);
    }

    setError("");
  };

  const removeMenuCard = (index: number) => {
    setMenuCards((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExcelFile = (serviceType: VendorServiceType) => {
    if (serviceType === "Restaurant") {
      setRestaurantExcelFile(null);
      return;
    }
    setCateringExcelFile(null);
  };

  const getShortFileName = (name: string, max = 22) => {
    if (name.length <= max) return name;
    return `${name.slice(0, 18)}...`;
  };

  const canSubmit = useMemo(() => {
    return (
      cuisine.trim().length > 0 ||
      menuCards.length > 0 ||
      restaurantExcelFile !== null ||
      cateringExcelFile !== null
    );
  }, [cuisine, menuCards, restaurantExcelFile, cateringExcelFile]);

  const uploadExcelByType = async (
    file: NormalizedFile,
    serviceType: VendorServiceType,
  ) => {
    const formData = new FormData();

    formData.append("excel_file", {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as any);

    formData.append("vendor_service_type", serviceType);
    console.log(formData);
    return menuApi.uploadMenu(formData);
  };

  const handleProceed = async () => {
    if (!canSubmit) {
      setError(
        "Please add Cuisine Type, Menu Card images, or upload Restaurant/Catering Excel files",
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

      const excelUploadTasks: Promise<any>[] = [];

      if (restaurantExcelFile) {
        excelUploadTasks.push(
          uploadExcelByType(restaurantExcelFile, "Restaurant"),
        );
      }

      if (cateringExcelFile) {
        excelUploadTasks.push(uploadExcelByType(cateringExcelFile, "Catering"));
      }

      if (excelUploadTasks.length > 0) {
        const results = await Promise.allSettled(excelUploadTasks);
        const failedCount = results.filter(
          (item) => item.status === "rejected",
        ).length;

        if (failedCount > 0) {
          Toast.show({
            type: "info",
            text1: "Menu saved",
            text2: `${failedCount} Excel upload failed. You can upload it later.`,
          });
        }
      }

      Toast.show({
        type: "success",
        text1: res?.message || "Menu setup saved successfully",
        text2: res?.starsEarned?.points
          ? `You earned ${res.starsEarned.points} points ⭐`
          : undefined,
      });

      onSuccess();
    } catch (e: any) {
      console.log("Menu setup error:", e);
      Toast.show({
        type: "error",
        text1: e?.message || "Something went wrong",
      });
    }
  };

  const downloadExcel = async () => {
    try {
      const sourceUrl =
        "https://dd-backend.webiknows.cloud/uploads/samples/excle-test-menu.xls";
      const fileUri = `${FileSystem.documentDirectory}sample-menu-items.xls`;

      await FileSystem.downloadAsync(sourceUrl, fileUri);

      await Sharing.shareAsync(fileUri, {
        mimeType: EXCEL_MIME.xls,
        dialogTitle: "Download Excel",
      });
    } catch (downloadError) {
      console.log("Download error:", downloadError);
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
        Menu Cards ({menuCards.length}/{MAX_MENU_CARDS})
      </Text>
      <Text
        style={{
          fontSize: fs(12),
          color: Colors.gray600,
          marginHorizontal: 8,
          marginBottom: 4,
        }}
      >
        You can upload multiple images (Max 10). minimum 1 image is required for
        menu setup.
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
            <View key={`${card.uri}-${index}`} style={styles.previewItem}>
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
        Upload Excel files separately for restaurant and catering menu items.
      </Text>

      <TouchableOpacity onPress={downloadExcel}>
        <Text style={styles.downloadText}>Download sample File</Text>
      </TouchableOpacity>

      <Text style={styles.subSectionTitle}>Restaurant Menu Excel</Text>
      <UploadButton
        label={
          restaurantExcelFile
            ? getShortFileName(restaurantExcelFile.name)
            : "Upload Restaurant Excel"
        }
        bgColor={Colors.primary}
        iconName="document-outline"
        iconColor={Colors.textLight}
        textColor={Colors.textLight}
        fileType="excel"
        onPick={(file: any) => handleExcelPick(file, "Restaurant")}
      />

      {restaurantExcelFile && (
        <TouchableOpacity onPress={() => removeExcelFile("Restaurant")}>
          <Text style={styles.removeCsv}>Remove Restaurant Excel</Text>
        </TouchableOpacity>
      )}
      <View style={{ height: 16 }} />
      <Text style={styles.subSectionTitle}>Catering Menu Excel</Text>
      <UploadButton
        label={
          cateringExcelFile
            ? getShortFileName(cateringExcelFile.name)
            : "Upload Catering Excel"
        }
        bgColor={Colors.primary}
        iconName="document-outline"
        iconColor={Colors.textLight}
        textColor={Colors.textLight}
        fileType="excel"
        onPick={(file: any) => handleExcelPick(file, "Catering")}
      />

      {cateringExcelFile && (
        <TouchableOpacity onPress={() => removeExcelFile("Catering")}>
          <Text style={styles.removeCsv}>Remove Catering Excel</Text>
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

export default MenuSetupFormRestaurant;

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
  subSectionTitle: {
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
    marginHorizontal: 8,
    marginTop: 12,
    marginBottom: 8,
    color: Colors.gray700,
  },
  previewContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: 16,
    marginVertical: 10,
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
    marginHorizontal: 16,
    marginTop: 6,
  },
});
