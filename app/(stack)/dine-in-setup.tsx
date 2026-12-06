import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  useWindowDimensions,
} from "react-native";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import BottomDrawer from "@/components/ui/BottomDrawer";

import { SelectionItem, SliderInput } from "@/components/common/selections";
import TimeInput from "@/components/common/TimeInput";
import { FloatingInput } from "@/components/common/FloatingInput";
import ImageUploadButton, {
  UploadImageFile,
} from "@/components/common/ImageUploadButton";
import { PrimaryButton } from "@/components/common/primaryButton";

import Toast from "react-native-toast-message";
import { Colors, Spacing, Typography, fontStyle } from "@/theme";
import { useDiningStore } from "@/store/diningStore";
import { fs } from "@/utils/scale";

/* ------------------------------------------------ */
/* CONFIG */
/* ------------------------------------------------ */

const CONFIG = {
  weekday: {
    title: "Week Days",
    subtitle: "Non-Primary Time (Mon–Thu)",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday"],
  },
  weekend: {
    title: "Weekends",
    subtitle: "Prime Time (Fri–Sun)",
    days: ["Friday", "Saturday", "Sunday"],
  },
};

const DISCOUNT_OPTIONS = [
  { label: "Food", value: "food" },
  { label: "Drinks", value: "drinks" },
  { label: "Total Bill", value: "total_bill" },
];

/* ------------------------------------------------ */
/* SCREEN */
/* ------------------------------------------------ */

const DineInSetup = () => {
  const { createDiningSetup, loading, success, error, reset } =
    useDiningStore();

  const [mode, setMode] = useState<"weekday" | "weekend">("weekday");

  const [openingTime, setOpeningTime] = useState(new Date());
  const [closingTime, setClosingTime] = useState(new Date());

  const [discount, setDiscount] = useState(10);
  const [discountFor, setDiscountFor] = useState<string[]>([]);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);

  const [about, setAbout] = useState("");
  const [facilities, setFacilities] = useState("");
  const [maxGuests, setMaxGuests] = useState("");

  const [images, setImages] = useState<(UploadImageFile | null)[]>(
    Array(6).fill(null),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const current = CONFIG[mode];
  const { width } = useWindowDimensions();

  /* ------------------------------------------------ */
  /* HELPERS */
  /* ------------------------------------------------ */

  const formatTime = (d: Date) => d.toTimeString().slice(0, 8);

  const toggleDay = useCallback(
    (day: string) => {
      setSelectedDays((prev) => {
        const updated = prev.includes(day)
          ? prev.filter((d) => d !== day)
          : [...prev, day];

        if (errors.days) {
          setErrors((prev) => ({ ...prev, days: "" }));
        }

        return updated;
      });
    },
    [errors.days],
  );

  const toggleDiscount = (value: string) => {
    setDiscountFor((prev) => {
      const updated = prev.includes(value)
        ? prev.filter((d) => d !== value)
        : [...prev, value];

      if (errors.discountFor) {
        setErrors((prev) => ({ ...prev, discountFor: "" }));
      }

      return updated;
    });
  };

  const addImage = (index: number, file: UploadImageFile | null) => {
    setImages((prev) => {
      const updated = [...prev];
      updated[index] = file;
      return updated;
    });

    if (errors.images) {
      setErrors((prev) => ({ ...prev, images: "" }));
    }
  };
  /* ------------------------------------------------ */
  /* VALIDATION */
  /* ------------------------------------------------ */
  const validateTime = () => {
    if (!openingTime || !closingTime) {
      return "Please select both opening and closing time.";
    }

    const start = new Date(openingTime);
    const end = new Date(closingTime);

    if (start.getTime() === end.getTime()) {
      return "Opening and closing time cannot be the same.";
    }

    if (end <= start) {
      return "Closing time must be later than opening time.";
    }

    return "";
  };
  const validate = () => {
    const newErrors: Record<string, string> = {};

    /* ---------- Time Validation ---------- */

    const timeError = validateTime();
    if (timeError) {
      newErrors.time = timeError;
    }

    /* ---------- Days ---------- */

    if (!selectedDays.length) {
      newErrors.days = "Please select at least one operating day.";
    }

    /* ---------- Discount ---------- */

    if (!discountFor.length) {
      newErrors.discountFor = "Select where the discount should apply.";
    }

    if (discount <= 0 || discount > 100) {
      newErrors.discount = "Discount must be between 1% and 100%.";
    }

    /* ---------- Guest Capacity ---------- */

    if (!maxGuests.trim()) {
      newErrors.maxGuests = "Please enter maximum guest capacity.";
    } else if (isNaN(Number(maxGuests))) {
      newErrors.maxGuests = "Guest capacity must be a valid number.";
    } else if (Number(maxGuests) <= 0) {
      newErrors.maxGuests = "Guest capacity must be greater than 0.";
    } else if (Number(maxGuests) > 1000) {
      newErrors.maxGuests = "Guest capacity seems too large.";
    }

    /* ---------- About ---------- */

    if (!about.trim()) {
      newErrors.about =
        "Please provide a short description of your restaurant.";
    } else if (about.trim().length < 5) {
      newErrors.about =
        "Description is too short. Please provide more details.";
    }

    /* ---------- Facilities ---------- */

    if (!facilities.trim()) {
      newErrors.facilities = "Please list available facilities.";
    }

    /* ---------- Images ---------- */

    const uploadedImages = images.filter(Boolean);

    if (!uploadedImages.length) {
      newErrors.images = "Please upload at least one restaurant image.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ------------------------------------------------ */
  /* SUBMIT */
  /* ------------------------------------------------ */
  const resetForm = () => {
    setMode("weekday");
    setOpeningTime(new Date());
    setClosingTime(new Date());

    setDiscount(10);
    setDiscountFor([]);
    setSelectedDays([]);

    setAbout("");
    setFacilities("");
    setMaxGuests("");

    setImages(Array(6).fill(null));
    setErrors({});
  };
  const handleSave = async () => {
    if (!validate()) {
      Toast.show({
        type: "error",
        text1: "Please fix highlighted fields",
      });
      return;
    }

    try {
      const res = await createDiningSetup({
        type: mode,
        discount_percentage: discount,
        discount_for: discountFor,
        days: selectedDays.map((d) => d.toLowerCase()),
        start_time: formatTime(openingTime),
        end_time: formatTime(closingTime),
        about_us: about.trim(),
        available_facilities: facilities.trim(),
        maximum_guest_count: Number(maxGuests),
        images: images.filter(Boolean),
      });

      console.log(res);

      if (res?.success) {
        Toast.show({
          type: "success",
          text1: res.message || "Dining setup created successfully 🎉",
        });

        resetForm();
      } else {
        Toast.show({
          type: "error",
          text1: res?.message || "Something went wrong",
        });
      }
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Network error, please try again",
      });
    }
  };

  const allDaysSelected = selectedDays.length === current.days.length;
  const allDiscountSelected = discountFor.length === DISCOUNT_OPTIONS.length;

  return (
    <GradientScreen>
      <CommonHeader title="Dining Setup" />

      <BottomDrawer heightPercent={0.86}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Mode Toggle */}
          <View style={styles.toggleRow}>
            <Text style={styles.sectionTitle}>{current.title}</Text>

            <Switch
              trackColor={{ false: "#ccc", true: "#A5D6A7" }}
              thumbColor={mode === "weekend" ? "#2E7D32" : "#f4f3f4"}
              value={mode === "weekend"}
              onValueChange={(v) => {
                setMode(v ? "weekend" : "weekday");
                setSelectedDays([]);
                setErrors({});
              }}
            />
          </View>

          {/* Time */}
          <Text style={styles.sectionTitle}>Working Time</Text>
          <Text style={styles.subText}>{current.subtitle}</Text>

          <View style={styles.timeRow}>
            <TimeInput
              label="Start"
              value={openingTime}
              onChange={(time) => {
                setOpeningTime(time);
                if (errors.time) {
                  setErrors((prev) => ({ ...prev, time: "" }));
                }
              }}
            />

            <TimeInput
              label="End"
              value={closingTime}
              onChange={(time) => {
                setClosingTime(time);
                if (errors.time) {
                  setErrors((prev) => ({ ...prev, time: "" }));
                }
              }}
            />
          </View>
          {errors.time && <Text style={styles.errorText}>{errors.time}</Text>}

          {/* Discount */}
          <Text style={styles.sectionTitle}>Add Discount</Text>

          <SliderInput
            value={discount}
            min={1}
            max={100}
            onChange={(val) => {
              setDiscount(val);
              if (errors.discount) {
                setErrors((prev) => ({ ...prev, discount: "" }));
              }
            }}
          />
          {errors.discount && (
            <Text style={styles.errorText}>{errors.discount}</Text>
          )}

          {/* Discount For */}
          <View style={styles.headerRow}>
            <Text style={styles.sectionTitle}>Discount For</Text>
            <Text
              style={styles.selectAll}
              onPress={() =>
                setDiscountFor(
                  allDiscountSelected
                    ? []
                    : DISCOUNT_OPTIONS.map((d) => d.value),
                )
              }
            >
              Select All
            </Text>
          </View>

          <View style={styles.grid}>
            {DISCOUNT_OPTIONS.map((item) => (
              <SelectionItem
                key={item.value}
                label={item.label}
                selected={discountFor.includes(item.value)}
                onPress={() => toggleDiscount(item.value)}
              />
            ))}
          </View>

          {errors.discountFor && (
            <Text style={styles.errorText}>{errors.discountFor}</Text>
          )}

          {/* Days */}
          <View style={styles.headerRow}>
            <Text style={styles.sectionTitle}>Select Days</Text>
            <Text
              style={styles.selectAll}
              onPress={() =>
                setSelectedDays(allDaysSelected ? [] : current.days)
              }
            >
              Select All
            </Text>
          </View>

          <View style={styles.daysGrid}>
            {current.days.map((day) => (
              <View key={day} style={styles.dayItem}>
                <SelectionItem
                  label={day}
                  selected={selectedDays.includes(day)}
                  onPress={() => toggleDay(day)}
                />
              </View>
            ))}
          </View>

          {errors.days && <Text style={styles.errorText}>{errors.days}</Text>}

          {/* Guest Capacity */}
          <Text style={styles.sectionTitle}>Max Guest Capacity</Text>

          <FloatingInput
            label="Enter guest capacity"
            keyboardType="numeric"
            value={maxGuests}
            error={errors.maxGuests}
            onChange={(text) => {
              setMaxGuests(text);
              if (errors.maxGuests) {
                setErrors((prev) => ({
                  ...prev,
                  maxGuests: "",
                }));
              }
            }}
          />

          {/* About */}
          <Text style={styles.sectionTitle}>About Us</Text>

          <FloatingInput
            label="eg. 1600 for two"
            value={about}
            error={errors.about}
            onChange={(text) => {
              setAbout(text);
              if (errors.about) {
                setErrors((prev) => ({
                  ...prev,
                  about: "",
                }));
              }
            }}
          />

          {/* Facilities */}
          <Text style={styles.sectionTitle}>Facilities</Text>

          <FloatingInput
            label="eg. Takeaway available"
            value={facilities}
            error={errors.facilities}
            onChange={(text) => {
              setFacilities(text);
              if (errors.facilities) {
                setErrors((prev) => ({
                  ...prev,
                  facilities: "",
                }));
              }
            }}
          />

          {errors.images && (
            <Text style={styles.errorText}>{errors.images}</Text>
          )}
          <Text style={{ color: Colors.textDark, fontSize: Typography.small }}>
            Upload your Dine In Images
          </Text>
          {/* Image Upload */}
          <View style={styles.imageGrid}>
            {images.map((img, index) => (
              <View key={index} style={styles.imageItem}>
                <ImageUploadButton
                  label={`Image ${index + 1}`}
                  value={img}
                  onChange={(file) => addImage(index, file)}
                />
              </View>
            ))}
          </View>

          <PrimaryButton
            title={loading ? "Saving..." : "Proceed"}
            fullWidth
            disabled={loading}
            onPress={handleSave}
          />
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default DineInSetup;

/* ------------------------------------------------ */
/* STYLES */
/* ------------------------------------------------ */

const styles = StyleSheet.create({
  container: { flex: 1 },

  content: {
    padding: 16,
    paddingBottom: 40,
  },

  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  sectionTitle: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.h3,
    color: Colors.textDark,
  },

  subText: {
    color: Colors.gray600,
    fontSize: Typography.small,
    marginBottom: Spacing.md,
  },

  selectAll: {
    color: Colors.primary,
    fontFamily: fontStyle.medium,
    fontSize: Typography.small,
  },

  timeRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: Spacing.md,
  },

  grid: {
    marginVertical: Spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  dayItem: {
    width: "50%",
  },

  imageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginVertical: 16,
  },

  imageItem: {
    width: "33%",
    padding: 8,
  },

  errorText: {
    color: Colors.brandRed,
    fontSize: fs(12),
    marginBottom: 8,
  },
});
