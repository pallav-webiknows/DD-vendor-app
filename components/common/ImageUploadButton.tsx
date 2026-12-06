import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  Text,
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  Linking,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors, fontStyle } from "@/theme";
import { fs } from "@/utils/scale";

/* ================= TYPES ================= */

export type UploadImageFile = {
  uri: string;
  name: string;
  type: string;
};

type Props = {
  value?: UploadImageFile | null;
  onChange: (file: UploadImageFile | null) => void;
  label?: string;
  disabled?: boolean;
};

/* ================= COMPONENT ================= */

const ImageUploadButton: React.FC<Props> = ({
  value,
  onChange,
  label = "Upload Image",
  disabled = false,
}) => {
  const [loading, setLoading] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);

  const insets = useSafeAreaInsets();

  /* =========================================================
     DEBUG LOGGER
  ========================================================= */

  const debug = (message: string, data?: any) => {
    if (__DEV__) {
      console.log(
        `[ImageUploadButton][${Platform.OS}] ${message}`,
        data !== undefined ? data : "",
      );
    }
  };

  /* =========================================================
     SMALL DELAY
     
     Important for iOS:
     Bottom sheet Modal must finish closing before
     launchCamera / launchImageLibrary opens another native
     view controller.
  ========================================================= */

  const waitForModalClose = async () => {
    if (Platform.OS === "ios") {
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  };

  /* =========================================================
     OPEN APP SETTINGS
  ========================================================= */

  const openAppSettings = async () => {
    try {
      await Linking.openSettings();
    } catch (error) {
      console.error("[ImageUploadButton] Failed to open settings:", error);
    }
  };

  /* =========================================================
     CAMERA PERMISSION
  ========================================================= */

  const ensureCameraPermission = async (): Promise<boolean> => {
    try {
      debug("Checking camera permission");

      const current = await ImagePicker.getCameraPermissionsAsync();

      debug("Current camera permission", current);

      if (current.granted) {
        return true;
      }

      /*
       * User has permanently denied permission.
       */
      if (current.canAskAgain === false) {
        Alert.alert(
          "Camera Permission Required",
          "Camera access is disabled for this app. Please enable camera permission from Settings.",
          [
            {
              text: "Cancel",
              style: "cancel",
            },
            {
              text: "Open Settings",
              onPress: openAppSettings,
            },
          ],
        );

        return false;
      }

      /*
       * Ask for permission.
       */
      const result = await ImagePicker.requestCameraPermissionsAsync();

      debug("Requested camera permission", result);

      if (result.granted) {
        return true;
      }

      /*
       * Permission denied.
       */
      Alert.alert(
        "Camera Permission Required",
        "Please allow camera access to take a photo.",
        [
          {
            text: "Cancel",
            style: "cancel",
          },
          ...(result.canAskAgain === false
            ? [
                {
                  text: "Open Settings",
                  onPress: openAppSettings,
                },
              ]
            : []),
        ],
      );

      return false;
    } catch (error) {
      console.error("[ImageUploadButton] Camera permission error:", error);

      Alert.alert(
        "Permission Error",
        "Unable to access camera permission. Please try again.",
      );

      return false;
    }
  };

  /* =========================================================
     PHOTO LIBRARY PERMISSION
  ========================================================= */

  const ensureGalleryPermission = async (): Promise<boolean> => {
    try {
      debug("Checking photo library permission");

      const current = await ImagePicker.getMediaLibraryPermissionsAsync(false);

      debug("Current photo library permission", current);

      /*
       * iOS can return:
       *
       * granted = true
       * accessPrivileges = "all"
       *
       * OR
       *
       * granted = true
       * accessPrivileges = "limited"
       *
       * Both are valid for selecting photos.
       */

      if (current.granted && current.accessPrivileges !== "none") {
        return true;
      }

      /*
       * User permanently denied permission.
       */
      if (current.canAskAgain === false) {
        Alert.alert(
          "Photo Permission Required",
          "Photo access is disabled for this app. Please enable photo access from Settings.",
          [
            {
              text: "Cancel",
              style: "cancel",
            },
            {
              text: "Open Settings",
              onPress: openAppSettings,
            },
          ],
        );

        return false;
      }

      /*
       * Ask for photo permission.
       */
      const result =
        await ImagePicker.requestMediaLibraryPermissionsAsync(false);

      debug("Requested photo library permission", result);

      /*
       * "limited" access is valid on iOS.
       */
      if (result.granted && result.accessPrivileges !== "none") {
        return true;
      }

      Alert.alert(
        "Photo Permission Required",
        "Please allow photo access to choose an image.",
        [
          {
            text: "Cancel",
            style: "cancel",
          },
          ...(result.canAskAgain === false
            ? [
                {
                  text: "Open Settings",
                  onPress: openAppSettings,
                },
              ]
            : []),
        ],
      );

      return false;
    } catch (error) {
      console.error("[ImageUploadButton] Gallery permission error:", error);

      Alert.alert(
        "Permission Error",
        "Unable to access your photo library. Please try again.",
      );

      return false;
    }
  };

  /* =========================================================
     FILE NAME
  ========================================================= */

  const getFileName = (asset: ImagePicker.ImagePickerAsset): string => {
    /*
     * Expo normally provides fileName on physical devices.
     */
    if (asset.fileName) {
      return asset.fileName;
    }

    /*
     * Fallback for iOS / Android where fileName can be null.
     */
    const uriWithoutQuery = asset.uri.split("?")[0];

    const uriFileName = uriWithoutQuery.split("/").pop();

    if (uriFileName && uriFileName.includes(".")) {
      return uriFileName;
    }

    /*
     * Determine extension from MIME.
     */
    const mimeType = asset.mimeType?.toLowerCase();

    let extension = "jpg";

    if (mimeType === "image/png") {
      extension = "png";
    } else if (mimeType === "image/webp") {
      extension = "webp";
    } else if (mimeType === "image/heic") {
      extension = "heic";
    } else if (mimeType === "image/heif") {
      extension = "heif";
    }

    return `image-${Date.now()}.${extension}`;
  };

  /* =========================================================
     MIME TYPE
  ========================================================= */

  const getMimeType = (asset: ImagePicker.ImagePickerAsset): string => {
    /*
     * Best source.
     */
    if (asset.mimeType) {
      return asset.mimeType;
    }

    /*
     * Fallback based on filename/URI.
     */
    const fileName = getFileName(asset);

    const extension = fileName.split(".").pop()?.toLowerCase();

    switch (extension) {
      case "png":
        return "image/png";

      case "webp":
        return "image/webp";

      case "heic":
        return "image/heic";

      case "heif":
        return "image/heif";

      case "jpg":
      case "jpeg":
      default:
        return "image/jpeg";
    }
  };

  /* =========================================================
     NORMALIZE ASSET
  ========================================================= */

  const createUploadFile = (
    asset: ImagePicker.ImagePickerAsset,
  ): UploadImageFile => {
    const file: UploadImageFile = {
      uri: asset.uri,
      name: getFileName(asset),
      type: getMimeType(asset),
    };

    debug("Normalized upload file", {
      uri: file.uri,
      name: file.name,
      type: file.type,
      width: asset.width,
      height: asset.height,
      fileSize: asset.fileSize,
    });

    return file;
  };

  /* =========================================================
     HANDLE ASSET
  ========================================================= */

  const handlePickerResult = (result: ImagePicker.ImagePickerResult) => {
    /*
     * User cancelled.
     */
    if (result.canceled) {
      debug("Picker cancelled by user");
      return;
    }

    /*
     * No asset.
     */
    if (!result.assets || result.assets.length === 0) {
      debug("Picker returned no assets");

      Alert.alert("No Image Selected", "Please select an image and try again.");

      return;
    }

    const asset = result.assets[0];

    debug("Picker returned asset", {
      uri: asset.uri,
      fileName: asset.fileName,
      mimeType: asset.mimeType,
      width: asset.width,
      height: asset.height,
      fileSize: asset.fileSize,
      type: asset.type,
    });

    const file = createUploadFile(asset);

    onChange(file);
  };

  /* =========================================================
     PICK FROM LIBRARY
  ========================================================= */

  const pickFromLibrary = async () => {
    /*
     * Prevent multiple native pickers.
     */
    if (disabled || loading) {
      return;
    }

    debug("Gallery selected");

    /*
     * Close our bottom sheet first.
     */
    setSheetVisible(false);

    /*
     * Important on iOS.
     */
    await waitForModalClose();

    setLoading(true);

    try {
      const hasPermission = await ensureGalleryPermission();

      if (!hasPermission) {
        return;
      }

      debug("Launching image library");

      const result = await ImagePicker.launchImageLibraryAsync({
        /*
         * Keep this compatible with your current Expo setup.
         */
        mediaTypes: ImagePicker.MediaTypeOptions.Images,

        allowsEditing: false,

        /*
         * Keep image quality controlled.
         */
        quality: 0.8,

        /*
         * Only one image is needed.
         */
        selectionLimit: 1,
      });

      debug("Image library result", result);

      handlePickerResult(result);
    } catch (error: any) {
      console.error("[ImageUploadButton] Gallery error:", error);

      /*
       * Do not show an error for normal cancellation
       * generated by the native picker.
       */
      if (
        error?.code === "ERR_CANCELED" ||
        error?.message?.toLowerCase()?.includes("cancel")
      ) {
        debug("Gallery operation cancelled");
        return;
      }

      Alert.alert(
        "Unable to Open Gallery",
        error?.message ||
          "Something went wrong while opening the gallery. Please try again.",
      );
    } finally {
      /*
       * VERY IMPORTANT:
       * Loader must always stop.
       */
      setLoading(false);
    }
  };

  /* =========================================================
     PICK FROM CAMERA
  ========================================================= */

  const pickFromCamera = async () => {
    /*
     * Prevent multiple native camera calls.
     */
    if (disabled || loading) {
      return;
    }

    debug("Camera selected");

    /*
     * Close bottom sheet first.
     */
    setSheetVisible(false);

    /*
     * Important for iOS native presentation.
     */
    await waitForModalClose();

    /*
     * Ask/check permission before enabling loader.
     */
    const hasPermission = await ensureCameraPermission();

    if (!hasPermission) {
      return;
    }

    setLoading(true);

    try {
      debug("Launching camera");

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,

        allowsEditing: false,

        quality: 0.8,
      });

      debug("Camera result", result);

      handlePickerResult(result);
    } catch (error: any) {
      console.error("[ImageUploadButton] Camera error:", error);

      if (
        error?.code === "ERR_CANCELED" ||
        error?.message?.toLowerCase()?.includes("cancel")
      ) {
        debug("Camera operation cancelled");
        return;
      }

      Alert.alert(
        "Unable to Open Camera",
        error?.message ||
          "Something went wrong while opening the camera. Please try again.",
      );
    } finally {
      /*
       * Always stop loader.
       */
      setLoading(false);
    }
  };

  /* =========================================================
     REMOVE IMAGE
  ========================================================= */

  const removeImage = () => {
    if (disabled || loading) {
      return;
    }

    debug("Removing image");

    onChange(null);
  };

  /* =========================================================
     UI
     KEEPING YOUR ORIGINAL UI/UX
  ========================================================= */

  return (
    <>
      <TouchableOpacity
        style={[styles.container, disabled && styles.disabled]}
        activeOpacity={0.85}
        disabled={disabled}
        onPress={() => {
          if (!disabled && !loading) {
            setSheetVisible(true);
          }
        }}
      >
        {loading ? (
          <ActivityIndicator size="small" color={Colors.primary} />
        ) : value ? (
          <>
            <Image source={{ uri: value.uri }} style={styles.image} />

            {/* Replace Icon */}
            <Pressable
              style={styles.replaceIcon}
              onPress={(event) => {
                /*
                 * Prevent parent TouchableOpacity from firing.
                 */
                event.stopPropagation();

                if (!disabled && !loading) {
                  setSheetVisible(true);
                }
              }}
            >
              <Ionicons name="camera-reverse-outline" size={18} color="#fff" />
            </Pressable>

            {/* Remove Button */}
            <Pressable
              style={styles.removeBtn}
              onPress={(event) => {
                /*
                 * Prevent parent TouchableOpacity from firing.
                 */
                event.stopPropagation();

                removeImage();
              }}
            >
              <Ionicons name="close" size={16} color="#fff" />
            </Pressable>
          </>
        ) : (
          <View style={styles.placeholder}>
            <Ionicons
              name="cloud-upload-outline"
              size={24}
              color={Colors.gray500}
            />

            <Text style={styles.label}>{label}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* ================= BOTTOM SHEET ================= */}

      <Modal
        visible={sheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!loading) {
            setSheetVisible(false);
          }
        }}
      >
        <View style={styles.overlay}>
          {/* Click outside to close */}

          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              if (!loading) {
                setSheetVisible(false);
              }
            }}
          />

          <View
            style={[
              styles.sheet,
              {
                paddingBottom: 20 + insets.bottom,
              },
            ]}
          >
            <View style={styles.handle} />

            <Pressable
              style={styles.option}
              disabled={loading}
              onPress={pickFromCamera}
            >
              <Ionicons name="camera-outline" size={22} />

              <Text style={styles.optionText}>Take Photo</Text>
            </Pressable>

            <Pressable
              style={styles.option}
              disabled={loading}
              onPress={pickFromLibrary}
            >
              <Ionicons name="image-outline" size={22} />

              <Text style={styles.optionText}>Choose from Gallery</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default ImageUploadButton;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    width: "100%",
    aspectRatio: 1,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.gray100,
    overflow: "hidden",
  },

  placeholder: {
    alignItems: "center",
    gap: 6,
  },

  label: {
    fontSize: fs(12),
    color: Colors.gray500,
    fontFamily: fontStyle.regular,
  },

  image: {
    width: "100%",
    height: "100%",
  },

  replaceIcon: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: Colors.primary,
    padding: 6,
    borderRadius: 16,
  },

  removeBtn: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 6,
    borderRadius: 16,
  },

  disabled: {
    opacity: 0.5,
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },

  sheet: {
    backgroundColor: "#fff",
    paddingTop: 12,
    paddingHorizontal: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },

  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#ccc",
    marginBottom: 16,
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
  },

  optionText: {
    fontSize: fs(16),
  },
});
