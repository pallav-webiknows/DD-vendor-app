import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Image,
  StyleSheet,
  Alert,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { FloatingInput } from "@/components/common/FloatingInput";
import Divider from "@/components/common/Divider";
import { PrimaryButton } from "@/components/common/primaryButton";
import CommonDropdown from "@/components/common/CommonDropDown";
import { Validators, FileValidators } from "@/utils/validator";
import { useCategoryManagementStore } from "@/store/catergoryManagement.store";
import { useMenuFlowStore } from "@/store/menuFlow.store";
import { Colors, fontStyle, Typography } from "@/theme";
import UploadButton from "@/components/common/UploadFile";
import Toast from "react-native-toast-message";
import { FontAwesome6, Ionicons } from "@expo/vector-icons";
import ExcelUploadModal from "@/components/common/ExcelUploadModal";
import { menuApi } from "@/api/menu.api";

type Option = {
  label: string;
  value: string;
};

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
  [key: string]: string | null | undefined;
};

const SectionHeader = ({ title }: { title: string }) => (
  <Text
    style={{
      fontSize: Typography.h3,
      fontFamily: fontStyle.semiBold,
      marginVertical: 6,
      color: Colors.textDark,
    }}
  >
    {title}
  </Text>
);

const EmptyDropdown = ({ label }: { label: string }) => (
  <View
    style={{
      height: 52,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: Colors.gray600,
      justifyContent: "center",
      paddingHorizontal: 16,
      backgroundColor: "#f8fafc",
    }}
  >
    <Text style={{ color: Colors.gray600, fontFamily: fontStyle.regular }}>
      {label}
    </Text>
  </View>
);

const AddNewItem = () => {
  // Form state
  const [availability, setAvailability] = useState<"in_stock" | "out_of_stock">(
    "in_stock",
  );
  const [isVeg, setIsVeg] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [specialInstruction, setSpecialInstruction] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [tags, setTags] = useState("");

  // Dropdowns
  const [category, setCategory] = useState<Option | null>(null);
  const [subCategory, setSubCategory] = useState<Option | null>(null);
  const [dishType, setDishType] = useState<Option | null>(null);
  const [dietaryType, setDietaryType] = useState<Option | null>(null);
  const [image, setImage] = useState<any>(null);
  const [showUpload, setShowUpload] = useState(false);
  // Validation state
  const [errors, setErrors] = useState<ValidationErrors>({});

  // Store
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

  const { createMenuItem, loading } = useMenuFlowStore();

  // Effects
  useEffect(() => {
    fetchCategories();
  }, []);

  // ✅ FIXED: Category change - CLEAR dependent errors, don't SET them
  useEffect(() => {
    if (category) {
      const id = Number(category.value);
      fetchSubCategories(id);
      fetchDishTypes(id);
      fetchDietaryTypes(id);

      // Reset dependent fields
      setSubCategory(null);
      setDishType(null);
      setDietaryType(null);

      // ✅ FIXED: CLEAR errors instead of setting them
      setErrors((prev) => ({
        ...prev,
        subCategory: null, // ✅ CLEAR
        dishType: null, // ✅ CLEAR
        dietaryType: null, // ✅ CLEAR
      }));
    }
  }, [category]);

  // 🔥 REAL-TIME VALIDATION FUNCTIONS
  const validateTitle = useCallback((value: string) => {
    return Validators.required(value, "Dish name");
  }, []);

  const validateDescription = useCallback((value: string) => {
    return Validators.required(value, "Description");
  }, []);

  const validatePrice = useCallback((value: string) => {
    return Validators.price(value);
  }, []);

  const validateSalePrice = useCallback((priceVal: string, saleVal: string) => {
    return Validators.salePrice(priceVal, saleVal);
  }, []);

  const validateImage = useCallback(
    (file: DocumentPicker.DocumentPickerAsset | null) => {
      if (!file?.uri) return "Dish image is required";
      return null; // ✅ Fixed: removed FileValidators.image(file.name)
    },
    [],
  );

  // 🔥 INLINE VALIDATION HANDLERS
  const handleTitleChange = (value: string) => {
    setTitle(value);
    const error = validateTitle(value);
    setErrors((prev) => ({ ...prev, title: error || null }));
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    const error = validateDescription(value);
    setErrors((prev) => ({ ...prev, description: error || null }));
  };

  const handlePriceChange = (value: string) => {
    setPrice(value);
    const priceError = validatePrice(value);
    setErrors((prev) => ({
      ...prev,
      price: priceError || null,
      salePrice:
        salePrice && priceError
          ? null
          : salePrice
            ? validateSalePrice(value, salePrice) || null
            : null,
    }));
  };

  const handleSalePriceChange = (value: string) => {
    setSalePrice(value);
    const error = price ? validateSalePrice(price, value) : null;
    setErrors((prev) => ({ ...prev, salePrice: error || null }));
  };

  const handleImagePick = (file: any) => {
    setImage(file);
    setErrors((prev) => ({ ...prev, image: null }));
  };

  // 🔥 FULL FORM VALIDATION (for submit)
  const validateForm = useCallback(() => {
    const newErrors: ValidationErrors = {};

    // Title
    const titleError = validateTitle(title);
    if (titleError) newErrors.title = titleError;

    // Description
    const descError = validateDescription(description);
    if (descError) newErrors.description = descError;

    // Price
    const priceError = validatePrice(price);
    if (priceError) newErrors.price = priceError;

    // Sale Price
    if (salePrice) {
      const saleError = validateSalePrice(price, salePrice);
      if (saleError) newErrors.salePrice = saleError;
    }

    // Dropdowns
    if (!category) newErrors.category = "Category is required";
    if (!subCategory) newErrors.subCategory = "Sub-category is required";
    if (!dishType) newErrors.dishType = "Dish type is required";
    if (!dietaryType) newErrors.dietaryType = "Dietary type is required";

    // Image
    const imageErrorMsg = validateImage(image);
    if (imageErrorMsg) newErrors.image = imageErrorMsg;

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
    validateTitle,
    validateDescription,
    validatePrice,
    validateSalePrice,
    validateImage,
  ]);
  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPrice("");
    setSalePrice("");
    setImage(null);
    setCategory(null);
    setSubCategory(null);
    setDishType(null);
    setDietaryType(null);
    setSpecialInstruction("");
    setIngredients("");
    setTags("");
    setAvailability("in_stock");
    setIsVeg(true);
    setErrors({});
  };
  // Form submission
  const handleSubmit = async () => {
    const isValid = validateForm();
    if (!isValid) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Please fix all fields marked in red",
      });
      return;
    }

    try {
      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("price", price);
      if (salePrice.trim()) formData.append("sale_price", salePrice);
      formData.append("category_id", String(category!.value));
      formData.append("sub_category_id", String(subCategory!.value));
      formData.append("dish_type", String(dishType!.value));
      formData.append("dietary_type_id", String(dietaryType!.value));
      formData.append("special_instruction", specialInstruction.trim());
      formData.append("ingredients", ingredients.trim());
      formData.append("tags", tags.trim());
      formData.append("availability", availability);
      formData.append("is_veg", isVeg ? "1" : "0");

      if (image) {
        formData.append("image", {
          type: image.type ?? "image/jpeg",
          name: image.name ?? `image-${Date.now()}.jpg`,
          uri: image.uri,
        } as any);
      }

      const res = await createMenuItem(formData as any);

      if (res?.success) {
        Toast.show({
          type: "success",
          text1: res.message || "Menu item created 🎉",
        });
        resetForm();
      } else {
        Toast.show({
          type: "error",
          text1: res?.message || "Failed to create item",
        });
      }
      // Reset form
    } catch (error: any) {
      console.error("Create menu item failed:", error);
      Toast.show({
        type: "error",
        text1: "Failed to create item",
        text2: error?.message || "Something went wrong. Please try again.",
      });
    }
  };

  // Memoized options
  const categoryOptions = useMemo(
    () => categories.map((c) => ({ label: c.name, value: String(c.id) })),
    [categories],
  );
  const subCategoryOptions = useMemo(
    () => subCategories.map((s) => ({ label: s.name, value: String(s.id) })),
    [subCategories],
  );
  const dishTypeOptions = useMemo(
    () => dishTypes.map((d) => ({ label: d.name, value: String(d.id) })),
    [dishTypes],
  );
  const dietaryTypeOptions = useMemo(
    () => dietaryTypes.map((d) => ({ label: d.name, value: String(d.id) })),
    [dietaryTypes],
  );

  const previewUri = image?.uri || null;

  // ✅ FIXED: Form valid state matches validateForm exactly
  const isFormValid = useMemo(() => {
    return !(
      validateTitle(title) ||
      validateDescription(description) ||
      validatePrice(price) ||
      (salePrice && validateSalePrice(price, salePrice)) ||
      !category ||
      !subCategory ||
      !dishType ||
      !dietaryType ||
      validateImage(image)
    );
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
    validateTitle,
    validateDescription,
    validatePrice,
    validateSalePrice,
    validateImage,
  ]);

  return (
    <GradientScreen>
      <CommonHeader title="Add New Item" />

      <BottomDrawer heightPercent={0.86}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* BASIC DETAILS */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <SectionHeader title="New Item Details" />
            <TouchableOpacity
              onPress={() => setShowUpload(true)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                backgroundColor: Colors.lightBackground,
                padding: 8,
                borderRadius: 8,
              }}
            >
              <FontAwesome6
                name="file-arrow-up"
                size={18}
                color={Colors.primary}
              />
              <Text
                style={{
                  fontFamily: fontStyle.semiBold,
                  fontSize: Typography.small,
                  color: Colors.primary,
                  lineHeight: 18,
                }}
              >
                Excel
              </Text>
            </TouchableOpacity>
          </View>

          <FloatingInput
            label="Dish Name"
            required
            value={title}
            error={errors.title || undefined}
            onChange={handleTitleChange}
          />

          <FloatingInput
            label="Description"
            multiline
            numberOfLines={3}
            required
            value={description}
            error={errors.description || undefined}
            onChange={handleDescriptionChange}
          />

          <FloatingInput
            label="Price (₹)"
            keyboardType="number-pad"
            required
            value={price}
            error={errors.price || undefined}
            onChange={handlePriceChange}
          />

          <FloatingInput
            label="Sale Price (₹)"
            keyboardType="number-pad"
            value={salePrice}
            error={errors.salePrice || undefined}
            onChange={handleSalePriceChange}
          />

          {/* IMAGE UPLOAD */}
          <UploadButton
            textColor={Colors.primary}
            bgColor={Colors.lightBackground}
            iconColor={Colors.primary}
            label="Upload Dish Image"
            iconName="camera-outline"
            fileType="image"
            onPick={handleImagePick} // ✅ Fixed: proper handler
          />

          {previewUri && (
            <Image source={{ uri: previewUri }} style={styles.preview} />
          )}

          <Divider />

          {/* CATEGORIES */}
          <SectionHeader title="Category" />
          {categoryOptions.length ? (
            <CommonDropdown
              label="Select Category"
              value={category}
              options={categoryOptions}
              onSelect={(option) => {
                setCategory(option);
                setErrors((prev) => ({ ...prev, category: null }));
              }}
              error={errors.category || undefined}
            />
          ) : (
            <EmptyDropdown label="Loading categories..." />
          )}

          {/* SUB CATEGORY */}
          <SectionHeader title="Sub Category" />
          {subCategoryOptions.length ? (
            <CommonDropdown
              label="Select Sub Category *"
              value={subCategory}
              options={subCategoryOptions}
              onSelect={(option) => {
                setSubCategory(option);
                setErrors((prev) => ({ ...prev, subCategory: null })); // ✅ Fixed: clear error
              }}
              error={errors.subCategory || undefined}
            />
          ) : category ? (
            <EmptyDropdown label="Select category first" />
          ) : (
            <EmptyDropdown label="No sub-categories" />
          )}

          {/* DISH TYPE */}
          <SectionHeader title="Dish Type" />
          {dishTypeOptions.length ? (
            <CommonDropdown
              label="Select Dish Type *"
              value={dishType}
              options={dishTypeOptions}
              onSelect={(option) => {
                setDishType(option);
                setErrors((prev) => ({ ...prev, dishType: null })); // ✅ Fixed: clear error
              }}
              error={errors.dishType || undefined}
            />
          ) : category ? (
            <EmptyDropdown label="Select category first" />
          ) : (
            <EmptyDropdown label="No dish types" />
          )}

          {/* DIETARY TYPE */}
          <SectionHeader title="Dietary Type" />
          {dietaryTypeOptions.length ? (
            <CommonDropdown
              label="Select Dietary Type *"
              value={dietaryType}
              options={dietaryTypeOptions}
              onSelect={(option) => {
                setDietaryType(option);
                setErrors((prev) => ({ ...prev, dietaryType: null })); // ✅ Fixed: clear error
              }}
              error={errors.dietaryType || undefined}
            />
          ) : category ? (
            <EmptyDropdown label="Select category first" />
          ) : (
            <EmptyDropdown label="No dietary types" />
          )}

          <Divider />

          {/* ADDITIONAL INFO */}
          <SectionHeader title="Additional Info" />
          <FloatingInput
            label="Special Instructions"
            type="message"
            numberOfLines={3}
            value={specialInstruction}
            onChange={setSpecialInstruction}
          />
          <FloatingInput
            label="Ingredients"
            type="message"
            numberOfLines={3}
            value={ingredients}
            onChange={setIngredients}
          />
          <FloatingInput
            label="Tags (comma separated)"
            value={tags}
            onChange={setTags}
          />

          {/* 🔥 AVAILABILITY SECTION */}
          <Divider />

          <SectionHeader title="Availability" />
          <View style={styles.toggleGroup}>
            {[
              {
                value: "in_stock" as const,
                label: "In Stock",
                bgColor: "#dcfce7",
                borderColor: "#22c55e",
                textColor: "#15803d",
              },
              {
                value: "out_of_stock" as const,
                label: "Out of Stock",
                bgColor: "#fee2e2",
                borderColor: "#ef4444",
                textColor: "#dc2626",
              },
            ].map(({ value, label, bgColor, borderColor, textColor }) => (
              <TouchableOpacity
                key={value}
                onPress={() => setAvailability(value)}
                style={[
                  styles.toggleButton,
                  availability === value && [
                    styles.toggleButtonActive,
                    {
                      backgroundColor: bgColor,
                      borderColor: borderColor,
                    },
                  ],
                ]}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.toggleButtonText,
                    availability === value && [
                      styles.toggleButtonTextActive,
                      { color: textColor },
                    ],
                  ]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Divider />

          {/* VEG/NON-VEG */}
          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Veg</Text>
            <Switch
              value={isVeg}
              onValueChange={setIsVeg}
              trackColor={{ true: Colors.primary, false: Colors.gray300 }}
              thumbColor={isVeg ? "#fff" : Colors.gray300}
            />
          </View>

          {/* SUBMIT BUTTON */}
          <PrimaryButton
            title={loading ? "Creating..." : "Create Menu Item"}
            fullWidth
            loading={loading}
            disabled={loading || !isFormValid}
            onPress={handleSubmit}
          />
        </ScrollView>
      </BottomDrawer>
      <ExcelUploadModal
        visible={showUpload}
        onClose={() => setShowUpload(false)}
        title="Upload Menu Excel"
        onUpload={(formData) => menuApi.uploadMenu(formData)}
        onSuccess={() => {
          Toast.show({
            type: "success",
            text1: "Menu uploaded successfully",
          });
        }}
      />
    </GradientScreen>
  );
};

export default AddNewItem;

const styles = StyleSheet.create({
  preview: {
    width: "100%",
    height: 140,
    borderRadius: 12,
    marginVertical: 12,
    resizeMode: "contain",
    backgroundColor: Colors.gray100,
    borderWidth: 1,
    borderColor: Colors.gray300,
  },
  toggleGroup: {
    flexDirection: "row",
    gap: 12,
    marginVertical: 8,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc",
    borderColor: Colors.gray300,
  },
  toggleButtonActive: {
    // shadowOpacity: 0.3,
    // shadowRadius: 12,
  },
  toggleButtonText: {
    fontSize: 16,
    fontFamily: fontStyle.semiBold,
    color: Colors.gray600,
  },
  toggleButtonTextActive: {
    fontSize: 16,
    fontFamily: fontStyle.bold,
  },

  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  switchLabel: {
    fontSize: 18,
    fontFamily: fontStyle.bold,
    color: Colors.textDark,
  },
});
