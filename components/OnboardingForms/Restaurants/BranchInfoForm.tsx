import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Colors, fontStyle } from "@/theme";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";

type StepFormProps = {
  onSuccess: () => void;
};

type Branch = {
  branchName: string;
  address: string;
  city: string;
};

const emptyBranch: Branch = {
  branchName: "",
  address: "",
  city: "",
};

const BranchInfoForm = ({ onSuccess }: StepFormProps) => {
  const [branches, setBranches] = useState<Branch[]>([emptyBranch]);
  const [csvResponse, setCsvResponse] = useState<any>(null);

  const updateBranch = (index: number, key: keyof Branch, value: string) => {
    const updated = [...branches];
    updated[index][key] = value;
    setBranches(updated);
  };

  const addBranch = () => {
    setBranches([...branches, emptyBranch]);
  };

  const removeBranch = (index: number) => {
    setBranches(branches.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    const isValid = branches.every((b) => b.branchName && b.address && b.city);
    if (!isValid) return;

    console.log("Branches:", branches);
    onSuccess();
  };

  const handleCsvUpload = () => {
    // mock response – connect API later
    setCsvResponse({
      success: true,
      totalBranches: 5,
      message: "Branches uploaded successfully",
    });
  };

  return (
    <View style={styles.container}>
      {branches.map((branch, index) => (
        <View key={index} style={styles.branchCard}>
          {/* Header */}
          <View style={styles.cardHeader}>
            <Text style={styles.branchTitle}>Branch {index + 1}</Text>

            {branches.length > 1 && (
              <TouchableOpacity
                onPress={() => removeBranch(index)}
                hitSlop={10}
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
            value={branch.branchName}
            required
            onChange={(val) => updateBranch(index, "branchName", val)}
          />

          <FloatingInput
            label="Branch Address"
            value={branch.address}
            required
            onChange={(val) => updateBranch(index, "address", val)}
          />
        </View>
      ))}

      {/* Add Branch (small action) */}
      <TouchableOpacity style={styles.addBranchBtn} onPress={addBranch}>
        <MaterialIcons
          name="add-circle-outline"
          size={20}
          color={Colors.primary}
        />
        <Text style={styles.addBranchText}>Add another branch</Text>
      </TouchableOpacity>

      {/* CSV Upload */}
      <TouchableOpacity style={styles.csvBtn} onPress={handleCsvUpload}>
        <MaterialIcons name="upload-file" size={18} color={Colors.primary} />
        <Text style={styles.csvText}>Upload via CSV / Excel</Text>
      </TouchableOpacity>

      {csvResponse && (
        <View style={styles.responseBox}>
          <Text style={styles.responseText}>
            {JSON.stringify(csvResponse, null, 2)}
          </Text>
        </View>
      )}

      {/* Primary CTA */}
      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        onPress={handleSubmit}
        style={styles.submitBtn}
      />
    </View>
  );
};

export default BranchInfoForm;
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
    alignItems: "center",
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
    alignSelf: "flex-start",
    marginBottom: 12,
  },

  addBranchText: {
    marginLeft: 6,
    fontSize: 13,
    textAlign: "center",
    color: Colors.primary,
    fontFamily: fontStyle.medium,
  },

  csvBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    marginBottom: 14,
  },

  csvText: {
    marginLeft: 6,
    fontSize: 13,
    color: Colors.primary,
  },

  responseBox: {
    backgroundColor: Colors.lightBackground,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },

  responseText: {
    fontSize: 12,
    color: Colors.textDark,
  },

  submitBtn: {
    marginTop: 8,
  },
});
