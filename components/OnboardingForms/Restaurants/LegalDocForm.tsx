import { Colors, fontStyle } from "@/theme";
import { Alert, Image, StyleSheet } from "react-native";

import React, { useState } from "react";
import { View, Text, ScrollView } from "react-native";

import UploadButton from "@/components/common/UploadFile";
import { SelectionItem } from "@/components/common/selections";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";
type StepFormProps = {
  onSuccess: () => void;
};
const LegalDocForm = ({ onSuccess }: StepFormProps) => {
  /* ---------------- STATES ---------------- */
  const [fssaiFile, setFssaiFile] = useState<any>(null);
  const [tradeFile, setTradeFile] = useState<any>(null);
  const [aadhaarFile, setAadhaarFile] = useState<any>(null);
  const [hygieneFile, setHygieneFile] = useState<any>(null);
  const [noFssai, setNoFssai] = useState(false);
  const [needFssaiHelp, setNeedFssaiHelp] = useState(false);
  const [noGstin, setNoGstin] = useState(false);
  const [pan, setPan] = useState("");
  const [gstin, setGstin] = useState("");

  const { addVendorLegalDocs, actionLoading } = useOnboardingStore();

  /* ---------------- NORMALIZE PREVIEW URI ---------------- */
  const getPreviewUri = (file: any) => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    return asset?.uri || null;
  };

  /* ---------------- FILE SIZE ---------------- */
  const getFileSize = (file: any) => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    return asset?.fileSize || null;
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async () => {
    // Validation
    if (!pan.trim()) {
      Alert.alert("Error", "PAN is required");
      return;
    }

    if (!noGstin && !gstin.trim()) {
      Alert.alert("Error", "GSTIN is required or select 'No GSTIN'");
      return;
    }

    if (!noFssai && !fssaiFile) {
      Alert.alert("Error", "FSSAI certificate required or select 'No FSSAI'");
      return;
    }

    // File size check (10MB like backend)
    const files = [fssaiFile, tradeFile, aadhaarFile, hygieneFile].filter(
      Boolean,
    );
    const oversizedFile = files.find((file) => {
      const size = getFileSize(file);
      return size && size > 10 * 1024 * 1024;
    });

    if (oversizedFile) {
      Alert.alert("Error", "Please select files under 10MB");
      return;
    }

    try {
      await addVendorLegalDocs({
        pan: pan.trim(),
        gstin: gstin.trim(),
        noGstin,
        fssaiFile,
        hygieneFile,
        tradeFile,
        aadhaarFile,
      });
      onSuccess();
    } catch (e: any) {
      Alert.alert(
        "Upload Failed",
        e?.response?.data?.message || "Failed to upload legal documents",
      );
    }
  };

  /* ---------------- RENDER ---------------- */
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* FSSAI Section */}
      <Text style={styles.sectionTitle}>Food Safety License (FSSAI)</Text>

      {!noFssai && (
        <>
          <UploadButton
            label="Upload FSSAI Certificate"
            bgColor={Colors.lightBackground}
            iconName="document-text-outline"
            onPick={setFssaiFile}
          />
          {getPreviewUri(fssaiFile) && (
            <Image
              source={{ uri: getPreviewUri(fssaiFile) }}
              style={styles.preview}
            />
          )}
        </>
      )}

      <SelectionItem
        type="checkbox"
        label="I don't have FSSAI Certificate"
        selected={noFssai}
        onPress={() => setNoFssai(!noFssai)}
      />

      {/* PAN & GST Section */}
      <Text style={styles.sectionTitle}>PAN & GSTIN Details</Text>

      <FloatingInput
        label="Business/Owner PAN *"
        value={pan}
        required
        autoCapitalize="characters"
        onChange={setPan}
      />

      {!noGstin && (
        <FloatingInput
          label="GSTIN"
          value={gstin}
          autoCapitalize="characters"
          onChange={setGstin}
        />
      )}

      <SelectionItem
        type="checkbox"
        label="I don't have GSTIN number"
        selected={noGstin}
        onPress={() => setNoGstin(!noGstin)}
      />

      {/* Other Documents */}
      <Text style={styles.sectionTitle}>Trade License</Text>
      <UploadButton label="Upload Trade License" onPick={setTradeFile} />
      {getPreviewUri(tradeFile) && (
        <Image
          source={{ uri: getPreviewUri(tradeFile) }}
          style={styles.preview}
        />
      )}

      <Text style={styles.sectionTitle}>Owner ID Proof (Aadhaar)</Text>
      <UploadButton label="Upload Aadhaar Card" onPick={setAadhaarFile} />
      {getPreviewUri(aadhaarFile) && (
        <Image
          source={{ uri: getPreviewUri(aadhaarFile) }}
          style={styles.preview}
        />
      )}

      <Text style={styles.sectionTitle}>Basic Food Hygiene Certificate</Text>
      <UploadButton label="Upload Certificate" onPick={setHygieneFile} />
      {getPreviewUri(hygieneFile) && (
        <Image
          source={{ uri: getPreviewUri(hygieneFile) }}
          style={styles.preview}
        />
      )}

      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        loading={actionLoading}
        disabled={!pan.trim()}
        onPress={handleSubmit}
        style={{ marginTop: 24 }}
      />
    </ScrollView>
  );
};

export default LegalDocForm;
/* ---------------- STYLES (Add preview) ---------------- */
const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
    backgroundColor: Colors.textLight,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginTop: 20,
    marginBottom: 12,
  },
  helperText: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 4,
    marginBottom: 12,
  },
  preview: {
    width: "100%",
    height: 120,
    borderRadius: 8,
    marginVertical: 8,
    resizeMode: "contain",
    backgroundColor: Colors.gray100,
  },
});
