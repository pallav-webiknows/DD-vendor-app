import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { Colors, fontStyle, Typography } from "@/theme";
import UploadButton from "@/components/common/UploadFile";
import { SelectionItem } from "@/components/common/selections";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";
import { Validators, FileValidators } from "@/utils/validator";

type StepFormProps = {
  onSuccess: () => void;
};

const LegalDocForm = ({ onSuccess }: StepFormProps) => {
  /* -------------------- STATES -------------------- */
  const [pan, setPan] = useState("");
  const [gstin, setGstin] = useState("");
  const [noGstin, setNoGstin] = useState(false);

  const [fssaiFile, setFssaiFile] = useState<any>(null);
  const [hygieneFile, setHygieneFile] = useState<any>(null);
  const [tradeFile, setTradeFile] = useState<any>(null);
  const [aadhaarFile, setAadhaarFile] = useState<any>(null);

  const [errors, setErrors] = useState<Record<string, string | null>>({});

  const { addVendorLegalDocs, actionLoading } = useOnboardingStore();

  /* -------------------- VALIDATION -------------------- */
  const validateForm = () => {
    const e: Record<string, string | null> = {};

    e.pan = Validators.pan(pan);

    if (!noGstin) {
      e.gstin = Validators.gst(gstin);
    }

    e.fssaiFile = FileValidators.document(fssaiFile?.name);
    e.hygieneFile = FileValidators.document(hygieneFile?.name);
    e.tradeFile = FileValidators.document(tradeFile?.name);
    e.aadhaarFile = FileValidators.document(aadhaarFile?.name);

    Object.keys(e).forEach((k) => e[k] == null && delete e[k]);

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* -------------------- SUBMIT -------------------- */
  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      await addVendorLegalDocs({
        pan,
        gstin,
        noGstin,
        fssaiFile,
        hygieneFile,
        tradeFile,
        aadhaarFile,
      });

      onSuccess();
    } catch (e: any) {
      alert(e?.response?.data?.message || "Failed to upload legal documents");
    }
  };

  /* -------------------- RENDER -------------------- */
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* ---------------- FSSAI ---------------- */}
      <Text style={styles.title}>Food Safety License (FSSAI)</Text>

      <UploadButton
        label="Upload FSSAI Certificate"
        bgColor={Colors.lightBackground}
        iconName="document-text-outline"
        textColor={Colors.primary}
        onPick={(file) => {
          setFssaiFile(file);
          if (errors.fssaiFile) setErrors((p) => ({ ...p, fssaiFile: null }));
        }}
      />

      {errors.fssaiFile && <Text style={styles.error}>{errors.fssaiFile}</Text>}

      {/* ---------------- PAN & GST ---------------- */}
      <Text style={styles.title}>PAN & GSTIN Details</Text>

      <FloatingInput
        label="Business / Owner PAN"
        value={pan}
        autoCapitalize="characters"
        required
        onChange={(e) => {
          setPan(e.nativeEvent.text);
          if (errors.pan) setErrors((p) => ({ ...p, pan: null }));
        }}
        error={errors.pan}
      />

      {!noGstin && (
        <FloatingInput
          label="GSTIN"
          value={gstin}
          autoCapitalize="characters"
          onChange={(e) => {
            setGstin(e.nativeEvent.text);
            if (errors.gstin) setErrors((p) => ({ ...p, gstin: null }));
          }}
          error={errors.gstin}
        />
      )}

      <SelectionItem
        type="checkbox"
        label="I don't have a GSTIN number"
        selected={noGstin}
        onPress={() => setNoGstin(!noGstin)}
      />

      {/* ---------------- TRADE LICENSE ---------------- */}
      <Text style={styles.title}>Trade License</Text>

      <UploadButton
        label="Upload Trade License"
        bgColor={Colors.lightBackground}
        iconName="document-text-outline"
        textColor={Colors.primary}
        onPick={(file) => {
          setTradeFile(file);
          if (errors.tradeFile) setErrors((p) => ({ ...p, tradeFile: null }));
        }}
      />

      {errors.tradeFile && <Text style={styles.error}>{errors.tradeFile}</Text>}

      {/* ---------------- OWNER ID ---------------- */}
      <Text style={styles.title}>Owner ID Proof</Text>

      <UploadButton
        label="Upload Aadhaar / ID Proof"
        bgColor={Colors.lightBackground}
        iconName="document-text-outline"
        textColor={Colors.primary}
        onPick={(file) => {
          setAadhaarFile(file);
          if (errors.aadhaarFile)
            setErrors((p) => ({ ...p, aadhaarFile: null }));
        }}
      />

      {errors.aadhaarFile && (
        <Text style={styles.error}>{errors.aadhaarFile}</Text>
      )}

      {/* ---------------- HYGIENE CERT ---------------- */}
      <Text style={styles.title}>Basic Food Hygiene Certificate</Text>

      <UploadButton
        label="Upload Hygiene Certificate"
        bgColor={Colors.lightBackground}
        iconName="document-text-outline"
        textColor={Colors.primary}
        onPick={(file) => {
          setHygieneFile(file);
          if (errors.hygieneFile)
            setErrors((p) => ({ ...p, hygieneFile: null }));
        }}
      />

      {errors.hygieneFile && (
        <Text style={styles.error}>{errors.hygieneFile}</Text>
      )}

      {/* ---------------- SUBMIT ---------------- */}
      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        loading={actionLoading}
        onPress={() => handleSubmit()}
        style={{ marginTop: 32 }}
      />
    </ScrollView>
  );
};

export default LegalDocForm;

/* -------------------- STYLES -------------------- */
const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
    backgroundColor: Colors.textLight,
  },
  title: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginTop: 20,
    marginBottom: 12,
  },
  error: {
    color: "red",
    fontSize: 12,
    marginTop: 4,
  },
});
