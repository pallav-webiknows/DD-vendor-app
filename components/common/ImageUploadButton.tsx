import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  Text,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle } from "@/theme";

type ImageUploadButtonProps = {
  value?: string | null;
  onChange: (uri: string) => void;
  size?: number;
  label?: string;
  disabled?: boolean;
};

const ImageUploadButton: React.FC<ImageUploadButtonProps> = ({
  value,
  onChange,
  size = 120,
  label = "Upload Image",
  disabled = false,
}) => {
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    if (disabled) return;

    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      alert("Permission required to access gallery");
      return;
    }

    try {
      setLoading(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        onChange(result.assets[0].uri);
      }
    } catch (error) {
      console.log("Image pick error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { width: size, height: size },
        disabled && styles.disabled,
      ]}
      onPress={pickImage}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator />
      ) : value ? (
        <Image source={{ uri: value }} style={styles.image} />
      ) : (
        <View style={styles.placeholder}>
          <Ionicons name="cloud-upload-outline" size={32} color={Colors.gray600} />
          <Text style={styles.label}>{label}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default ImageUploadButton;

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor:Colors.gray100,
    overflow: "hidden",
  },
  placeholder: {
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  label: {
    fontSize: 12,
    color: Colors.gray600,
    textAlign: "center",
    fontFamily: fontStyle.regular,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  disabled: {
    opacity: 0.5,
  },
});
