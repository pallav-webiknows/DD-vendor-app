import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Colors, fontStyle, Typography } from "@/theme";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";
import Toast from "react-native-toast-message";
import UploadButton from "@/components/common/UploadFile";

import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useAddressStore } from "@/store/address.store";
import AddressPickerModal from "@/components/common/AddressMapModel";
import { fs } from "@/utils/scale";
/* ================= TYPES ================= */

type Mode = "manual" | "csv";

type BranchForm = {
  id: string;
  branchName: string;

  // 🔥 full address system
  address: string;
  latitude: string | null;
  longitude: string | null;
};

type NormalizedFile = {
  uri: string;
  name: string;
  type: string;
};

/* ================= HELPERS ================= */

const createBranch = (): BranchForm => ({
  id: Math.random().toString(36).slice(2),
  branchName: "",
  address: "",
  latitude: null,
  longitude: null,
});

/* ================= MAIN CONTAINER ================= */

const BranchSetupContainer = ({ onSuccess }: { onSuccess: () => void }) => {
  const [mode, setMode] = useState<Mode>("csv");
  const [branchCount, setBranchCount] = useState("");

  const parsedCount = Number(branchCount) || 0;

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Total Number Of Branches</Text>

      <FloatingInput
        label="Add here"
        value={branchCount}
        keyboardType="numeric"
        onChange={(v) => setBranchCount(v.replace(/[^0-9]/g, ""))}
      />

      {mode === "csv" ? (
        <>
          <BranchCSVUpload branchCount={parsedCount} onSuccess={onSuccess} />
          <TouchableOpacity onPress={() => setMode("manual")}>
            <Text style={styles.switchText}>Setup Manually</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <BranchManagementForm
            onSuccess={onSuccess}
            expectedCount={parsedCount}
          />
          <TouchableOpacity onPress={() => setMode("csv")}>
            <Text style={styles.switchText}>Upload via Excle File</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

export default BranchSetupContainer;

/* ================= MANUAL FORM ================= */

const BranchManagementForm = ({
  onSuccess,
  expectedCount,
}: {
  onSuccess: () => void;
  expectedCount: number;
}) => {
  const { addVendorBranches, actionLoading } = useOnboardingStore();
  const { addressData } = useAddressStore();
  const [activeBranchId, setActiveBranchId] = useState<string | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [branches, setBranches] = useState<BranchForm[]>([createBranch()]);
  const activeBranchRef = React.useRef<string | null>(null);
  const updateBranch = (
    id: string,
    key: "branchName" | "address",
    value: string,
  ) => {
    setBranches((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [key]: value } : b)),
    );
  };

  const removeBranch = (id: string) => {
    if (branches.length === 1) return; // prevent empty
    setBranches((prev) => prev.filter((b) => b.id !== id));
  };
  useEffect(() => {
    const branchId = activeBranchRef.current;

    if (!addressData || !branchId) return;

    setBranches((prev) =>
      prev.map((b) =>
        b.id === branchId
          ? {
              ...b,
              address: addressData.address,
              latitude: addressData.latitude,
              longitude: addressData.longitude,
            }
          : b,
      ),
    );

    setShowAddressModal(false);
    setActiveBranchId(null);
    activeBranchRef.current = null;

    useAddressStore.getState().clearAddress();
  }, [addressData]);
  const MAX_BRANCHES = 20;

  const addBranch = () => {
    if (branches.length >= MAX_BRANCHES) {
      Toast.show({
        type: "info",
        text1: `Maximum ${MAX_BRANCHES} branches allowed`,
      });
      return;
    }
    setBranches((prev) => [...prev, createBranch()]);
  };
  const validationError = useMemo(() => {
    if (!expectedCount || expectedCount <= 0) {
      return "Enter total branch count first";
    }

    if (branches.length !== expectedCount) {
      return `You must add exactly ${expectedCount} branches`;
    }

    const names = branches.map((b) => b.branchName.trim().toLowerCase());

    for (let i = 0; i < branches.length; i++) {
      const b = branches[i];

      if (!b.branchName.trim()) {
        return `Branch ${i + 1}: Name required`;
      }

      if (b.branchName.trim().length < 3) {
        return `Branch ${i + 1}: Name too short`;
      }

      if (!b.address) {
        return `Branch ${i + 1}: Select address`;
      }

      if (!b.latitude || !b.longitude) {
        return `Branch ${i + 1}: Invalid location`;
      }
    }

    const hasDuplicate = names.some((n, i) => names.indexOf(n) !== i);

    if (hasDuplicate) {
      return "Duplicate branch names not allowed";
    }

    return null;
  }, [branches, expectedCount]);
  const handleSave = async () => {
    if (validationError) {
      Alert.alert("Validation Error", validationError);
      return;
    }

    const payload = branches.map((b) => ({
      branch_name: b.branchName.trim(),
      address: b.address,
      latitude: Number(b.latitude),
      longitude: Number(b.longitude),
    }));

    try {
      await addVendorBranches(payload); // YOUR ORIGINAL API
      Toast.show({
        type: "success",
        text1: "Branch Created Successfully",
      });
      onSuccess();
      setBranches([createBranch()]);
    } catch {
      Alert.alert("Error", "Failed to save branches");
    }
  };

  return (
    <View style={{ marginTop: 20 }}>
      {branches.map((branch, index) => (
        <View key={branch.id} style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.branchTitle}>Branch {index + 1}</Text>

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
            value={branch.branchName}
            error={
              !branch.branchName && validationError ? "Required" : undefined
            }
            onChange={(v) => updateBranch(branch.id, "branchName", v)}
          />

          <TouchableOpacity
            disabled={!branch.branchName.trim()}
            onPress={() => {
              activeBranchRef.current = branch.id;
              setActiveBranchId(branch.id);
              setShowAddressModal(true);
            }}
          >
            <FloatingInput
              key={branch.address}
              label="Branch Address"
              value={branch.address}
              editable={false}
              pointerEvents="none"
            />
          </TouchableOpacity>

          <Text style={styles.hint}>Select location from map</Text>
        </View>
      ))}

      {/* ADD MORE BUTTON RESTORED */}
      <TouchableOpacity
        style={styles.addBtn}
        onPress={addBranch}
        disabled={actionLoading}
      >
        <MaterialIcons
          name="add-circle-outline"
          size={20}
          color={Colors.darkGreen}
        />
        <Text style={styles.addText}>Add another branch</Text>
      </TouchableOpacity>

      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        loading={actionLoading}
        disabled={!!validationError || actionLoading}
        onPress={handleSave}
      />

      <AddressPickerModal
        visible={showAddressModal}
        onClose={() => {
          setShowAddressModal(false);
          setActiveBranchId(null);
        }}
      />
    </View>
  );
};

/* ================= CSV UPLOAD ================= */

const BranchCSVUpload = ({
  branchCount,
  onSuccess,
}: {
  branchCount: number;
  onSuccess: () => void;
}) => {
  const { uploadBranchCsv, actionLoading, uploadBranchExcel } =
    useOnboardingStore();

  const [excelFile, setExcelFile] = useState<NormalizedFile | null>(null);

  const normalizeExcel = (file: any): NormalizedFile | null => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;

    if (!asset?.uri) return null;

    const uri = asset.uri.startsWith("file://")
      ? asset.uri
      : `file://${asset.uri}`;

    return {
      uri,
      name:
        asset.fileName ||
        asset.name ||
        uri.split("/").pop() ||
        `branches-${Date.now()}.xlsx`,
      type:
        asset.mimeType ||
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    };
  };
  /* ---------------- FILE SIZE VALIDATION ---------------- */

  const validateFileSize = (file: any, maxMB = 5) => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;

    if (asset?.fileSize && asset.fileSize > maxMB * 1024 * 1024) {
      Toast.show({
        type: "error",
        text1: "File too large",
        text2: `Maximum ${maxMB}MB allowed`,
      });
      return false;
    }

    return true;
  };

  /* ---------------- CSV PICK ---------------- */

  const handleExcelPick = (file: any) => {
    if (!validateFileSize(file)) return;

    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;

    const name = asset?.fileName || asset?.name || "";

    const isExcel =
      name.toLowerCase().endsWith(".xls") ||
      name.toLowerCase().endsWith(".xlsx");

    if (!isExcel) {
      Toast.show({
        type: "error",
        text1: "Invalid file",
        text2: "Only Excel files (.xls, .xlsx) are allowed",
      });
      return;
    }

    const normalized = normalizeExcel(file);

    if (!normalized) return;

    setExcelFile(normalized);
  };

  /* ---------------- SUBMIT ---------------- */

  const handleSubmit = async () => {
    if (!branchCount || branchCount <= 0) {
      Alert.alert("Enter valid branch count");
      return;
    }

    if (!excelFile) {
      Alert.alert("Upload Excel file first");
      return;
    }

    try {
      await uploadBranchExcel(excelFile, branchCount);

      setExcelFile(null);

      Toast.show({
        type: "success",
        text1: "Branches uploaded successfully",
      });

      onSuccess();
    } catch (error) {
      Alert.alert("Upload Failed", "Unable to upload Excel file");
    }
  };

  /* ---------------- DOWNLOAD SAMPLE CSV ---------------- */

  const downloadCsv = async () => {
    try {
      const fileUri = FileSystem.documentDirectory + "sample-branch-list.csv";

      await FileSystem.downloadAsync(
        "https://dd-backend.webiknows.cloud/uploads/branches/branch_file-1749539250847-344368273.csv",
        fileUri,
      );

      await Sharing.shareAsync(fileUri, {
        mimeType: "text/csv",
        dialogTitle: "Download CSV",
      });
    } catch (error) {
      console.log("Download error:", error);
      Alert.alert("Error", "Failed to download CSV");
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <View style={{ marginTop: 20 }}>
      <Text style={styles.label}>Upload Branch List via Excel File</Text>
      <Text
        style={{
          color: Colors.gray500,
          fontFamily: fontStyle.regular,
          marginBottom: 8,
        }}
      >
        * You can upload .xlx or .xlsx format file{" "}
      </Text>

      <TouchableOpacity onPress={downloadCsv}>
        <Text style={styles.downloadText}>Download Sample File</Text>
      </TouchableOpacity>

      <UploadButton
        label={
          excelFile
            ? excelFile.name.length > 22
              ? excelFile.name.slice(0, 18) + "..."
              : excelFile.name
            : "Upload Excel"
        }
        bgColor={Colors.primary}
        iconName="document-outline"
        iconColor={Colors.textLight}
        textColor={Colors.textLight}
        onPick={handleExcelPick}
      />

      {excelFile && (
        <TouchableOpacity onPress={() => setExcelFile(null)}>
          <Text style={styles.removeCsv}>Remove Excel</Text>
        </TouchableOpacity>
      )}

      <PrimaryButton
        title={actionLoading ? "Uploading..." : "Proceed"}
        fullWidth
        loading={actionLoading}
        disabled={!excelFile || !branchCount || actionLoading}
        onPress={handleSubmit}
      />
    </View>
  );
};
/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { marginTop: 20 },

  sectionTitle: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },

  branchTitle: {
    fontSize: fs(14),
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },

  switchText: {
    textAlign: "center",
    marginTop: 20,
    color: Colors.darkGreen,
    fontFamily: fontStyle.medium,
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

  hint: {
    color: Colors.brandRed,
    fontSize: Typography.small,
    marginTop: 6,
  },

  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  addText: {
    marginLeft: 6,
    fontSize: Typography.body,
    color: Colors.darkGreen,
    fontFamily: fontStyle.medium,
  },

  label: {
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
  },

  downloadText: {
    fontSize: fs(13),
    color: Colors.primary,
    marginBottom: 12,
    textDecorationLine: "underline",
  },

  removeCsv: {
    color: Colors.brandRed,
    marginTop: 6,
  },
});
