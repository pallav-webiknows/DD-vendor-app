import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors, fontStyle } from "@/theme";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";

type StepFormProps = {
  onSuccess: () => void;
};

const BranchInforForm = ({ onSuccess }: StepFormProps) => {
  const [branchName, setBranchName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");

  const handleSubmit = () => {
    if (!branchName || !address || !city) {
      return;
    }

    // later: API call here
    console.log("Branch Info:", {
      branchName,
      address,
      city,
    });

    onSuccess(); // ✅ very important
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Branch Information</Text>

      <FloatingInput
        label="Branch Name"
        value={branchName}
        required
        onChange={setBranchName}
      />

      <FloatingInput
        label="Branch Address"
        value={address}
        required
        onChange={setAddress}
      />

      <FloatingInput
        label="City"
        value={city}
        required
        onChange={setCity}
      />

      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        onPress={handleSubmit}
        style={styles.button}
      />
    </View>
  );
};

export default BranchInforForm;
const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  title: {
    fontSize: 16,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginBottom: 12,
  },
  button: {
    marginTop: 24,
  },
});
