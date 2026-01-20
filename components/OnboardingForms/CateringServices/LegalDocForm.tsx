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
  const [needFssaiHelp, setNeedFssaiHelp] = useState(false); // ✅ NEW STATE
  const [noGstin, setNoGstin] = useState(false);

  const [pan, setPan] = useState("");
  const [gstin, setGstin] = useState("");

  const { addVendorLegalDocs, actionLoading } = useOnboardingStore();

  /* ---------------- HELPERS ---------------- */
  const getPreviewUri = (file: any) => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    return asset?.uri || null;
  };

  const getFileSize = (file: any) => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    return asset?.fileSize || null;
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async () => {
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

    const files = [fssaiFile, tradeFile, aadhaarFile, hygieneFile].filter(
      Boolean,
    );
    const oversized = files.find(
      (file) => getFileSize(file) && getFileSize(file)! > 10 * 1024 * 1024,
    );

    if (oversized) {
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
      {/* ================= FSSAI ================= */}
      <Section title="Food Safety License (FSSAI)">
        {!noFssai && (
          <>
            <UploadButton
              label="Upload FSSAI Certificate"
              bgColor={Colors.lightBackground}
              iconName="document-text-outline"
              onPick={setFssaiFile}
            />
            {getPreviewUri(fssaiFile) && (
              <Preview uri={getPreviewUri(fssaiFile)} />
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
          onPress={() => setNoGstin((p) => !p)}
        />
      </Section>

      {/* ================= OTHER DOCS ================= */}
      <Section title="Trade License">
        <UploadButton
          label="Upload Trade License"
          bgColor={Colors.lightBackground}
          iconName="document-text-outline"
          onPick={setTradeFile}
        />
        {getPreviewUri(tradeFile) && <Preview uri={getPreviewUri(tradeFile)} />}
      </Section>

      <Section title="Owner ID Proof (Aadhaar)">
        <UploadButton
          label="Upload Aadhaar Card"
          bgColor={Colors.lightBackground}
          iconName="document-text-outline"
          onPick={setAadhaarFile}
        />
        {getPreviewUri(aadhaarFile) && (
          <Preview uri={getPreviewUri(aadhaarFile)} />
        )}
      </Section>

      <Section title="Basic Food Hygiene Certificate">
        <UploadButton
          label="Upload Certificate"
          bgColor={Colors.lightBackground}
          iconName="document-text-outline"
          onPick={setHygieneFile}
        />
        {getPreviewUri(hygieneFile) && (
          <Preview uri={getPreviewUri(hygieneFile)} />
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

const Preview = ({ uri }: { uri: string }) => (
  <Image source={{ uri }} style={styles.preview} />
);

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    padding: 10,
    paddingBottom: 48,
    backgroundColor: Colors.textLight,
  },

  section: {
    marginBottom: 24,
  },

  sectionTitle: {
    fontSize: 16,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginBottom: 12,
  },

  helperText: {
    fontSize: 12,
    color: Colors.gray600,
    marginTop: 6,
    marginLeft: 6,
  },

  preview: {
    width: "100%",
    height: 130,
    borderRadius: 10,
    marginTop: 10,
    resizeMode: "contain",
    backgroundColor: Colors.gray100,
  },
});
