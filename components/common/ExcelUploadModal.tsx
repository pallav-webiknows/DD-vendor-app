import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { fs } from "@/utils/scale";

interface ExcelUploadModalProps {
  visible: boolean;
  onClose: () => void;
  onUpload: (formData: FormData) => Promise<any>;
  title?: string;
  onSuccess?: (response: any) => void;
  onError?: (error: any) => void;
}

const ExcelUploadModal: React.FC<ExcelUploadModalProps> = ({
  visible,
  onClose,
  onUpload,
  title = "Upload Excel File",
  onSuccess,
  onError,
}) => {
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset | null>(
    null,
  );
  const [uploading, setUploading] = useState(false);

  const resetState = useCallback(() => {
    setFile(null);
    setUploading(false);
  }, []);

  useEffect(() => {
    if (!visible) {
      resetState();
    }
  }, [visible, resetState]);

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled) return;

      const selectedFile = result.assets[0];

      const isExcel =
        selectedFile.name?.toLowerCase().endsWith(".xlsx") ||
        selectedFile.name?.toLowerCase().endsWith(".xls") ||
        selectedFile.mimeType ===
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        selectedFile.mimeType === "application/vnd.ms-excel";

      if (!isExcel) {
        Alert.alert(
          "Invalid File",
          "Only Excel files (.xlsx, .xls) are allowed.",
        );
        return;
      }

      setFile(selectedFile);
    } catch (error) {
      Alert.alert("Error", "Unable to select file");
    }
  };
  const removeFile = () => {
    setFile(null);
  };

  const handleClose = () => {
    if (uploading) return;
    resetState();
    onClose();
  };

  const uploadFile = async () => {
    if (!file || uploading) return;

    try {
      setUploading(true);

      const formData = new FormData();

      formData.append("excel_file", {
        uri: file.uri,
        name: file.name,
        type:
          file.mimeType ||
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      } as any);

      const response = await onUpload(formData);

      onSuccess?.(response);

      Alert.alert("Success", "File uploaded successfully");

      resetState();
      onClose();
    } catch (error: any) {
      console.log(error);

      const message =
        error?.response?.data?.message || error?.message || "Upload failed";

      Alert.alert("Upload Failed", message);

      onError?.(error);
    } finally {
      setUploading(false);
    }
  };

  const fileSize =
    file?.size != null ? `${(file.size / 1024).toFixed(2)} KB` : "Excel File";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>{title}</Text>

          {!file ? (
            <TouchableOpacity
              style={styles.uploadBox}
              activeOpacity={0.8}
              onPress={pickFile}
            >
              <Text style={styles.icon}>📊</Text>

              <Text style={styles.uploadTitle}>Select Excel File</Text>

              <Text style={styles.uploadSubtitle}>
                Tap to browse .xlsx or .xls file
              </Text>
            </TouchableOpacity>
          ) : (
            <>
              <View style={styles.fileCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {file.name}
                  </Text>

                  <Text style={styles.fileSize}>{fileSize}</Text>
                </View>

                <TouchableOpacity onPress={removeFile} disabled={uploading}>
                  <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.changeFileBtn}
                onPress={pickFile}
                disabled={uploading}
              >
                <Text style={styles.changeFileText}>Change File</Text>
              </TouchableOpacity>
            </>
          )}

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleClose}
              disabled={uploading}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.uploadButton,
                (!file || uploading) && {
                  opacity: 0.5,
                },
              ]}
              disabled={!file || uploading}
              onPress={uploadFile}
            >
              {uploading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.uploadButtonText}>Upload</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {uploading && (
          <View style={styles.loaderOverlay}>
            <ActivityIndicator size="large" color="#fff" />
            <Text style={styles.loaderText}>Uploading Excel...</Text>
          </View>
        )}
      </View>
    </Modal>
  );
};

export default ExcelUploadModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    padding: 20,
  },

  container: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
  },

  title: {
    fontSize: fs(20),
    fontWeight: "700",
    marginBottom: 20,
  },

  uploadBox: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#D1D5DB",
    borderRadius: 16,
    paddingVertical: 35,
    alignItems: "center",
  },

  icon: {
    fontSize: fs(42),
    marginBottom: 12,
  },

  uploadTitle: {
    fontSize: fs(16),
    fontWeight: "600",
  },

  uploadSubtitle: {
    color: "#6B7280",
    marginTop: 6,
    textAlign: "center",
  },

  fileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 14,
  },

  fileName: {
    fontWeight: "600",
    fontSize: fs(15),
  },

  fileSize: {
    color: "#6B7280",
    marginTop: 4,
    fontSize: fs(12),
  },

  removeText: {
    color: "#EF4444",
    fontWeight: "600",
  },

  changeFileBtn: {
    marginTop: 12,
    alignSelf: "flex-start",
  },

  changeFileText: {
    color: "#2563EB",
    fontWeight: "600",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 24,
  },

  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    marginRight: 10,
  },

  cancelText: {
    color: "#374151",
    fontWeight: "600",
  },

  uploadButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    minWidth: 120,
    alignItems: "center",
  },

  uploadButtonText: {
    color: "#fff",
    fontWeight: "700",
  },

  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
  },

  loaderText: {
    color: "#fff",
    marginTop: 12,
    fontSize: fs(16),
    fontWeight: "600",
  },
});
