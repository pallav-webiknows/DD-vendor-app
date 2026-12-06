import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Modal,
  Pressable,
} from "react-native";

import { Colors, fontStyle } from "@/theme";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { SelectionItem } from "@/components/common/selections";
import { useOnboardingStore } from "@/store/onboarding.store";
import { Validators } from "@/utils/validator";
import Toast from "react-native-toast-message";
import { fs, lh } from "@/utils/scale";

/* ---------------- TYPES ---------------- */

type PaymentPeriod = "daily" | "weekly" | "fortnightly" | "monthly";

type BankPaymentPayload = {
  payment_type: "bank";
  payment_details: {
    account_holder_name: string;
    account_number: string;
    ifsc_code: string;
    bank_name: string;
  };
  payout_period: PaymentPeriod;
  confirm?: "true";
};

type VerificationResponse = {
  success: boolean;
  message: string;
  requires_confirmation?: boolean;
  payment_type: "bank";
  payout_period: string;
  verification_status?: string;
  verified_details?: {
    account_holder_name?: string;
    account_number?: string;
    ifsc?: string;
    bank_name?: string;
    verified_name?: string;
    verified_at?: string | null;
  };
  starsEarned?: {
    stars: number;
    points: number;
  };
};

type StepFormProps = {
  onSuccess: () => void;
};

/* ---------------- CONSTANTS ---------------- */

const PAYMENT_OPTIONS: {
  label: string;
  value: PaymentPeriod;
}[] = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Fortnightly", value: "fortnightly" },
  { label: "Monthly", value: "monthly" },
];

/* ---------------- COMPONENT ---------------- */

const BanknPayForm = ({ onSuccess }: StepFormProps) => {
  /* ---------------- BANK STATES ---------------- */

  const [accountHolderName, setAccountHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");

  const [errors, setErrors] = useState<{
    name?: string;
    account?: string;
    ifsc?: string;
  }>({});

  /* ---------------- PAYMENT STATE ---------------- */

  const [paymentPeriod, setPaymentPeriod] = useState<PaymentPeriod>("daily");

  const { addVendorPayment, actionLoading } = useOnboardingStore();

  /* ---------------- VERIFICATION STATE ---------------- */

  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const [verificationData, setVerificationData] =
    useState<VerificationResponse | null>(null);

  const [pendingPayload, setPendingPayload] =
    useState<BankPaymentPayload | null>(null);

  /* ---------------- FIRST API CALL ---------------- */

  const handleSubmit = async () => {
    const newErrors: typeof errors = {};

    const nameError = Validators.name(accountHolderName, "Account holder name");

    if (nameError) newErrors.name = nameError;

    const accError = Validators.accountNumber(accountNumber);
    if (accError) newErrors.account = accError;

    const ifscError = Validators.ifsc(ifscCode);
    if (ifscError) newErrors.ifsc = ifscError;

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    const payload: BankPaymentPayload = {
      payment_type: "bank",
      payment_details: {
        account_holder_name: accountHolderName.trim(),
        account_number: accountNumber.trim(),
        ifsc_code: ifscCode.trim().toUpperCase(),
        bank_name: "SBI", // Replace with actual bank name if available
      },
      payout_period: paymentPeriod,
    };

    try {
      // FIRST CALL: Verify payment details
      const res = await addVendorPayment(payload);
      console.log("Verification Response:", res);
      if (res?.success && res?.requires_confirmation) {
        // Save original payload for second API call
        setPendingPayload(payload);

        // Save backend verification response
        setVerificationData(res);

        // Open confirmation modal
        setShowVerificationModal(true);

        return;
      }

      // Handle unexpected or direct success response
      if (res?.success) {
        Toast.show({
          type: "success",
          text1: res.message,
        });

        onSuccess();
        return;
      }

      throw new Error(res?.message || "Payment verification failed");
    } catch (e: any) {
      Alert.alert(
        "Error",
        e?.response?.data?.message ||
          e?.message ||
          "Failed to verify payment details",
      );
    }
  };

  /* ---------------- SECOND API CALL ---------------- */

  const handleConfirmPayment = async () => {
    if (!pendingPayload) return;

    try {
      // SECOND CALL: Confirm previously verified details
      const confirmPayload: BankPaymentPayload = {
        ...pendingPayload,
        confirm: "true",
      };

      const res = await addVendorPayment(confirmPayload);

      if (!res?.success) {
        throw new Error(res?.message || "Payment setup confirmation failed");
      }

      // Close modal and clear temporary data
      setShowVerificationModal(false);
      setVerificationData(null);
      setPendingPayload(null);

      Toast.show({
        type: "success",
        text1: res.message,
        text2: `You earned ${res?.starsEarned?.points ?? 0} points ⭐`,
      });

      onSuccess();
    } catch (e: any) {
      Alert.alert(
        "Error",
        e?.response?.data?.message ||
          e?.message ||
          "Failed to confirm payment details",
      );
    }
  };

  /* ---------------- EDIT DETAILS ---------------- */

  const handleEditDetails = () => {
    setShowVerificationModal(false);
    setVerificationData(null);
    setPendingPayload(null);
  };

  /* ---------------- RENDER ---------------- */

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* -------- BANK DETAILS -------- */}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Bank Details</Text>

          <FloatingInput
            label="Account holder name"
            value={accountHolderName}
            required
            error={errors.name}
            onChange={(v) => {
              setAccountHolderName(v);

              if (errors.name) {
                setErrors((e) => ({
                  ...e,
                  name: undefined,
                }));
              }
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
            maxLength={18}
            error={errors.account}
            onChange={(v) => {
              setAccountNumber(v);

              if (errors.account) {
                setErrors((e) => ({
                  ...e,
                  account: undefined,
                }));
              }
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

              if (errors.ifsc) {
                setErrors((e) => ({
                  ...e,
                  ifsc: undefined,
                }));
              }
            }}
          />

          <Text style={styles.hintText}>Format: SBIN0001234</Text>
        </View>

        {/* -------- PAYMENT SETUP -------- */}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Select Your Time Period</Text>

          {PAYMENT_OPTIONS.map((item) => (
            <SelectionItem
              key={item.value}
              type="radio"
              label={item.label}
              selected={paymentPeriod === item.value}
              onPress={() => setPaymentPeriod(item.value)}
            />
          ))}
        </View>

        <Text style={styles.infoText}>
          Your payment will be credited by 11:59 PM
        </Text>

        {/* -------- SUBMIT -------- */}

        <PrimaryButton
          title="Save & Proceed"
          fullWidth
          loading={actionLoading}
          onPress={handleSubmit}
        />
      </ScrollView>

      {/* ===================================
          VERIFICATION CONFIRMATION MODAL
      =================================== */}

      <Modal
        visible={showVerificationModal}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={handleEditDetails}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {/* HEADER */}

            <View style={styles.modalHeader}>
              <View style={styles.successIcon}>
                <Text style={styles.successIconText}>✓</Text>
              </View>

              <Text style={styles.modalTitle}>Verify Bank Details</Text>

              <Text style={styles.modalSubtitle}>
                {verificationData?.message ||
                  "Please review your verified bank details."}
              </Text>
            </View>

            {/* VERIFIED DETAILS */}

            <View style={styles.verifiedCard}>
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedBadgeText}>
                  ✓ Verification Details
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Account Holder</Text>

                <Text style={styles.detailValue}>
                  {verificationData?.verified_details?.verified_name ||
                    verificationData?.verified_details?.account_holder_name ||
                    "--"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Account Number</Text>

                <Text style={styles.detailValue}>
                  {verificationData?.verified_details?.account_number || "--"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>IFSC Code</Text>

                <Text style={styles.detailValue}>
                  {verificationData?.verified_details?.ifsc || "--"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Bank Name</Text>

                <Text style={styles.detailValue}>
                  {verificationData?.verified_details?.bank_name || "--"}
                </Text>
              </View>

              <View style={[styles.detailRow, styles.lastDetailRow]}>
                <Text style={styles.detailLabel}>Payout Period</Text>

                <Text style={styles.detailValue}>
                  {verificationData?.payout_period || paymentPeriod}
                </Text>
              </View>
            </View>

            {/* NOTE */}

            <Text style={styles.confirmNote}>
              Please make sure all details are correct. Once confirmed, these
              details will be used for your vendor payouts.
            </Text>

            {/* CONFIRM BUTTON */}

            <PrimaryButton
              title="Confirm & Continue"
              fullWidth
              loading={actionLoading}
              onPress={handleConfirmPayment}
            />

            {/* EDIT BUTTON */}

            <Pressable
              style={styles.editButton}
              disabled={actionLoading}
              onPress={handleEditDetails}
            >
              <Text style={styles.editButtonText}>Edit Bank Details</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default BanknPayForm;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
    backgroundColor: Colors.textLight,
  },

  card: {
    backgroundColor: Colors.textLight,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
  },

  sectionTitle: {
    fontSize: fs(16),
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginBottom: 12,
  },

  hintText: {
    fontSize: fs(12),
    color: Colors.gray600,
    marginTop: 4,
    marginBottom: 10,
  },

  infoText: {
    fontSize: fs(13),
    color: Colors.primary,
    textAlign: "center",
    marginVertical: 20,
  },

  /* -------- MODAL -------- */

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  modalContainer: {
    backgroundColor: "#FFFFFF",
    width: "100%",
    borderRadius: 20,
    padding: 20,
    elevation: 10,
  },

  modalHeader: {
    alignItems: "center",
    marginBottom: 20,
  },

  successIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E6F5EC",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  successIconText: {
    fontSize: fs(26),
    color: "#16834A",
    fontWeight: "700",
  },

  modalTitle: {
    fontSize: fs(20),
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginBottom: 8,
  },

  modalSubtitle: {
    fontSize: fs(13),
    color: Colors.gray600,
    textAlign: "center",
    lineHeight: lh(20),
  },

  verifiedCard: {
    backgroundColor: "#F8FAF9",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#E5EEE8",
  },

  verifiedBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#E6F5EC",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 8,
  },

  verifiedBadgeText: {
    fontSize: fs(11),
    color: "#16834A",
    fontWeight: "600",
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EAEFEC",
    gap: 10,
  },

  lastDetailRow: {
    borderBottomWidth: 0,
  },

  detailLabel: {
    fontSize: fs(12),
    color: Colors.gray600,
    flex: 1,
  },

  detailValue: {
    fontSize: fs(13),
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    flex: 1,
    textAlign: "right",
  },

  confirmNote: {
    fontSize: fs(12),
    color: Colors.gray600,
    lineHeight: lh(19),
    marginTop: 16,
    marginBottom: 18,
    textAlign: "center",
  },

  editButton: {
    paddingVertical: 14,
    alignItems: "center",
  },

  editButtonText: {
    color: Colors.primary,
    fontSize: fs(14),
    fontFamily: fontStyle.medium,
  },
});
