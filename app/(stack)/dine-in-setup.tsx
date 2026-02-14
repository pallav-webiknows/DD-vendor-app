import React, { useState, useCallback } from "react";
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
import ImageUploadButton from "@/components/common/ImageUploadButton";
import UploadButton from "@/components/common/UploadFile";
import { PrimaryButton } from "@/components/common/primaryButton";

import Toast from "react-native-toast-message";
import { Colors, Spacing, Typography, fontStyle } from "@/theme";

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
  const [mode, setMode] = useState<"weekday" | "weekend">("weekday");

  const [openingTime, setOpeningTime] = useState(new Date());
  const [closingTime, setClosingTime] = useState(new Date());

  const [discount, setDiscount] = useState(10);
  const [discountFor, setDiscountFor] = useState<string[]>([]);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [about, setAbout] = useState("");
  const [facilities, setFacilities] = useState("");
  const [images, setImages] = useState<any[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const current = CONFIG[mode];
  const { width } = useWindowDimensions();

  const CONTAINER_PADDING = 16 * 2; // same as content padding
  const GAP = 12; // space between items
  const NUM_COLUMNS = 3;

  const itemSize =
    (width - CONTAINER_PADDING - GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS;
  /* ------------------------------------------------ */
  /* HELPERS */
  /* ------------------------------------------------ */

  const toggleDay = useCallback((day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  }, []);

  const toggleDiscount = (value: string) => {
    setDiscountFor((prev) =>
      prev.includes(value) ? prev.filter((d) => d !== value) : [...prev, value],
    );
  };

  const addImage = (file: any) => {
    setImages((prev) => [...prev, file]);
    if (errors.images) {
      setErrors((prev) => ({ ...prev, images: "" }));
    }
  };

  const formatTime = (d: Date) => d.toTimeString().slice(0, 8);

  /* ------------------------------------------------ */
  /* SELECT ALL */
  /* ------------------------------------------------ */

  const allDaysSelected = selectedDays.length === current.days.length;
  const allDiscountSelected = discountFor.length === DISCOUNT_OPTIONS.length;

  /* ------------------------------------------------ */
  /* VALIDATION */
  /* ------------------------------------------------ */

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (closingTime <= openingTime) {
      newErrors.time = "Closing time must be after opening time";
    }

    if (!selectedDays.length) {
      newErrors.days = "Select at least one day";
    }

    if (!discountFor.length) {
      newErrors.discountFor = "Select discount type";
    }

    if (!discount || discount <= 0) {
      newErrors.discount = "Enter valid discount";
    }

    if (!about.trim()) {
      newErrors.about = "About section is required";
    }

    if (!images.length) {
      newErrors.images = "Upload at least one image";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  /* ------------------------------------------------ */
  /* SUBMIT */
  /* ------------------------------------------------ */

  const handleSave = () => {
    if (!validate()) {
      Toast.show({
        type: "error",
        text1: "Please fix highlighted fields",
      });
      return;
    }

    const payload = {
      type: mode,
      opening_time: formatTime(openingTime),
      closing_time: formatTime(closingTime),
      discount_percentage: discount,
      discount_for: discountFor,
      days: selectedDays.map((d) => d.toLowerCase()),
      about: about.trim(),
      facilities: facilities.trim(),
      images,
    };

    console.log("FINAL PAYLOAD =>", payload);

    Toast.show({
      type: "success",
      text1: "Dining setup saved 🎉",
    });
  };

  /* ------------------------------------------------ */
  /* UI */
  /* ------------------------------------------------ */

  return (
    <GradientScreen>
      <CommonHeader title="Dining Setup" />

      <BottomDrawer heightPercent={0.9}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Mode Toggle */}
          <View style={styles.toggleRow}>
            <Text style={styles.sectionTitle}>{current.title}</Text>

            <Switch
              value={mode === "weekend"}
              onValueChange={(v) => {
                setMode(v ? "weekend" : "weekday");
                setSelectedDays([]);
                setErrors({});
              }}
            />
          </View>

          {/* Time */}
          <Text style={styles.sectionTitle}>Add your working Time</Text>
          <Text style={styles.subText}>{current.subtitle}</Text>

          <View style={styles.timeRow}>
            <TimeInput
              label="Start"
              value={openingTime}
              onChange={setOpeningTime}
            />
            <TimeInput
              label="End"
              value={closingTime}
              onChange={setClosingTime}
            />
          </View>

          {errors.time && <Text style={styles.errorText}>{errors.time}</Text>}

          {/* Discount */}
          <Text style={styles.sectionTitle}>Add Discount</Text>
          <SliderInput
            value={discount}
            min={1}
            max={100}
            onChange={setDiscount}
          />

          {/* Discount For */}
          <View style={styles.headerRow}>
            <Text style={styles.sectionTitle}>Add discount for</Text>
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

          {/* About */}
          <Text style={styles.sectionTitle}>Add about Us</Text>
          <FloatingInput
            label="Add max Guest Capacity"
            value={about}
            error={errors.about}
            required
            onChange={(text) => {
              setAbout(text);
              if (errors.about) {
                setErrors((prev) => ({ ...prev, about: "" }));
              }
            }}
          />
          <FloatingInput
            label="eg. 1600 for two"
            value={about}
            error={errors.about}
            required
            onChange={(text) => {
              setAbout(text);
              if (errors.about) {
                setErrors((prev) => ({ ...prev, about: "" }));
              }
            }}
          />

          {/* Facilities */}
          <Text style={styles.sectionTitle}>Facilities</Text>
          <FloatingInput
            label="eg. Takeaway available"
            value={facilities}
            onChange={setFacilities}
          />

          {/* Upload Button */}
          <UploadButton
            bgColor={Colors.lightBackground}
            iconColor={Colors.darkGreen}
            textColor={Colors.darkGreen}
            iconName="camera-outline"
            fileType="image"
            onPick={addImage}
          />

          {errors.images && (
            <Text style={styles.errorText}>{errors.images}</Text>
          )}

          {/* Image Grid */}
          <View style={styles.imageGrid}>
            {[...Array(6)].map((_, i) => (
              <View key={i} style={styles.imageItem}>
                <ImageUploadButton onChange={addImage} />
              </View>
            ))}
          </View>

          <PrimaryButton title="Proceed" fullWidth onPress={handleSave} />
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
    paddingBottom: 80,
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
    marginBottom: Spacing.md,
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
    fontSize: 12,
    marginBottom: 8,
  },
});
