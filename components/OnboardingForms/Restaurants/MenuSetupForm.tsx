import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Colors, fontStyle } from "@/theme";
import UploadButton from "@/components/common/UploadFile";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
type StepFormProps = {
  onSuccess: () => void;
};
const MenuSetupForm = ({ onSuccess }: StepFormProps) => {
  /* ---------------- STATES ---------------- */
  const [cuisine, setCuisine] = useState("");
  const [businessCategory, setBusinessCategory] = useState("");

  const [menuCard, setMenuCard] = useState<any>(null);
  const [categoryMenuCard, setCategoryMenuCard] = useState<any>(null);
  const [csvFile, setCsvFile] = useState<any>(null);

  /* ---------------- SUBMIT ---------------- */
  const handleProceed = () => {
    const payload = {
      cuisineType: cuisine,
      businessCategory,
      menuCard,
      categoryMenuCard,
      csvFile,
    };
onSuccess()
    console.log("Menu Setup Payload:", payload);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* -------- CARD -------- */}
      <View style={styles.card}>
        {/* Cuisine */}
        <Text style={styles.label}>Cuisine Type</Text>
        <FloatingInput
          label="Add here"
          placeholder="Eg. veg"
          value={cuisine}
          required
          onChange={setCuisine}
        />

        {/* Upload Menu Card */}
        <Text style={styles.sectionLabel}>
          Upload menu card
        </Text>
        <UploadButton
          label="Upload your menu here"
          bgColor={Colors.primary}
          iconName="camera-outline"
          iconColor={Colors.textLight}
          textColor={Colors.textLight}
          fileType="image"
          onPick={setMenuCard}
        />

        {/* Business Category */}
        <Text style={styles.label}>Business Category</Text>
        <FloatingInput
          label="Add here"
          value={businessCategory}
          required
          onChange={setBusinessCategory}
        />

        {/* Business Category Menu */}
        <Text style={styles.sectionLabel}>
          Business Category menu card
        </Text>
        <UploadButton
          label="Add here"
          bgColor={Colors.primary}
          iconName="camera-outline"
          iconColor={Colors.textLight}
          textColor={Colors.textLight}
          fileType="image"
          onPick={setCategoryMenuCard}
        />

        <View style={styles.divider} />

        {/* CSV Upload */}
        <Text style={styles.sectionLabel}>
          Upload menu items via CSV or excel file.
        </Text>

        <UploadButton
          label="Upload your CSV or Excel file"
          bgColor={Colors.primary}
          textColor={Colors.textLight}
          iconName="cloud-upload-outline"
          iconColor={Colors.textLight}
          onPick={setCsvFile}
        />

        <Text style={styles.helperText}>
          Rate card & images will be managed & automated by DearDabba
        </Text>
      </View>

      {/* Proceed */}
      <PrimaryButton
        title="Proceed"
        fullWidth
        onPress={handleProceed}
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
    padding: 16,
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginBottom: 8,
    marginTop: 16,
  },
  sectionLabel: {
    fontSize: 15,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginTop: 20,
    marginBottom: 12,
  },
  helperText: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 8,
    textAlign: "center",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 20,
  },
});
