import React, { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Colors, fontStyle, Typography } from "@/theme";
import UploadButton from "@/components/common/UploadFile";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";
import Toast from "react-native-toast-message";
import { FontAwesome6 } from "@expo/vector-icons";
import ExcelUploadModal from "@/components/common/ExcelUploadModal";
import { menuApi } from "@/api/menu.api";

type StepFormProps = {
  onSuccess: () => void;
};

type NormalizedFile = {
  uri: string;
  name: string;
  type: string;
};

type ServiceExcelType = "restaurant" | "catering";

const MenuSetupFormCR = ({ onSuccess }: StepFormProps) => {
  const {
    addVendorMenuSetup,
    actionLoading,
    menuSetupCompleted,
    getVendorMenuSetupStatus,
  } = useOnboardingStore();

  const [cuisine, setCuisine] = useState("");
  const [menuCards, setMenuCards] = useState<NormalizedFile[]>([]);
  const [error, setError] = useState("");

  const [showExcelUpload, setShowExcelUpload] = useState(false);
  const [activeExcelType, setActiveExcelType] =
    useState<ServiceExcelType | null>(null);

  const [restaurantExcelUploaded, setRestaurantExcelUploaded] = useState(false);
  const [cateringExcelUploaded, setCateringExcelUploaded] = useState(false);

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

    return true;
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

  const removeMenuCard = (index: number) => {
    setMenuCards((prev) => prev.filter((_, i) => i !== index));
  };

  const openExcelUpload = (type: ServiceExcelType) => {
    setActiveExcelType(type);
    setShowExcelUpload(true);
  };

  const closeExcelUpload = () => {
    setShowExcelUpload(false);
    setActiveExcelType(null);
  };

  const handleExcelUpload = async (formData: FormData) => {
    if (!activeExcelType) {
      throw new Error("Service type not selected");
    }

    formData.append("service_type", activeExcelType);
    return menuApi.uploadMenu(formData);
  };

  const handleExcelUploadSuccess = () => {
    if (activeExcelType === "restaurant") {
      setRestaurantExcelUploaded(true);
    }

    if (activeExcelType === "catering") {
      setCateringExcelUploaded(true);
    }

    Toast.show({
      type: "success",
      text1: `${
        activeExcelType === "restaurant" ? "Restaurant" : "Catering"
      } menu uploaded successfully`,
    });

    closeExcelUpload();
    setError("");
  };

  const canSubmit = useMemo(() => {
    return (
      cuisine.trim().length > 0 ||
      menuCards.length > 0 ||
      restaurantExcelUploaded ||
      cateringExcelUploaded
    );
  }, [cuisine, menuCards, restaurantExcelUploaded, cateringExcelUploaded]);

  const handleProceed = async () => {
    if (!canSubmit) {
      setError(
        "Please add Cuisine Type, Menu Card images, or upload Restaurant/Catering Excel",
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

      formData.append(
        "restaurant_excel_uploaded",
        restaurantExcelUploaded ? "1" : "0",
      );
      formData.append(
        "catering_excel_uploaded",
        cateringExcelUploaded ? "1" : "0",
      );

      const res = await addVendorMenuSetup(formData);

      Toast.show({
        type: "success",
        text1: res?.message || "Menu setup saved",
        text2: `You earned ${res?.starsEarned?.points ?? 0} points ⭐`,
      });

      onSuccess();
    } catch (e: any) {
      console.log("Menu setup error:", e?.message);
      Toast.show({
        type: "error",
        text1: e?.message || "Something went wrong",
      });
    }
  };

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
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

        <Text style={styles.sectionLabel}>Bulk Menu Upload</Text>
        <Text style={styles.helperText}>
          Upload menu Excel separately for restaurant and catering service
          types.
        </Text>

        <View style={styles.excelButtonsContainer}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.excelButton}
            onPress={() => openExcelUpload("restaurant")}
          >
            <View style={styles.excelButtonLeft}>
              <FontAwesome6
                name="file-arrow-up"
                size={18}
                color={Colors.primary}
              />
              <Text style={styles.excelButtonText}>
                Upload Restaurant Excel
              </Text>
            </View>
            {restaurantExcelUploaded ? (
              <Text style={styles.uploadedTag}>Uploaded</Text>
            ) : null}
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.excelButton}
            onPress={() => openExcelUpload("catering")}
          >
            <View style={styles.excelButtonLeft}>
              <FontAwesome6
                name="file-arrow-up"
                size={18}
                color={Colors.primary}
              />
              <Text style={styles.excelButtonText}>Upload Catering Excel</Text>
            </View>
            {cateringExcelUploaded ? (
              <Text style={styles.uploadedTag}>Uploaded</Text>
            ) : null}
          </TouchableOpacity>
        </View>

        <PrimaryButton
          title={
            menuSetupCompleted
              ? "Completed"
              : actionLoading
                ? "Saving..."
                : "Save & Proceed"
          }
          fullWidth
          loading={actionLoading}
          disabled={!canSubmit || menuSetupCompleted || actionLoading}
          onPress={handleProceed}
          style={styles.submitBtn}
        />
      </ScrollView>

      <ExcelUploadModal
        visible={showExcelUpload}
        onClose={closeExcelUpload}
        title={
          activeExcelType === "restaurant"
            ? "Upload Restaurant Menu Excel"
            : "Upload Catering Menu Excel"
        }
        onUpload={handleExcelUpload}
        onSuccess={handleExcelUploadSuccess}
      />
    </>
  );
};

export default MenuSetupFormCR;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingBottom: 40,
    backgroundColor: Colors.textLight,
  },
  error: {
    color: Colors.brandRed,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
    fontFamily: fontStyle.medium,
    fontSize: Typography.small,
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
    fontSize: 16,
  },
  label: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
    marginHorizontal: 8,
    color: Colors.textDark,
  },
  sectionLabel: {
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
    marginHorizontal: 8,
    marginVertical: 4,
    color: Colors.textDark,
  },
  helperText: {
    fontSize: Typography.small,
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
    marginHorizontal: 8,
    marginBottom: 8,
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
  removeText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.gray300,
    marginVertical: 24,
  },
  excelButtonsContainer: {
    gap: 12,
    marginTop: 8,
  },
  excelButton: {
    marginHorizontal: 8,
    minHeight: 54,
    borderRadius: 12,
    backgroundColor: Colors.lightBackground,
    borderWidth: 1,
    borderColor: Colors.gray300,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  excelButtonLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    paddingRight: 12,
  },
  excelButtonText: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.small,
    color: Colors.primary,
  },
  uploadedTag: {
    fontFamily: fontStyle.semiBold,
    fontSize: 12,
    color: "#15803d",
    backgroundColor: "#dcfce7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: "hidden",
  },
  submitBtn: {
    marginTop: 24,
  },
});
