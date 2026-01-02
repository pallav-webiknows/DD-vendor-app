import { View, Text, StyleSheet } from "react-native";
import React, { useState } from "react";
import { OtpInput } from "@/components/common/OtpInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { Colors, fontStyle, Typography } from "@/theme";

const MPIN_LENGTH = 4;
type StepFormProps = {
  onSuccess: () => void;
};
const SetupMpinForm = ({ onSuccess }: StepFormProps) => {
  const [mpin, setMpin] = useState<string[]>(Array(MPIN_LENGTH).fill(""));
  const [confirmMpin, setConfirmMpin] = useState<string[]>(
    Array(MPIN_LENGTH).fill("")
  );
  const [error, setError] = useState("");

  const isComplete = (pin: string[]) =>
    pin.every((digit) => digit !== "");

  const handleSubmit = () => {
    if (mpin.join("") !== confirmMpin.join("")) {
      setError("MPIN does not match");
      return;
    }

    setError("");
    onSuccess()
    // 👉 call API or onSuccess here
    console.log("MPIN SET:", mpin.join(""));
  };

  const isButtonDisabled =
    !isComplete(mpin) ||
    !isComplete(confirmMpin) ||
    mpin.join("") !== confirmMpin.join("");

  return (
    <View style={styles.container}>
      {/* MPIN */}
      <Text style={styles.label}>Add MPIN</Text>
      <OtpInput value={mpin} onChange={setMpin} length={MPIN_LENGTH} />

      {/* CONFIRM MPIN */}
      <Text style={styles.label}>Confirm MPIN</Text>
      <OtpInput
        value={confirmMpin}
        onChange={setConfirmMpin}
        length={MPIN_LENGTH}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <PrimaryButton
        title="Proceed"
        fullWidth
        disabled={isButtonDisabled}
        onPress={handleSubmit}
      />
    </View>
  );
};

export default SetupMpinForm;


const styles = StyleSheet.create({
  container: {
    gap: 16,
  },

  title: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginBottom: 8,
  },

  label: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    textAlign:"center"
  },

  error: {
    color: Colors.brandRed,
    fontSize: 12,
    marginTop: 4,
  },
});
