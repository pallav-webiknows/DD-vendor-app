import React, { useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { Colors, fontStyle, Typography } from "@/theme";
import UploadButton from "@/components/common/UploadFile";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";

type StepFormProps = {
  onSuccess: () => void;
};

const MenuSetupForm = ({ onSuccess }: StepFormProps) => {
  /* ---------------- STORE ---------------- */
  const { addVendorMenuSetup, actionLoading } = useOnboardingStore();

  /* ---------------- STATES ---------------- */
  const [cuisine, setCuisine] = useState("");
  const [menuCards, setMenuCards] = useState<any[]>([]);
  const [csvFile, setCsvFile] = useState<any>(null);

  /* ---------------- SUBMIT ---------------- */
  const handleProceed = async () => {
    try {
      await addVendorMenuSetup({
        cuisine_type: cuisine,
        menu_cards: menuCards,
        menu_items_file: csvFile,
      });

      onSuccess();
    } catch (e) {
      console.error("Menu setup failed", e);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        {/* Cuisine */}
        <Text style={styles.label}>Cuisine Type</Text>
        <FloatingInput
          label="Add here"
          placeholder="Eg. Veg, South Indian"
          value={cuisine}
          required
          onChange={setCuisine}
        />

        {/* Upload Menu Cards (MULTIPLE) */}
        <Text style={styles.sectionLabel}>Upload menu cards</Text>
        <UploadButton
          label="Upload menu images"
          bgColor={Colors.primary}
          iconName="camera-outline"
          iconColor={Colors.textLight}
          textColor={Colors.textLight}
          fileType="image"
          onPick={(file) =>
            setMenuCards((prev) => {
              const normalized = Array.isArray(file) ? file : [file];
              return [...prev, ...normalized];
            })
          }
        />

        <View style={styles.divider} />

        {/* CSV Upload */}
        <Text style={styles.sectionLabel}>
          Upload menu items via CSV or Excel
        </Text>
        <UploadButton
          label="Upload CSV / Excel file"
          bgColor={Colors.primary}
          textColor={Colors.textLight}
          iconName="cloud-upload-outline"
          iconColor={Colors.textLight}
          onPick={setCsvFile}
        />

        <Text style={styles.helperText}>
          Rate card & images will be managed automatically
        </Text>
      </View>

      <PrimaryButton
        title={actionLoading ? "Uploading..." : "Proceed"}
        fullWidth
        onPress={handleProceed}
        disabled={actionLoading}
        style={{ marginBottom: 24 }}
      />
    </ScrollView>
  );
};

export default MenuSetupForm;

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
    backgroundColor: Colors.textLight,
  },
  card: {
    backgroundColor: Colors.textLight,
    borderRadius: 16,
    marginBottom: 24,
  },
  label: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginTop: 10,
  },
  sectionLabel: {
    fontSize: 15,
    fontFamily: fontStyle.regular,
    color: Colors.textDark,
    marginBottom: 14,
  },
  helperText: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 8,
    textAlign: "center",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.gray300,
    marginVertical: 20,
  },
});
