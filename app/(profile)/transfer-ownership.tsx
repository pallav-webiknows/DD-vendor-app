import { View, Text, StyleSheet } from "react-native";
import React, { useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import BottomDrawer from "@/components/ui/BottomDrawer";
import CommonHeader from "@/components/common/stackHeader";
import { router } from "expo-router";
import { FloatingInput } from "@/components/common/FloatingInput";
import UploadButton from "@/components/common/UploadFile";
import { Colors, Typography } from "@/theme";
import { PrimaryButton } from "@/components/common/primaryButton";
import { fs } from "@/utils/scale";

const TransferOwnerShip = () => {
  // ---------------- STATES ----------------

  const [pan, setPan] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [address, setAddress] = useState("");

  const [panFile, setPanFile] = useState(null);

  const [gstin, setGstin] = useState("");
  const [fssai, setFssai] = useState("");

  const [accountHolderName, setAccountHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");

  const [errors, setErrors] = useState({});

  // ---------------- VALIDATIONS ----------------

  const validatePan = (pan) => /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan);

  const validateGST = (gst) =>
    gst === "" || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[A-Z0-9]{3}$/.test(gst);

  const validateIFSC = (ifsc) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc);

  const validateFSSAI = (num) => num === "" || /^[0-9]{14}$/.test(num);

  const validateAccount = (num) => /^[0-9]{9,18}$/.test(num);

  // ---------------- SUBMIT ----------------

  const handleProceed = () => {
    let newErrors = {};

    if (!pan) newErrors.pan = "PAN required";
    else if (!validatePan(pan)) newErrors.pan = "Invalid PAN";

    if (!ownerName) newErrors.ownerName = "Owner name required";

    if (!address) newErrors.address = "Address required";

    if (!panFile) newErrors.panFile = "Upload PAN card";

    if (!validateGST(gstin)) newErrors.gstin = "Invalid GSTIN";

    if (!validateFSSAI(fssai)) newErrors.fssai = "Invalid FSSAI";

    if (!accountHolderName) newErrors.name = "Account holder name required";

    if (!validateAccount(accountNumber))
      newErrors.account = "Account number must be 9–18 digits";

    if (!validateIFSC(ifscCode)) newErrors.ifsc = "Invalid IFSC code";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    console.log("Submit Data");
  };

  return (
    <GradientScreen>
      <CommonHeader
        title="Transfer Ownership"
        onBackPress={() => router.push("/(tabs)/profile")}
      />

      <BottomDrawer heightPercent={0.86}>
        {/* -------- OWNER DETAILS -------- */}
        <View style={{ padding: 8 }}>
          <Text style={styles.sectionTitle}>
            Add Details For Transfering Ownership
          </Text>

          <FloatingInput
            label="PAN Number Of Legal Entity"
            value={pan}
            required
            placeholder="ABCDE1234F"
            autoCapitalize="characters"
            error={errors.pan}
            onChange={(v) => {
              setPan(v.toUpperCase());
              if (errors.pan) setErrors((e) => ({ ...e, pan: undefined }));
            }}
          />

          <FloatingInput
            label="Name Of Legal Entity"
            value={ownerName}
            required
            error={errors.ownerName}
            onChange={(v) => {
              setOwnerName(v);
              if (errors.ownerName)
                setErrors((e) => ({ ...e, ownerName: undefined }));
            }}
          />

          <FloatingInput
            label="Address"
            value={address}
            required
            error={errors.address}
            onChange={(v) => {
              setAddress(v);
              if (errors.address)
                setErrors((e) => ({ ...e, address: undefined }));
            }}
          />

          <UploadButton
            fileType="image"
            label="Upload PAN card image"
            onPick={setPanFile}
            bgColor={Colors.lightBackground}
            textColor={Colors.darkGreen}
            iconColor={Colors.darkGreen}
          />

          {/* -------- GST -------- */}

          <View style={styles.sectionBox}>
            <Text style={styles.sectionTitle}>GST Information</Text>

            <FloatingInput
              label="GSTIN"
              value={gstin}
              autoCapitalize="characters"
              error={errors.gstin}
              onChange={(v) => {
                setGstin(v.toUpperCase());
                if (errors.gstin)
                  setErrors((e) => ({ ...e, gstin: undefined }));
              }}
            />
          </View>

          {/* -------- FSSAI -------- */}

          <View style={styles.sectionBox}>
            <Text style={styles.sectionTitle}>FSSAI Certificate</Text>

            <FloatingInput
              label="FSSAI Number"
              value={fssai}
              keyboardType="number-pad"
              error={errors.fssai}
              onChange={(v) => {
                setFssai(v);
                if (errors.fssai)
                  setErrors((e) => ({ ...e, fssai: undefined }));
              }}
            />
          </View>

          {/* -------- BANK DETAILS -------- */}

          <View style={styles.sectionBox}>
            <Text style={styles.sectionTitle}>Bank Details</Text>

            <FloatingInput
              label="Account holder name"
              value={accountHolderName}
              required
              error={errors.name}
              onChange={(v) => {
                setAccountHolderName(v);
                if (errors.name) setErrors((e) => ({ ...e, name: undefined }));
              }}
            />

            <Text style={styles.hintText}>
              Enter name exactly as per bank records
            </Text>

            <FloatingInput
              label="Account number"
              value={accountNumber}
              keyboardType="number-pad"
              required
              error={errors.account}
              onChange={(v) => {
                setAccountNumber(v);
                if (errors.account)
                  setErrors((e) => ({ ...e, account: undefined }));
              }}
            />

            <Text style={styles.hintText}>
              Enter 9–18 digit bank account number
            </Text>

            <FloatingInput
              label="IFSC Code"
              value={ifscCode}
              autoCapitalize="characters"
              maxLength={11}
              required
              error={errors.ifsc}
              onChange={(v) => {
                setIfscCode(v.toUpperCase());
                if (errors.ifsc) setErrors((e) => ({ ...e, ifsc: undefined }));
              }}
            />
          </View>

          <PrimaryButton title="Proceed" fullWidth onPress={handleProceed} />
        </View>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default TransferOwnerShip;

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: Typography.h3,
    fontWeight: "600",
    marginBottom: 12,
  },

  sectionBox: {
    marginTop: 20,
  },

  hintText: {
    fontSize: fs(12),
    color: "#888",
    marginBottom: 10,
  },
});
