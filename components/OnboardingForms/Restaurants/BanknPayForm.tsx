import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { Colors, fontStyle } from "@/theme";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { SelectionItem } from "@/components/common/selections";
import { useOnboardingStore } from "@/store/onboarding.store";

/* ---------------- TYPES ---------------- */
type PaymentPeriod = "daily" | "weekly" | "fortnightly" | "monthly";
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

const BanknPayForm = ({ onSuccess }: StepFormProps) => {
  /* ---------------- BANK STATES ---------------- */
  const [accountHolderName, setAccountHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const { addVendorPayment, actionLoading } = useOnboardingStore();
  /* ---------------- PAYMENT STATE ---------------- */
  const [paymentPeriod, setPaymentPeriod] = useState<PaymentPeriod>("daily");

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async () => {
    if (!accountHolderName || !accountNumber || !ifscCode) {
      alert("Please fill all bank details");
      return;
    }

    const payload = {
      payment_type: "bank", // 🔒 hardcoded as requested
      payment_details: {
        account_holder_name: accountHolderName,
        account_number: accountNumber,
        ifsc_code: ifscCode,
        bank_name: "SBI", // 🔒 hardcoded (can be dynamic later)
      },
      payout_period: paymentPeriod,
    };

    try {
      await addVendorPayment(payload);
      onSuccess(); // ✅ move to next onboarding step
    } catch (e: any) {
      alert(e?.response?.data?.message || "Failed to save payment details");
    }
  };
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* -------- BANK DETAILS -------- */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Bank Account Holder Name</Text>

        <FloatingInput
          label=" Account holder name"
          value={accountHolderName}
          required
          onChange={(e) => setAccountHolderName(e.nativeEvent.text)}
        />

        <FloatingInput
          label="Account number"
          value={accountNumber}
          required
          keyboardType="number-pad"
          onChange={(e) => setAccountNumber(e.nativeEvent.text)}
        />

        <FloatingInput
          label="IFSC Code"
          value={ifscCode}
          required
          autoCapitalize="characters"
          onChange={(e) => setIfscCode(e.nativeEvent.text)}
        />
      </View>

      {/* -------- PAYMENT SETUP -------- */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Select Your Time- Period</Text>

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
        Your payment will be Credited by 11:59 pm
      </Text>

      {/* -------- SUBMIT -------- */}
      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        loading={actionLoading}
        onPress={handleSubmit}
      />
    </ScrollView>
  );
};

export default BanknPayForm;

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
    fontSize: 16,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginBottom: 12,
  },
  infoText: {
    fontSize: 13,
    color: Colors.primary,
    textAlign: "center",
    marginVertical: 20,
  },
  button: {
    marginBottom: 24,
  },
});
