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
import { useCateringStore } from "@/store/cateringStore";
import { Colors, fontStyle, Typography } from "@/theme";

/* ================= TYPES ================= */
type Option = { label: string; value: string };

const BASE_URL = "https://dd-backend.webiknows.cloud/";

const EditDishScreen = () => {
  const { item } = useLocalSearchParams<{ item: string }>();
  const parsedItem = item ? JSON.parse(item) : null;
  console.log(item);
  const { updateDish, loading } = useCateringStore();

  /* ================= STATE ================= */
  const [dishName, setDishName] = useState("");
  const [price, setPrice] = useState("");
  const [foodType, setFoodType] = useState<Option | null>(null);
  const [mealType, setMealType] = useState<Option | null>(null);
  const [availability, setAvailability] = useState<"in_stock" | "out_of_stock">(
    "in_stock",
  );
  const [image, setImage] = useState<any>(null);

  /* ================= OPTIONS ================= */
  const mealOptions = [
    { label: "Breakfast", value: "breakfast" },
    { label: "Lunch", value: "lunch" },
    { label: "Dinner", value: "dinner" },
  ];

  const foodOptions = [
    { label: "Veg", value: "veg" },
    { label: "Non-Veg", value: "non-veg" },
    { label: "Jain", value: "jain" },
    { label: "Vegan", value: "vegan" },
  ];

  /* ================= PREFILL ================= */
  useEffect(() => {
    if (!parsedItem) return;

    setDishName(parsedItem.dish_name);
    setPrice(String(parsedItem.price));

    setFoodType(
      foodOptions.find((f) => f.value === parsedItem.food_type) || null,
    );

    setMealType(mealOptions.find((m) => m.value === parsedItem.type) || null);

    setAvailability(parsedItem.is_available ? "in_stock" : "out_of_stock");

    // set existing image preview
    if (parsedItem.image_url) {
      setImage({
        uri: BASE_URL + parsedItem.image_url.replace(/\\/g, "/"),
      });
    }
  }, []);

  /* ================= VALIDATION ================= */
  const validate = () => {
    if (!dishName.trim()) return "Dish name required";
    if (!price || isNaN(Number(price))) return "Valid price required";
    if (!foodType) return "Select food type";
    if (!mealType) return "Select meal type";
    return null;
  };

  /* ================= SUBMIT ================= */
  const handleUpdate = async () => {
    const error = validate();
    if (error) {
      Toast.show({ type: "error", text1: error });
      return;
    }

    try {
      const formData = new FormData();

      formData.append("dish_name", dishName);
      formData.append("price", price);
      formData.append("food_type", foodType!.value);
      formData.append("type", mealType!.value);
      formData.append(
        "is_available",
        availability === "in_stock" ? "true" : "false",
      );

      formData.append("dish_image", {
        uri: image.uri,
        name: "dish.jpg",
        type: "image/jpeg",
      } as any);
      console.log(formData);
      await updateDish(parsedItem.id, formData);

      Toast.show({
        type: "success",
        text1: "Dish updated",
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
      <CommonHeader title="Edit Dish" />

      <BottomDrawer heightPercent={0.86}>
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.label}>Dish Name</Text>
          <FloatingInput
            label="Dish name"
            value={dishName}
            onChange={setDishName}
          />

          <Text style={styles.label}>Price</Text>
          <FloatingInput
            label="Price"
            value={price}
            onChange={setPrice}
            keyboardType="number-pad"
          />

          <Text style={styles.label}>Meal Type</Text>
          <CommonDropdown
            value={mealType}
            options={mealOptions}
            onSelect={setMealType}
          />

          <Text style={styles.label}>Food Type</Text>
          <CommonDropdown
            value={foodType}
            options={foodOptions}
            onSelect={setFoodType}
          />

          <Text style={styles.label}>Stock</Text>
          <View style={styles.toggleGroup}>
            {["in_stock", "out_of_stock"].map((v) => (
              <TouchableOpacity
                key={v}
                onPress={() => setAvailability(v as any)}
                style={[
                  styles.toggleButton,
                  availability === v && styles.activeToggle,
                ]}
              >
                <Text>{v.replace("_", " ")}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <UploadButton onPick={setImage} label="Update Image" />

          {image?.uri && (
            <Image source={{ uri: image.uri }} style={styles.preview} />
          )}

          <PrimaryButton
            fullWidth
            title={loading ? "Updating..." : "Update Dish"}
            onPress={handleUpdate}
          />
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default EditDishScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { gap: 12, paddingBottom: 20 },

  label: {
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
  },

  toggleGroup: {
    flexDirection: "row",
    gap: 10,
  },

  toggleButton: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: "center",
  },

  activeToggle: {
    backgroundColor: Colors.primary + "20",
  },

  preview: {
    height: 150,
    borderRadius: 12,
  },
});
