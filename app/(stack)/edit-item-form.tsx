import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Image,
  StyleSheet,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { router, useLocalSearchParams } from "expo-router";
import Toast from "react-native-toast-message";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { FloatingInput } from "@/components/common/FloatingInput";
import Divider from "@/components/common/Divider";
import { PrimaryButton } from "@/components/common/primaryButton";
import CommonDropdown from "@/components/common/CommonDropDown";
import UploadButton from "@/components/common/UploadFile";

import { Validators } from "@/utils/validator";
import { useCategoryManagementStore } from "@/store/catergoryManagement.store";
import { useMenuFlowStore } from "@/store/menuFlow.store";
import { Colors, fontStyle, Typography } from "@/theme";

/* -------------------------------------------------------------------------- */
/*                                    TYPES                                   */
/* -------------------------------------------------------------------------- */

type Option = { label: string; value: string };

type ValidationErrors = {
  title?: string | null;
  description?: string | null;
  price?: string | null;
  salePrice?: string | null;
  category?: string | null;
  subCategory?: string | null;
  dishType?: string | null;
  dietaryType?: string | null;
  image?: string | null;
};

/* -------------------------------------------------------------------------- */

const SectionHeader = ({ title }: { title: string }) => (
  <Text style={styles.sectionHeader}>{title}</Text>
);

const EmptyDropdown = ({ label }: { label: string }) => (
  <View style={styles.emptyDropdown}>
    <Text style={styles.emptyDropdownText}>{label}</Text>
  </View>
);

/* -------------------------------------------------------------------------- */
/*                               EDIT ITEM FORM                               */
/* -------------------------------------------------------------------------- */

const EditItemForm = () => {
  const { item } = useLocalSearchParams<{ item?: string }>();
  const parsedItem = useMemo(() => (item ? JSON.parse(item) : null), [item]);

  /* ------------------------------- FORM STATE ------------------------------ */

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [specialInstruction, setSpecialInstruction] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [tags, setTags] = useState("");

  const [availability, setAvailability] = useState<"in_stock" | "out_of_stock">(
    "in_stock",
  );

  const [isVeg, setIsVeg] = useState(true);

  const [category, setCategory] = useState<Option | null>(null);
  const [subCategory, setSubCategory] = useState<Option | null>(null);
  const [dishType, setDishType] = useState<Option | null>(null);
  const [dietaryType, setDietaryType] = useState<Option | null>(null);

  const [image, setImage] = useState<DocumentPicker.DocumentPickerAsset | null>(
    null,
  );

  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);

  const [errors, setErrors] = useState<ValidationErrors>({});

  /* ------------------------------- STORES ---------------------------------- */

  const {
    categories,
    subCategories,
    dishTypes,
    dietaryTypes,
    fetchCategories,
    fetchSubCategories,
    fetchDishTypes,
    fetchDietaryTypes,
  } = useCategoryManagementStore();

  const { updateMenuItem, loading } = useMenuFlowStore();

  /* ---------------------------- PREFILL DATA ------------------------------- */

  useEffect(() => {
    if (!parsedItem) return;

    setTitle(parsedItem.title ?? "");
    setDescription(parsedItem.description ?? "");
    setPrice(String(parsedItem.price ?? ""));
    setSalePrice(parsedItem.sale_price ? String(parsedItem.sale_price) : "");
    setSpecialInstruction(parsedItem.special_instruction ?? "");
    setIngredients(parsedItem.ingredients ?? "");
    setTags(parsedItem.tags ?? "");
    setAvailability(parsedItem.availability ?? "in_stock");
    setIsVeg(parsedItem.is_veg === 1);

    setCategory(
      parsedItem.category_id
        ? {
            label: parsedItem.category_name,
            value: String(parsedItem.category_id),
          }
        : null,
    );

    setSubCategory(
      parsedItem.sub_category_id
        ? {
            label: parsedItem.sub_category_name,
            value: String(parsedItem.sub_category_id),
          }
        : null,
    );

    setDishType(
      parsedItem.dish_type
        ? {
            label: parsedItem.dish_type_name,
            value: String(parsedItem.dish_type),
          }
        : null,
    );

    setDietaryType(
      parsedItem.dietary_type_id
        ? {
            label: parsedItem.dietary_type_name,
            value: String(parsedItem.dietary_type_id),
          }
        : null,
    );

    if (parsedItem.product_image) {
      const BASE_URL = "https://dd-backend.webiknows.cloud/";
      setExistingImageUrl(
        `${BASE_URL}${parsedItem.product_image.replace(/\\/g, "/")}`,
      );
    }
  }, [parsedItem]);

  /* ----------------------------- FETCH DATA -------------------------------- */

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (!category) return;

    const id = Number(category.value);
    fetchSubCategories(id);
    fetchDishTypes(id);
    fetchDietaryTypes(id);

    // reset only if user changed category
    if (!parsedItem || String(parsedItem.category_id) !== category.value) {
      setSubCategory(null);
      setDishType(null);
      setDietaryType(null);
    }
  }, [category]);

  /* ----------------------------- VALIDATION -------------------------------- */

  const validateForm = useCallback(() => {
    const newErrors: ValidationErrors = {};

    if (Validators.required(title)) newErrors.title = "Dish name is required";
    if (Validators.required(description))
      newErrors.description = "Description is required";
    if (Validators.price(price)) newErrors.price = "Invalid price";
    if (salePrice && Validators.salePrice(price, salePrice))
      newErrors.salePrice = "Sale price must be less than price";

    if (!category) newErrors.category = "Category required";
    if (!subCategory) newErrors.subCategory = "Sub-category required";
    if (!dishType) newErrors.dishType = "Dish type required";
    if (!dietaryType) newErrors.dietaryType = "Dietary type required";

    // image required only for create
    if (!parsedItem && !image) newErrors.image = "Image is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [
    title,
    description,
    price,
    salePrice,
    category,
    subCategory,
    dishType,
    dietaryType,
    image,
  ]);

  /* ------------------------------ SUBMIT ----------------------------------- */

  const handleSubmit = async () => {
    if (!validateForm()) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Please fix highlighted fields",
      });
      return;
    }

    try {
      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("price", String(Number(price)));
      if (salePrice) formData.append("sale_price", String(Number(salePrice)));

      formData.append("category_id", category!.value);
      formData.append("sub_category_id", subCategory!.value);
      formData.append("dish_type", dishType!.value);
      formData.append("dietary_type_id", dietaryType!.value);

      formData.append("availability", availability);
      formData.append("is_veg", isVeg ? "1" : "0");

      if (specialInstruction)
        formData.append("special_instruction", specialInstruction);
      if (ingredients) formData.append("ingredients", ingredients);
      if (tags) formData.append("tags", tags);

      if (image) {
        formData.append("image", {
          uri: image.uri,
          name: image.name,
          type: image.mimeType || "image/jpeg",
        } as any);
      }

      await updateMenuItem(parsedItem.id, formData);

      Toast.show({
        type: "success",
        text1: "Menu item updated 🎉",
      });

      router.back();
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Update failed",
        text2: err?.message || "Something went wrong",
      });
    }
  };

  /* ----------------------------- OPTIONS ----------------------------------- */

  const categoryOptions = categories.map((c) => ({
    label: c.name,
    value: String(c.id),
  }));

  const subCategoryOptions = subCategories.map((s) => ({
    label: s.name,
    value: String(s.id),
  }));

  const dishTypeOptions = dishTypes.map((d) => ({
    label: d.name,
    value: String(d.id),
  }));

  const dietaryTypeOptions = dietaryTypes.map((d) => ({
    label: d.name,
    value: String(d.id),
  }));

  const previewUri = image?.uri || existingImageUrl;
  console.log(existingImageUrl);
  /* ------------------------------- UI -------------------------------------- */

  return (
    <GradientScreen>
      <CommonHeader title="Edit Menu Item" />
      <BottomDrawer heightPercent={0.86}>
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          <SectionHeader title="Basic Details" />

          <FloatingInput label="Dish Name" value={title} onChange={setTitle} />
          <FloatingInput
            label="Description"
            multiline
            type="message"
            value={description}
            onChange={setDescription}
          />
          <FloatingInput label="Price" value={price} onChange={setPrice} />
          <FloatingInput
            label="Sale Price"
            value={salePrice}
            onChange={setSalePrice}
          />

          <UploadButton
            label="Upload Dish Image"
            fileType="image"
            onPick={(file) => {
              setImage(file);
              setExistingImageUrl(null);
            }}
          />

          {previewUri && (
            <Image source={{ uri: `${previewUri}` }} style={styles.preview} />
          )}

          <Divider />

          <SectionHeader title="Category" />
          <CommonDropdown
            label="Select Category"
            value={category}
            options={categoryOptions}
            onSelect={setCategory}
          />

          <SectionHeader title="Sub Category" />
          <CommonDropdown
            label="Select Sub Category"
            value={subCategory}
            options={subCategoryOptions}
            onSelect={setSubCategory}
          />

          <SectionHeader title="Dish Type" />
          <CommonDropdown
            label="Select Dish Type"
            value={dishType}
            options={dishTypeOptions}
            onSelect={setDishType}
          />

          <SectionHeader title="Dietary Type" />
          <CommonDropdown
            label="Select Dietary Type"
            value={dietaryType}
            options={dietaryTypeOptions}
            onSelect={setDietaryType}
          />

          <Divider />

          <SectionHeader title="Availability" />
          <View style={styles.toggleGroup}>
            {[
              {
                value: "in_stock",
                label: "In Stock",
                activeBg: Colors.lightBackground,
                activeBorder: Colors.darkGreen,
                activeText: Colors.darkGreen,
              },
              {
                value: "out_of_stock",
                label: "Out of Stock",
                activeBg: Colors.brandRed + 30,
                activeBorder: Colors.brandRed,
                activeText: Colors.brandRed,
              },
            ].map((opt) => {
              const isActive = availability === opt.value;

              return (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => setAvailability(opt.value as any)}
                  activeOpacity={0.8}
                  style={[
                    styles.toggleButton,
                    {
                      backgroundColor: isActive ? opt.activeBg : Colors.gray100,
                      borderColor: isActive ? opt.activeBorder : Colors.gray300,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleButtonText,
                      {
                        color: isActive ? opt.activeText : Colors.textDark,
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Veg</Text>
            <Switch value={isVeg} onValueChange={setIsVeg} />
          </View>

          <PrimaryButton
            fullWidth
            title={loading ? "Updating..." : "Update Menu Item"}
            loading={loading}
            onPress={handleSubmit}
          />
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default EditItemForm;

/* -------------------------------------------------------------------------- */
/*                                    STYLES                                  */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  sectionHeader: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
    marginVertical: 6,
  },
  emptyDropdown: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  emptyDropdownText: {
    color: Colors.gray600,
  },
  preview: {
    width: "100%",
    height: 140,
    marginVertical: 12,
    borderRadius: 12,
  },
  toggleGroup: {
    flexDirection: "row",
    gap: 12,
    marginVertical: 8,
  },
  toggleButtonText: {
    fontSize: 14,
    fontFamily: fontStyle.semiBold,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
  },
  toggleButtonActive: {
    borderColor: Colors.primary,
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 20,
  },
  switchLabel: {
    fontSize: 16,
    fontFamily: fontStyle.semiBold,
  },
});
