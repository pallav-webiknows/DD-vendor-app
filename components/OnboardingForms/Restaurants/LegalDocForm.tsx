import { Colors, fontStyle } from "@/theme";
import { StyleSheet } from "react-native";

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
  /* -------------------- STATES -------------------- */
  const [fssaiFile, setFssaiFile] = useState<any>(null);
  const [tradeFile, setTradeFile] = useState<any>(null);
  const [aadhaarFile, setAadhaarFile] = useState<any>(null);

  const [noFssai, setNoFssai] = useState(false);
  const [needFssaiHelp, setNeedFssaiHelp] = useState(false);
  const [noGstin, setNoGstin] = useState(false);
  const [hygieneFile, setHygieneFile] = useState<any>(null);
  const [pan, setPan] = useState("");
  const [gstin, setGstin] = useState("");
  const { addVendorLegalDocs, actionLoading } = useOnboardingStore();
  /* -------------------- SUBMIT -------------------- */
  const handleSubmit = async () => {
    if (!pan) {
      alert("PAN is required");
      return;
    }

    if (!noGstin && !gstin) {
      alert("GSTIN is required or select 'No GSTIN'");
      return;
    }

    if (!noFssai && !fssaiFile) {
      alert("Please upload FSSAI certificate or select 'No FSSAI'");
      return;
    }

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
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* -------- FSSAI -------- */}
      <Text style={styles.sectionTitle}>Food Safety License (FSSAI)</Text>

      {!noFssai && (
        <UploadButton
          label="Upload here"
          bgColor={Colors.lightBackground}
          iconName="document-text-outline"
          textColor={Colors.primary}
          onPick={setFssaiFile}
        />
      )}

      <SelectionItem
        type="checkbox"
        label="I don't have a FSSAI Certificate"
        selected={noFssai}
        onPress={() => setNoFssai(!noFssai)}
      />

      <SelectionItem
        type="checkbox"
        label="Do you need any help on FSSAI License?"
        selected={needFssaiHelp}
        onPress={() => setNeedFssaiHelp(!needFssaiHelp)}
      />

      {/* -------- PAN & GST -------- */}
      <Text style={styles.sectionTitle}>PAN & GSTIN Details</Text>

      <FloatingInput
        label="Business/Owner PAN"
        value={pan}
        required
        autoCapitalize="characters"
        onChange={(e) => setPan(e.nativeEvent.text)}
      />

      <Text style={styles.helperText}>For e.g. (Card holder: DearDabba)</Text>

      {!noGstin && (
        <FloatingInput
          label="GSTIN"
          value={gstin}
          autoCapitalize="characters"
          onChange={(e) => setGstin(e.nativeEvent.text)}
        />
      )}

      <SelectionItem
        type="checkbox"
        label="I don't have a GSTIN number"
        selected={noGstin}
        onPress={() => setNoGstin(!noGstin)}
      />

      {/* -------- TRADE LICENSE -------- */}
      <Text style={styles.sectionTitle}>Trade License</Text>

      <UploadButton
        label="Upload here"
        bgColor={Colors.lightBackground}
        iconName="document-text-outline"
        textColor={Colors.primary}
        onPick={setTradeFile}
      />

      {/* -------- AADHAAR -------- */}
      <Text style={styles.sectionTitle}>Owner ID Proof</Text>

      <UploadButton
        label="Upload Aadhaar card here"
        bgColor={Colors.lightBackground}
        iconName="document-text-outline"
        textColor={Colors.primary}
        onPick={setAadhaarFile}
      />
      <Text style={styles.sectionTitle}>Basic Food Hygiene Certificate</Text>

      <UploadButton
        label="Upload here"
        bgColor={Colors.lightBackground}
        iconName="document-text-outline"
        textColor={Colors.primary}
        onPick={setHygieneFile}
      />
      {/* -------- SUBMIT -------- */}
      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        loading={actionLoading}
        onPress={() => handleSubmit()}
        style={{ marginTop: 24 }}
      />
    </ScrollView>
  );
};

export default LegalDocForm;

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
});
