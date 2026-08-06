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

/* ================= TYPES ================= */
type Option = { label: string; value: string };

const AddDishScreen = () => {
  const { createDish, loading } = useCateringStore();

  const [dishName, setDishName] = useState("");
  const [price, setPrice] = useState("");
  const [foodType, setFoodType] = useState<Option | null>(null);
  const [availability, setAvailability] = useState<"in_stock" | "out_of_stock">(
    "in_stock",
  );
  const [mealType, setMealType] = useState<Option | null>(null);
  const [image, setImage] = useState<any>(null);

  const mealOptions: Option[] = [
    { label: "Breakfast", value: "breakfast" },
    { label: "Lunch", value: "lunch" },
    { label: "Dinner", value: "dinner" },
  ];

  const foodOptions: Option[] = [
    { label: "Veg", value: "veg" },
    { label: "Non-Veg", value: "non-veg" },
    { label: "Jain", value: "jain" },
    { label: "Vegan", value: "vegan" },
  ];
  const previewUri = image?.uri;

  /* ================= VALIDATION ================= */
  const validate = () => {
    if (!dishName.trim()) return "Dish name is required";
    if (!price || isNaN(Number(price))) return "Valid price is required";
    if (Number(price) <= 0) return "Price must be greater than 0";
    if (!mealType) return "Please select meal type";
    if (!foodType) return "Please select food type";
    if (!image) return "Please upload dish image";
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

      formData.append("dish_name", dishName.trim());
      formData.append("price", price);
      formData.append("food_type", foodType!.value);
      formData.append(
        "is_available",
        availability === "in_stock" ? "true" : "false",
      );
      formData.append("type", mealType!.value);
      formData.append("rating", "1");
      formData.append("dish_image", {
        uri: image.uri,
        name: image.fileName || `dish_${Date.now()}.jpg`,
        type: image.type || "image/jpeg",
      } as any);

      const res = await createDish(formData);
      console.log(res);
      Toast.show({
        type: "success",
        text1: "Dish Added 🍽️",
        text2: "Successfully created",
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
          {/* ================= INPUTS ================= */}
          <View style={styles.section}>
            <Text style={styles.label}>Title</Text>
            <FloatingInput
              label="Dish Name"
              value={dishName}
              onChange={setDishName}
            />
            <Text style={styles.label}>Meal price</Text>
            <FloatingInput
              label="Price (₹)"
              keyboardType="number-pad"
              value={price}
              onChange={setPrice}
            />
          </View>

          {/* ================= MEAL TYPE ================= */}
          <Text style={styles.label}>Meal Type</Text>
          <CommonDropdown
            label="Select Meal Type"
            value={mealType}
            options={mealOptions}
            onSelect={setMealType}
          />

          {/* ================= VEG ================= */}
          <Text style={styles.label}>Food Type</Text>
          <CommonDropdown
            label="Select Food Type"
            value={foodType}
            options={foodOptions}
            onSelect={setFoodType}
          />

          {/* ================= STOCK ================= */}
          <Text style={styles.label}>Stock Status</Text>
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

          {/* ================= IMAGE ================= */}
          <Text style={styles.label}>Dish Image</Text>
          <UploadButton
            label="Upload Dish Image"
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

          {/* ================= SUBMIT ================= */}
          <PrimaryButton
            fullWidth
            title={loading ? "Adding..." : "Add Dish"}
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
    paddingBottom: 24,
    gap: 14,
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

  toggleGroup: {
    flexDirection: "row",
    gap: 10,
    marginVertical: 10,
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
});
