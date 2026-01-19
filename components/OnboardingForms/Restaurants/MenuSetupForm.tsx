import React, { useEffect, useState } from "react";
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
  const [csvFile, setCsvFile] = useState<NormalizedFile | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    getVendorMenuSetupStatus();
  }, []);

  /* ---------------- HELPERS ---------------- */

  const normalizeImage = (file: any): NormalizedFile | null => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    if (!asset?.uri) return null;

    const uri = asset.uri.startsWith("file://")
      ? asset.uri
      : `file://${asset.uri}`;

    const name =
      asset.fileName ||
      asset.name ||
      uri.split("/").pop() ||
      `image-${Date.now()}.jpg`;

    const getMime = (u: string) => {
      if (u.endsWith(".png")) return "image/png";
      if (u.endsWith(".jpg") || u.endsWith(".jpeg")) return "image/jpeg";
      return "application/octet-stream";
    };

    return {
      uri,
      name,
      type: asset.mimeType || asset.type || getMime(uri),
    };
  };

  const validateFileSize = (file: any, maxSizeMB = 5): boolean => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    if (asset?.fileSize && asset.fileSize > maxSizeMB * 1024 * 1024) {
      Alert.alert("File too large", `Max ${maxSizeMB}MB allowed`);
      return false;
    }
    return true;
  };

  /* ---------------- HANDLERS ---------------- */

  const handleMenuCardPick = (file: any) => {
    if (!validateFileSize(file)) return;
    if (menuCards.length >= 10) {
      Alert.alert("Limit Reached", "Maximum 10 menu cards allowed");
      return;
    }

    const normalized = normalizeImage(file);
    if (!normalized) return;

    setMenuCards((prev) => [...prev, normalized]);
    setErrors((prev) => ({ ...prev, menuCards: "" }));
  };

  const handleCsvPick = (file: any) => {
    if (!validateFileSize(file)) return;

    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    if (!asset?.uri) return;

    setCsvFile({
      uri: asset.uri.startsWith("file://") ? asset.uri : `file://${asset.uri}`,
      name: asset.fileName || `menu_${Date.now()}.csv`,
      type: "text/csv",
    });

    setErrors((prev) => ({ ...prev, csv: "" }));
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!cuisine.trim() && menuCards.length === 0 && !csvFile) {
      newErrors.form =
        "At least cuisine type, menu cards, OR CSV file is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProceed = async () => {
    if (!validateForm()) return;

    try {
      const formData = new FormData();

      if (cuisine.trim()) {
        formData.append("cuisine_type", cuisine.trim());
      }

      menuCards.forEach((card) => {
        formData.append("menu_cards", card as any);
      });

      if (csvFile) {
        formData.append("menu_items_file", csvFile as any);
      }

      await addVendorMenuSetup(formData);

      Alert.alert("Success", "Menu setup completed successfully");
      onSuccess();
    } catch (e: any) {
      Alert.alert("Upload Failed", e?.message || "Something went wrong");
    }
  };

  const removeMenuCard = (index: number) => {
    setMenuCards((prev) => prev.filter((_, i) => i !== index));
  };

  /* ---------------- UI ---------------- */

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {errors.form && <Text style={styles.error}>{errors.form}</Text>}

      {menuSetupCompleted && (
        <View style={styles.completedBadge}>
          <Text style={styles.completedText}>✅ Menu Setup Completed</Text>
        </View>
      )}

      <Text style={styles.label}>Cuisine Type</Text>
      <FloatingInput
        label="Cuisine Type"
        placeholder="Eg. North Indian, Chinese"
        value={cuisine}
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

      <Text style={styles.sectionLabel}>Menu Items CSV</Text>

      <UploadButton
        label={csvFile ? csvFile.name : "Upload CSV"}
        bgColor={Colors.primary}
        iconName="document-outline"
        iconColor={Colors.textLight}
        textColor={Colors.textLight}
        onPick={handleCsvPick}
      />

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
    fontSize: 16,
  },
  label: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
    margin: 16,
  },
  sectionLabel: {
    fontSize: 16,
    fontFamily: fontStyle.medium,
    margin: 16,
  },
  previewContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: 16,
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
    top: -6,
    right: -6,
    backgroundColor: "#dc3545",
    borderRadius: 12,
    width: 28,
    height: 28,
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
  submitBtn: {
    marginHorizontal: 16,
  },
});
