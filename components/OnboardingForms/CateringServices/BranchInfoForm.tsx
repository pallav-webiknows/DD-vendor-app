import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Colors, fontStyle } from "@/theme";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";

type StepFormProps = {
  onSuccess: () => void;
};

type BranchForm = {
  branchName: string;
  address: string;
};

const emptyBranch: BranchForm = {
  branchName: "",
  address: "",
};

const BranchInfoForm = ({ onSuccess }: StepFormProps) => {
  const { addVendorBranches, getVendorBranches, branches, actionLoading } =
    useOnboardingStore();

  const [formBranches, setFormBranches] = useState<BranchForm[]>([emptyBranch]);

  // ---------------- LOAD EXISTING BRANCHES ----------------
  useEffect(() => {
    const load = async () => {
      try {
        await getVendorBranches();
      } catch {}
    };
    load();
  }, []);

  // useEffect(() => {
  //   if (branches.length > 0) {
  //     setFormBranches(
  //       branches.map((b) => ({
  //         branchName: b.branch_name ?? "",
  //         address: b.address ?? "",
  //       }))
  //     );
  //   }
  // }, [branches]);

  // ---------------- HELPERS ----------------
  const updateBranch = (
    index: number,
    key: keyof BranchForm,
    value: string
  ) => {
    const updated = [...formBranches];
    updated[index][key] = value;
    setFormBranches(updated);
  };

  const addBranch = () => {
    setFormBranches([...formBranches, emptyBranch]);
  };

  const removeBranch = (index: number) => {
    setFormBranches(formBranches.filter((_, i) => i !== index));
  };

  // ---------------- SUBMIT ----------------
  const handleSubmit = async () => {
    const isValid = formBranches.every(
      (b) =>
        typeof b.branchName === "string" &&
        typeof b.address === "string" &&
        b.branchName.trim().length > 0 &&
        b.address.trim().length > 0
    );

    if (!isValid) {
      alert("Please fill all branch name and address fields");
      return;
    }

    const payload = formBranches.map((b) => ({
      branch_name: b.branchName.trim(),
      address: b.address.trim(),
      latitude: "19.0760", // hard-coded
      longitude: "72.8777",
    }));

    try {
      await addVendorBranches(payload);
      setFormBranches([emptyBranch]);

      onSuccess();
    } catch (e: any) {
      alert(e?.response?.data?.message || "Failed to save branches");
    }
  };

  // ---------------- UI ----------------
  return (
    <View style={styles.container}>
      {formBranches.map((branch, index) => (
        <View key={index} style={styles.branchCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.branchTitle}>Branch {index + 1}</Text>

            {formBranches.length > 1 && (
              <TouchableOpacity onPress={() => removeBranch(index)}>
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
            onChange={(val) => updateBranch(index, "branchName", val)}
          />

          <FloatingInput
            label="Branch Address"
            required
            value={branch.address}
            onChange={(val) => updateBranch(index, "address", val)}
          />
        </View>
      ))}

      {/* ADD BRANCH */}
      <TouchableOpacity style={styles.addBranchBtn} onPress={addBranch}>
        <MaterialIcons
          name="add-circle-outline"
          size={20}
          color={Colors.primary}
        />
        <Text style={styles.addBranchText}>Add another branch</Text>
      </TouchableOpacity>

      {/* SUBMIT */}
      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        loading={actionLoading}
        onPress={handleSubmit}
        style={styles.submitBtn}
      />
    </View>
  );
};

export default BranchInfoForm;

// ---------------- STYLES ----------------
const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  branchCard: {
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.gray100,
    backgroundColor: Colors.textLight,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  branchTitle: {
    fontSize: 14,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },
  addBranchBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  addBranchText: {
    marginLeft: 6,
    fontSize: 13,
    color: Colors.primary,
    fontFamily: fontStyle.medium,
  },
  submitBtn: {
    marginTop: 8,
  },
});
