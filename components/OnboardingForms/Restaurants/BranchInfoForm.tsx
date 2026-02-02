import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Colors, fontStyle, Typography } from "@/theme";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";
import Toast from "react-native-toast-message";

/* ---------------- TYPES ---------------- */

type BranchForm = {
  id: string;
  branchName: string;
  address: string;
};

/* ---------------- HELPERS ---------------- */

const createBranch = (): BranchForm => ({
  id: Math.random().toString(36).slice(2),
  branchName: "",
  address: "",
});
const isValidCommaSeparatedAddress = (address: string) => {
  const parts = address
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  // At least 2 meaningful parts required
  return parts.length >= 2;
};
/* ---------------- COMPONENT ---------------- */

const BranchManagementForm = ({ onSuccess }: { onSuccess: () => void }) => {
  const { addVendorBranches, actionLoading } = useOnboardingStore();

  const [branches, setBranches] = useState<BranchForm[]>([createBranch()]);

  /* ---------------- STATE HELPERS ---------------- */

  const updateBranch = (
    id: string,
    key: "branchName" | "address",
    value: string,
  ) => {
    setBranches((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [key]: value } : b)),
    );
  };

  const addBranch = () => {
    setBranches((prev) => [...prev, createBranch()]);
  };

  const removeBranch = (id: string) => {
    setBranches((prev) => prev.filter((b) => b.id !== id));
  };

  /* ---------------- VALIDATION ---------------- */

  const validationError = useMemo(() => {
    for (let i = 0; i < branches.length; i++) {
      const b = branches[i];

      if (!b.branchName.trim()) {
        return `Branch ${i + 1}: Branch name is required`;
      }

      if (!b.address.trim()) {
        return `Branch ${i + 1}: Address is required`;
      }

      if (!isValidCommaSeparatedAddress(b.address)) {
        return `Branch ${i + 1}: Address must be comma separated (e.g. Street, City)`;
      }
    }

    return null;
  }, [branches]);

  /* ---------------- SUBMIT ---------------- */

  const handleSave = async () => {
    if (validationError) {
      Alert.alert("Validation Error", validationError);
      return;
    }

    const payload = branches.map((b) => ({
      branch_name: b.branchName.trim(),
      address: b.address.trim(),
      latitude: 19.076,
      longitude: 72.8777,
    }));

    try {
    const res =  await addVendorBranches(payload); 
      setBranches([createBranch()]);
       Toast.show({
           type: "success",
           text1:`${res?.message}`,
           text2: `You earned ${res?.starsEarned?.points} points ⭐`,
         });
    
      onSuccess();
    } catch (e: any) {
      Alert.alert(
        "Error",
        e?.response?.data?.message || "Failed to save branches",
      );
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <View style={styles.container}>
      {branches.map((branch, index) => (
        <View key={branch.id} style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Branch {index + 1}</Text>

            {branches.length > 1 && (
              <TouchableOpacity
                onPress={() => removeBranch(branch.id)}
                disabled={actionLoading}
              >
                <Ionicons
                  name="trash-outline"
                  size={22}
                  color={Colors.brandRed}
                />
              </TouchableOpacity>
            )}
          </View>

          <FloatingInput
            label="Branch Name"
            required
            value={branch.branchName}
            onChange={(v) => updateBranch(branch.id, "branchName", v)}
          />

          <FloatingInput
            label="Branch Address"
            required
            value={branch.address}
            onChange={(v) => updateBranch(branch.id, "address", v)}
          />
          <Text style={{ color: Colors.brandRed, fontSize: Typography.small }}>
            Use comma separated format (e.g. Street, Area, City)
          </Text>
        </View>
      ))}

      {/* ADD */}
      <TouchableOpacity
        style={styles.addBtn}
        onPress={addBranch}
        disabled={actionLoading}
      >
        <MaterialIcons
          name="add-circle-outline"
          size={20}
          color={Colors.primary}
        />
        <Text style={styles.addText}>Add another branch</Text>
      </TouchableOpacity>

      {/* SAVE */}
      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        loading={actionLoading}
        disabled={!!validationError || actionLoading}
        onPress={handleSave}
      />
    </View>
  );
};

export default BranchManagementForm;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
  },
  card: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gray100,
    backgroundColor: Colors.textLight,
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  title: {
    fontSize: 14,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  addText: {
    marginLeft: 6,
    fontSize: 13,
    color: Colors.primary,
    fontFamily: fontStyle.medium,
  },
});
``;
