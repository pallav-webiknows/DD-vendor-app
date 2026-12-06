import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Image,
  StyleSheet,
} from "react-native";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import UploadButton from "@/components/common/UploadFile";
import CommonDropdown from "@/components/common/CommonDropDown";
import { Colors, fontStyle, Typography } from "@/theme";
import BottomDrawer from "@/components/ui/BottomDrawer";
import Toast from "react-native-toast-message";
import { useCateringStore } from "@/store/cateringStore";
import { useTiffinStore } from "@/store/tiffinStore";
import { fs } from "@/utils/scale";

/* ================= TYPES ================= */
type Option = { label: string; value: string };

const AddDishScreen = () => {
  const { createTiffin, loading } = useTiffinStore();

  const [dishName, setDishName] = useState("");
  const [price, setPrice] = useState("");
  const [foodType, setFoodType] = useState<Option | null>(null);
  const [availability, setAvailability] = useState<"in_stock" | "out_of_stock">(
    "in_stock",
  );
  const [mealType, setMealType] = useState<Option | null>(null);
  const [image, setImage] = useState<any>(null);
  const [isVeg, setIsVeg] = useState(true);
  const mealOptions: Option[] = [
    { label: "Lunch", value: "lunch" },
    { label: "Dinner", value: "dinner" },
  ];

  const previewUri = image?.uri;

  /* ================= VALIDATION ================= */
  const validate = () => {
    if (!dishName.trim()) return "Plan name is required";

    if (!price || isNaN(Number(price))) return "Enter valid price";

    if (Number(price) <= 0) return "Price must be greater than 0";

    if (!mealType) return "Select plan type";

    if (!image) return "Upload plan image";

    return null;
  };
  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    if (loading) return; // prevent double click

    const error = validate();
    if (error) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: error,
      });
      return;
    }

    try {
      const formData = new FormData();

      formData.append("tiffin_name", dishName.trim());
      formData.append("price", price);
      formData.append("is_veg", isVeg ? "1" : "0");
      formData.append(
        "is_available",
        availability === "in_stock" ? "true" : "false",
      );
      formData.append("type", mealType!.value);
      formData.append("rating", "1");
      formData.append("tiffin_image", {
        uri: image.uri,
        name: image.fileName || `dish_${Date.now()}.jpg`,
        type: image.type || "image/jpeg",
      } as any);

      const res = await createTiffin(formData);
      Toast.show({
        type: "success",
        text1: "Plan Added 🍽️",
        text2: `${res?.message}` || "The new plan has been added successfully.",
      });

      // reset
      setDishName("");
      setPrice("");
      setMealType(null);
      setImage(null);
      setFoodType(null);
      setAvailability("in_stock");
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Failed",
        text2: err?.message || "Something went wrong",
      });
    }
  };

  return (
    <GradientScreen>
      <CommonHeader title="Add Dish" />

      <BottomDrawer heightPercent={0.86}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          {/* ================= BASIC INFO ================= */}
          <View style={styles.cardSection}>
            <Text style={styles.sectionTitle}>Basic Details</Text>

            <FloatingInput
              label="Plan Name"
              value={dishName}
              onChange={(text) => setDishName(text.trimStart())}
            />

            <FloatingInput
              label="Price (₹)"
              keyboardType="number-pad"
              value={price}
              onChange={(text) => {
                if (/^\d*\.?\d*$/.test(text)) {
                  setPrice(text);
                }
              }}
            />
          </View>

          {/* ================= PLAN TYPE ================= */}
          <View style={styles.cardSection}>
            <Text style={styles.sectionTitle}>Plan Type</Text>

            <CommonDropdown
              label="Select Plan Type"
              value={mealType}
              options={mealOptions}
              onSelect={setMealType}
            />
          </View>

          {/* ================= SETTINGS ================= */}
          <View style={styles.cardSection}>
            <Text style={styles.sectionTitle}>Settings</Text>

            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Veg Plan</Text>
              <Switch
                value={isVeg}
                onValueChange={setIsVeg}
                trackColor={{ true: Colors.primary, false: Colors.gray300 }}
                thumbColor={isVeg ? "#fff" : Colors.gray300}
              />
            </View>

            <View style={styles.toggleGroup}>
              {[
                { label: "In Stock", value: "in_stock" },
                { label: "Out of Stock", value: "out_of_stock" },
              ].map((item) => (
                <TouchableOpacity
                  key={item.value}
                  onPress={() => setAvailability(item.value as any)}
                  style={[
                    styles.toggleButton,
                    availability === item.value && styles.activeToggle,
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleText,
                      availability === item.value && styles.activeText,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ================= IMAGE ================= */}
          <View style={styles.cardSection}>
            <Text style={styles.sectionTitle}>Plan Image</Text>

            <UploadButton
              label="Upload Plan Image"
              iconName="camera-outline"
              fileType="image"
              onPick={setImage}
              textColor={Colors.primary}
              bgColor={Colors.lightBackground}
              iconColor={Colors.primary}
            />

            {previewUri && (
              <Image
                source={{ uri: previewUri }}
                style={styles.preview}
                resizeMode="cover"
              />
            )}
          </View>

          {/* ================= SUBMIT ================= */}
          <PrimaryButton
            fullWidth
            title={loading ? "Adding..." : "Add Plan"}
            onPress={handleSubmit}
            disabled={loading}
          />
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default AddDishScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    paddingBottom: 20,
    gap: 14,
    paddingHorizontal: 10,
  },

  section: {
    gap: 10,
  },

  label: {
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
    marginTop: 10,
    color: Colors.textDark,
  },

  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardSection: {
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
    marginBottom: 10,
    color: Colors.textDark,
  },
  toggleGroup: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },

  toggleButton: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.gray300,
    alignItems: "center",
  },

  activeToggle: {
    backgroundColor: Colors.primary + "20",
    borderColor: Colors.primary,
  },

  toggleText: {
    color: Colors.gray600,
    fontFamily: fontStyle.medium,
  },

  activeText: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  preview: {
    width: "100%",
    height: 150,
    borderRadius: 12,
    marginTop: 10,
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  switchLabel: {
    fontSize: fs(18),
    fontFamily: fontStyle.bold,
    color: Colors.textDark,
  },
});
