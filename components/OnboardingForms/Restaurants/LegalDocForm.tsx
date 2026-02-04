import { Colors, fontStyle } from "@/theme";
import { Alert, Image, StyleSheet, ScrollView, View, Text } from "react-native";
import React, { useEffect, useState } from "react";

import UploadButton from "@/components/common/UploadFile";
import { SelectionItem } from "@/components/common/selections";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";
import { Validators, FileValidators } from "@/utils/validator";
import Toast from "react-native-toast-message";

type StepFormProps = {
  onSuccess: () => void;
};

const MAX_FILE_MB = 5;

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

  /* ---------------- FILE HELPERS ---------------- */
  const getAsset = (file: any) =>
    Array.isArray(file?.assets) ? file.assets[0] : file;

  const getPreviewUri = (file: any) => getAsset(file)?.uri || null;

  const getFileName = (file: any) => getAsset(file)?.name || "";

  const getFileSize = (file: any) => getAsset(file)?.fileSize || 0;

  const validateFileSize = (file: any, maxMB = MAX_FILE_MB) => {
    const size = getFileSize(file);
    if (size > maxMB * 1024 * 1024) {
      return `File size must be under ${maxMB}MB`;
    }
    return null;
  };
  useEffect(() => {
    if (noFssai) {
      setFssaiFile(null);
    }
  }, [noFssai]);
  useEffect(() => {
    if (noGstin) {
      setGstin("");
    }
  }, [noGstin]);

  /* ---------------- VALIDATION ---------------- */
  const validateForm = () => {
    // PAN
    const panError = Validators.pan(pan.trim());
    if (panError) return panError;

    // GST
    const gstValue = gstin.trim();

    if (!noGstin) {
      if (!gstValue) return "Please enter GSTIN";
      const gstError = Validators.gst(gstValue);
      if (gstError) return gstError;
    }
    if (!noFssai && !needFssaiHelp) {
      if (!fssaiFile) return "Upload FSSAI or choose help option";
    }
    if (!aadhaarFile) return "Please upload Aadhaar";
    // FSSAI
    if (!noFssai) {
      if (!fssaiFile)
        return "Please upload FSSAI certificate or select 'I don’t have FSSAI'";

      const typeError = FileValidators.document(getFileName(fssaiFile));
      if (typeError) return typeError;

      const sizeError = validateFileSize(fssaiFile);
      if (sizeError) return sizeError;
    }

    // Trade License
    if (tradeFile) {
      const typeError = FileValidators.document(getFileName(tradeFile));
      if (typeError) return typeError;

      const sizeError = validateFileSize(tradeFile);
      if (sizeError) return sizeError;
    }

    // Aadhaar
    if (aadhaarFile) {
      const typeError = FileValidators.image(getFileName(aadhaarFile));
      if (typeError) return typeError;

      const sizeError = validateFileSize(aadhaarFile);
      if (sizeError) return sizeError;
    }

    // Hygiene Certificate
    if (hygieneFile) {
      const typeError = FileValidators.document(getFileName(hygieneFile));
      if (typeError) return typeError;

      const sizeError = validateFileSize(hygieneFile);
      if (sizeError) return sizeError;
    }

    return null;
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async () => {
    const error = validateForm();
    if (error) {
      Toast.show({ type: "error", text1: error });
      return;
    }

    try {
      const res = await addVendorLegalDocs({
        pan: pan.trim(),
        gstin: gstin.trim(),
        noGstin,
        fssaiFile,
        hygieneFile,
        tradeFile,
        aadhaarFile,
        noFssai, // ✅ ADD
        needFssaiHelp,
      });
      Toast.show({
        type: "success",
        text1: `${res?.message}`,
        text2: `You earned ${res?.starsEarned?.points} points ⭐`,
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
      {/* ================= FSSAI ================= */}
      <Section title="Food Safety License (FSSAI)">
        {!noFssai && (
          <>
            <Text style={styles.hintText}>**Only PDF Allowed</Text>
            <UploadButton
              label="Upload FSSAI Certificate"
              bgColor={Colors.lightBackground}
              iconName="document-text-outline"
              onPick={setFssaiFile}
            />
            {getPreviewUri(fssaiFile) && (
              <Preview uri={getPreviewUri(fssaiFile)} file={fssaiFile} />
            )}
          </>
        )}

        <SelectionItem
          type="checkbox"
          label="I don't have FSSAI Certificate"
          selected={noFssai}
          onPress={() => setNoFssai((p) => !p)}
        />

        <SelectionItem
          type="checkbox"
          label="Do you need help with FSSAI license?"
          selected={needFssaiHelp}
          onPress={() => setNeedFssaiHelp((p) => !p)}
        />

        {needFssaiHelp && (
          <Text style={styles.helperText}>
            Our team will contact you to assist with FSSAI registration.
          </Text>
        )}
      </Section>

      {/* ================= PAN & GST ================= */}
      <Section title="PAN & GSTIN Details">
        <FloatingInput
          label="Business / Owner PAN"
          value={pan}
          required
          placeholder="ABCDE1234F"
          autoCapitalize="characters"
          error={pan ? (Validators.pan(pan) ?? undefined) : undefined}
          onChange={setPan}
        />
        <Text style={styles.helperText}>Pan Card: ABCDE1234F</Text>
        {!noGstin && (
          <>
            <FloatingInput
              label="GSTIN"
              value={gstin}
              autoCapitalize="characters"
              editable={!noGstin}
              error={gstin ? (Validators.gst(gstin) ?? undefined) : undefined}
              onChange={setGstin}
            />
            <Text style={styles.helperText}>GST No: 22ABCDE1234F1Z5</Text>
          </>
        )}

        <SelectionItem
          type="checkbox"
          label="I don't have GSTIN number"
          selected={noGstin}
          onPress={() => setNoGstin((p) => !p)}
        />
      </Section>

      {/* ================= OTHER DOCS ================= */}
      <Section title="Trade License">
        <Text style={styles.hintText}>
          Only PDF Allowed (max 5 MB Allowed)*
        </Text>
        <UploadButton
          label="Upload Trade License"
          bgColor={Colors.lightBackground}
          iconName="document-text-outline"
          onPick={setTradeFile}
        />
        {getPreviewUri(tradeFile) && (
          <Preview uri={getPreviewUri(tradeFile)} file={tradeFile} />
        )}
      </Section>

      <Section title="Owner ID Proof (Aadhaar)">
        <Text style={styles.hintText}>
          Only PNG/JPG Allowed (max 5 MB Allowed)*
        </Text>
        <UploadButton
          label="Upload Aadhaar Card"
          bgColor={Colors.lightBackground}
          iconName="document-text-outline"
          onPick={setAadhaarFile}
        />
        {getPreviewUri(aadhaarFile) && (
          <Preview uri={getPreviewUri(aadhaarFile)} file={aadhaarFile} />
        )}
      </Section>
      <Section title="Basic Food Hygiene Certificate">
        <Text style={styles.hintText}>
          Only PDF Allowed (max 5 MB Allowed)*
        </Text>
        <UploadButton
          label="Upload Certificate"
          bgColor={Colors.lightBackground}
          iconName="document-text-outline"
          onPick={setHygieneFile}
        />
        {getPreviewUri(hygieneFile) && (
          <Preview uri={getPreviewUri(hygieneFile)} file={hygieneFile} />
        )}
      </Section>

      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        loading={actionLoading}
        disabled={!pan.trim()}
        onPress={handleSubmit}
        style={{ marginTop: 28 }}
      />
    </ScrollView>
  );
};

export default LegalDocForm;

/* ================= REUSABLE UI ================= */

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const Preview = ({ uri, file }: { uri: string; file?: any }) => {
  // Move these helpers INSIDE Preview component
  const getAsset = (f: any) => (Array.isArray(f?.assets) ? f.assets[0] : f);
  const getFileName = (f: any) => getAsset(f)?.name || "";

  const fileName = getFileName(file || {});
  const fileExt = fileName ? fileName.split(".").pop()?.toLowerCase() : null;

  // PDF: Show filename with icon
  if (fileExt === "pdf") {
    return (
      <View style={styles.previewContainer}>
        <View style={styles.pdfPlaceholder}>
          <Text style={styles.pdfIcon}>📄</Text>
          <Text style={styles.fileName} numberOfLines={1}>
            {fileName || "Document"}
          </Text>
        </View>
      </View>
    );
  }

  // Images: Show actual preview
  return (
    <View style={styles.previewContainer}>
      <Image source={{ uri }} style={styles.imagePreview} />
    </View>
  );
};

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    padding: 10,
    paddingBottom: 48,
    backgroundColor: Colors.textLight,
  },
  hintText: {
    fontSize: 11,
    fontFamily: fontStyle.regular,
    color: Colors.brandRed,
    marginBottom: 12,
    fontWeight: "600", // Small bold effect for "**"
  },
  section: {
    marginBottom: 24,
  },

  sectionTitle: {
    fontSize: 16,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  helperText: {
    fontSize: 12,
    color: Colors.gray600,
    marginLeft: 6,
    marginBottom: 12,
  },

  preview: {
    width: "100%",
    height: 130,
    borderRadius: 10,
    marginTop: 10,
    resizeMode: "contain",
    backgroundColor: Colors.gray100,
  },
  previewContainer: {
    width: "100%",
    height: 130,
    borderRadius: 10,
    marginTop: 10,
    backgroundColor: Colors.gray100,
    overflow: "hidden",
  },

  imagePreview: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
    resizeMode: "contain",
  },

  pdfPlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
  },

  pdfIcon: {
    fontSize: 32,
    marginBottom: 8,
  },

  fileName: {
    fontSize: 12,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    textAlign: "center",
    maxWidth: "90%",
  },
});
