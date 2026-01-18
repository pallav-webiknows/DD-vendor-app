import React, { useState, useEffect } from "react";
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

type StepFormProps = {
  onSuccess: () => void;
};

const MenuSetupForm = ({ onSuccess }: StepFormProps) => {
  const {
    addVendorMenuSetup,
    actionLoading,
    menuSetupCompleted,
    getVendorMenuSetupStatus,
  } = useOnboardingStore();

  // Form states
  const [cuisine, setCuisine] = useState("");
  const [menuCards, setMenuCards] = useState<any[]>([]);
  const [csvFile, setCsvFile] = useState<any>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Load status on mount
  useEffect(() => {
    getVendorMenuSetupStatus?.();
  }, []);

  // Preview URI helper
  const getPreviewUri = (file: any) => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    return asset?.uri || null;
  };

  // File size validation
  const validateFileSize = (file: any, maxSizeMB = 5): boolean => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    if (asset?.fileSize && asset.fileSize > maxSizeMB * 1024 * 1024) {
      Alert.alert("File too large", `Max ${maxSizeMB}MB allowed`);
      return false;
    }
    return true;
  };

  // CSV validation
  const handleCsvPick = (file: any) => {
    if (!validateFileSize(file)) return;

    const fileName = file?.fileName || "";
    if (!fileName.toLowerCase().match(/\.(csv|xlsx|xls)$/)) {
      Alert.alert("Invalid File", "Please select CSV or Excel file");
      return;
    }
    setCsvFile(file);
    setErrors((prev) => ({ ...prev, csv: "" }));
  };

  // Menu card handler
  const handleMenuCardPick = (file: any) => {
    if (!validateFileSize(file)) return;
    if (menuCards.length >= 10) {
      Alert.alert("Limit Reached", "Maximum 10 menu cards allowed");
      return;
    }

    const assets = Array.isArray(file.assets) ? file.assets : [file];
    const newCards = assets.slice(0, 10 - menuCards.length);
    setMenuCards((prev) => [...prev, ...newCards]);
    setErrors((prev) => ({ ...prev, menuCards: "" }));
  };

  // Form validation
  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!cuisine.trim() && menuCards.length === 0 && !csvFile) {
      newErrors.form =
        "At least cuisine type, menu cards, OR CSV file is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // FIXED SUBMIT HANDLER (matches backend exactly)
  const handleProceed = async () => {
    if (!validateForm()) return;

    try {
      const formData = new FormData();

      if (cuisine.trim()) {
        formData.append("cuisine_type", cuisine.trim());
      }

      menuCards.forEach((card, index) => {
        const asset = Array.isArray(card?.assets) ? card.assets[0] : card;

        if (!asset?.uri) return;

        formData.append("menu_cards", {
          uri: asset.uri,
          name: `menu_card_${index}.jpg`,
          type: asset.type ?? "image/jpeg",
        } as any);
      });

      if (csvFile) {
        const asset = Array.isArray(csvFile?.assets)
          ? csvFile.assets[0]
          : csvFile;

        if (asset?.uri) {
          formData.append("menu_items_file", {
            uri: asset.uri,
            name: asset.fileName ?? `menu-${Date.now()}.csv`,
            type: asset.type ?? "text/csv",
          } as any);
        }
      }

      await addVendorMenuSetup(formData);

      onSuccess();
    } catch (e: any) {
      console.error("❌ Menu setup error:", e);
      Alert.alert("Upload Failed", e?.message || "Please try again");
    }
  };

  const removeMenuCard = (index: number) => {
    setMenuCards((prev) => prev.filter((_, i) => i !== index));
  };

  const canAddCard = menuCards.length < 10;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Errors */}
      {errors.form && <Text style={styles.error}>{errors.form}</Text>}

      {/* Completed Badge */}
      {menuSetupCompleted && (
        <View style={styles.completedBadge}>
          <Text style={styles.completedText}>✅ Menu Setup Completed</Text>
        </View>
      )}

      {/* Cuisine Type */}
      <Text style={styles.label}>Cuisine Type</Text>
      <FloatingInput
        label="Cuisine Type"
        placeholder="Eg. North Indian, South Indian, Chinese"
        value={cuisine}
        onChange={setCuisine}
      />

      {/* Menu Cards */}
      <Text style={styles.sectionLabel}>
        Menu Cards <Text style={styles.counter}>({menuCards.length}/10)</Text>
      </Text>
      <UploadButton
        label={
          canAddCard
            ? `Upload Menu Card ${menuCards.length + 1}`
            : "Max 10 cards reached"
        }
        bgColor={Colors.primary}
        iconName="camera-outline"
        iconColor={Colors.textLight}
        textColor={Colors.textLight}
        fileType="image"
        onPick={handleMenuCardPick}
        // disabled={!canAddCard}
      />

      {/* Preview */}
      {menuCards.length > 0 && (
        <View style={styles.previewContainer}>
          {menuCards.map((card, index) => (
            <View key={index} style={styles.previewItem}>
              <Image
                source={{ uri: getPreviewUri(card) }}
                style={styles.previewImage}
              />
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

      {/* CSV Upload */}
      <Text style={styles.sectionLabel}>Menu Items CSV/Excel</Text>
      <UploadButton
        label={
          csvFile
            ? `Selected: ${csvFile.fileName || "menu.csv"}`
            : "Upload CSV/Excel"
        }
        bgColor={Colors.primary}
        textColor={Colors.textLight}
        iconName="document-outline"
        iconColor={Colors.textLight}
        onPick={handleCsvPick}
      />

      {/* Submit */}
      <PrimaryButton
        title={
          menuSetupCompleted
            ? "✅ Completed"
            : actionLoading
              ? "Uploading..."
              : "Save & Proceed"
        }
        fullWidth
        loading={actionLoading}
        disabled={menuSetupCompleted || actionLoading}
        onPress={handleProceed}
        style={styles.submitBtn}
      />
    </ScrollView>
  );
};

export default MenuSetupForm;

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingBottom: 40,
    backgroundColor: Colors.textLight,
  },
  completedBadge: {
    backgroundColor: Colors.lightBackground || "#d4edda",
    padding: 16,
    borderRadius: 12,
    margin: 16,
    alignItems: "center",
  },
  completedText: {
    color: Colors.primary || "#155724",
    fontFamily: fontStyle.semiBold,
    fontSize: 16,
  },
  label: {
    fontSize: Typography.h2 || 20,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 16,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginTop: 24,
    marginBottom: 12,
  },
  counter: {
    color: Colors.primary,
    fontWeight: "bold",
  },
  previewContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 16,
    marginBottom: 8,
  },
  previewItem: {
    position: "relative",
    margin: 6,
  },
  previewImage: {
    width: 90,
    height: 90,
    borderRadius: 12,
    backgroundColor: Colors.gray100,
  },
  removeBtn: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: Colors.brandRed || "#dc3545",
    borderRadius: 12,
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  removeText: {
    color: Colors.textLight || "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.gray300,
    marginVertical: 24,
  },
  submitBtn: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
});
