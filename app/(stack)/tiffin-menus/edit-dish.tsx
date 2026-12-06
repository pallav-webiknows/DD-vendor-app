import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import UploadButton from "@/components/common/UploadFile";
import CommonDropdown from "@/components/common/CommonDropDown";
import BottomDrawer from "@/components/ui/BottomDrawer";
import Toast from "react-native-toast-message";

import { Colors, fontStyle, Typography } from "@/theme";
import { Switch } from "react-native";
import { useTiffinStore } from "@/store/tiffinStore";
import { fs } from "@/utils/scale";

const normalizeBoolean = (value: unknown): boolean => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;

  if (typeof value === "string") {
    return ["1", "true"].includes(value.toLowerCase());
  }

  return false;
};

/* ================= TYPES ================= */
type Option = { label: string; value: string };

const BASE_URL = process.env.EXPO_PUBLIC_IMAGE_API_URL;

const EditDishScreen = () => {
  const { item } = useLocalSearchParams<{ item: string }>();
  const parsedItem = item ? JSON.parse(item) : null;

  const { updateTiffin, loading } = useTiffinStore();

  const [values, setValues] = useState({
    name: "",
    price: "",
    mealType: null as Option | null,
    isVeg: true,
    availability: "in_stock" as "in_stock" | "out_of_stock",
    image: null as any,
  });

  useEffect(() => {
    if (!parsedItem) return;
    setValues({
      name: parsedItem.tiffin_name,
      price: String(parsedItem.price),
      mealType: mealOptions.find((m) => m.value === parsedItem.type) || null,
      isVeg: normalizeBoolean(parsedItem.is_veg),
      availability: parsedItem.is_available ? "in_stock" : "out_of_stock",
      image: parsedItem.image_url
        ? {
            uri: BASE_URL + parsedItem.image_url.replace(/\\/g, "/"),
          }
        : null,
    });
  }, []);
  /* ================= OPTIONS ================= */
  const mealOptions = [
    { label: "Lunch", value: "lunch" },
    { label: "Dinner", value: "dinner" },
  ];

  /* ================= VALIDATION ================= */
  const validate = () => {
    if (!values.name.trim()) return "Dish name required";
    if (!values.price || isNaN(Number(values.price)))
      return "Valid price required";
    if (!values.mealType) return "Select meal type";
    return null;
  };

  /* ================= SUBMIT ================= */
  const handleUpdate = async () => {
    const error = validate();
    if (error) {
      Toast.show({ type: "error", text1: error });
      return;
    }

    console.log("isVeg state:", values.isVeg);
    console.log("is_veg being sent:", values.isVeg ? "1" : "0");
    try {
      const formData = new FormData();

      formData.append("tiffin_name", values.name);
      formData.append("price", values.price);
      formData.append("is_veg", values.isVeg ? "1" : "0");
      formData.append("type", values.mealType!.value);
      formData.append(
        "is_available",
        values.availability === "in_stock" ? "true" : "false",
      );
      // only send new image
      if (values.image?.uri && !values.image.uri.includes("http")) {
        formData.append("tiffin_image", {
          uri: values.image.uri,
          name: "tiffin-plan.jpg",
          type: "image/jpeg",
        } as any);
      }
      await updateTiffin(parsedItem.id, formData);

      Toast.show({
        type: "success",
        text1: "Tiffin plan Updated",
      });

      router.back();
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Update failed",
        text2: err?.message,
      });
    }
  };
  /* ================= UI ================= */

  return (
    <GradientScreen>
      <CommonHeader title="Update Tiffin Plan" />
      <BottomDrawer heightPercent={0.9}>
        <ScrollView contentContainerStyle={styles.container}>
          {/* BASIC */}
          <View style={styles.cardSection}>
            <Text style={styles.sectionTitle}>Basic Details</Text>

            <FloatingInput
              label="Plan Name"
              value={values.name}
              onChange={(text) =>
                setValues({ ...values, name: text.trimStart() })
              }
            />

            <FloatingInput
              label="Price (₹)"
              value={values.price}
              keyboardType="number-pad"
              onChange={(text) => setValues({ ...values, price: text })}
            />
          </View>

          {/* PLAN TYPE */}
          <View style={styles.cardSection}>
            <Text style={styles.sectionTitle}>Meal Type</Text>

            <CommonDropdown
              value={values.mealType}
              options={mealOptions}
              onSelect={(val) => setValues({ ...values, mealType: val })}
            />
          </View>

          {/* SETTINGS */}
          <View style={styles.cardSection}>
            <Text style={styles.sectionTitle}>Settings</Text>

            <View style={styles.switchContainer}>
              <Text>Veg Dish</Text>
              <Switch
                value={values.isVeg}
                onValueChange={(val) => setValues({ ...values, isVeg: val })}
              />
            </View>

            <View style={styles.toggleGroup}>
              {["in_stock", "out_of_stock"].map((v) => (
                <TouchableOpacity
                  key={v}
                  onPress={() => setValues({ ...values, availability: v })}
                  style={[
                    styles.toggleButton,
                    values.availability === v && styles.activeToggle,
                  ]}
                >
                  <Text>{v.replace("_", " ")}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* IMAGE */}
          <View style={styles.cardSection}>
            <Text style={styles.sectionTitle}>Plan Image</Text>

            <UploadButton
              label="Update Image"
              bgColor={Colors.lightBackground}
              textColor={Colors.primary}
              iconColor={Colors.primary}
              onPick={(img) => setValues({ ...values, image: img })}
            />

            {values.image?.uri && (
              <Image
                source={{ uri: values.image.uri }}
                style={styles.preview}
              />
            )}
          </View>

          <PrimaryButton
            fullWidth
            title={loading ? "Updating..." : "Update Dish"}
            onPress={handleUpdate}
            disabled={loading}
          />
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default EditDishScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    paddingBottom: 20,
    paddingHorizontal: 12,
    gap: 16,
  },

  /* ================= SECTION ================= */
  cardSection: {
    marginBottom: 12,
    borderRadius: 12,
  },

  sectionTitle: {
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
    marginBottom: 10,
    color: Colors.textDark,
  },

  /* ================= INPUT LABEL ================= */
  label: {
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
    color: Colors.gray700,
    marginBottom: 6,
  },

  /* ================= SWITCH ================= */
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  switchLabel: {
    fontSize: fs(16),
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },

  /* ================= TOGGLE ================= */
  toggleGroup: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },

  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.gray300,
    alignItems: "center",
    backgroundColor: "#fff",
  },

  activeToggle: {
    backgroundColor: Colors.primary + "20",
    borderColor: Colors.primary,
  },

  toggleText: {
    fontFamily: fontStyle.medium,
    color: Colors.gray600,
  },

  activeText: {
    fontFamily: fontStyle.semiBold,
    color: Colors.primary,
  },

  /* ================= IMAGE ================= */
  preview: {
    width: "100%",
    height: 150,
    borderRadius: 12,
    marginTop: 10,
  },

  imageWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },

  changeImageText: {
    color: Colors.primary,
    marginTop: 6,
    fontSize: fs(13),
    fontFamily: fontStyle.medium,
  },

  /* ================= BUTTON ================= */
  submitButton: {
    marginTop: 10,
  },
});
