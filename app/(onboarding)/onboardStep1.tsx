import AppLoader from "@/components/common/AppLoader";
import { PrimaryButton } from "@/components/common/primaryButton";
import GradientScreen from "@/components/layout/ScreenLayout";
import { useOnboardingStore } from "@/store/onboarding.store";
import { Colors, fontStyle, Typography } from "@/theme";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import RestaurantsImg from "@/assets/png/restaurant.png";
import TiffinImg from "@/assets/png/tiffin.png";
import CateringImg from "@/assets/png/catering.png";
import HomeChefImg from "@/assets/png/home_chef.png";
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
const WORKING_MODE_IMAGES: Record<number, any> = {
  1: RestaurantsImg,
  2: TiffinImg,
  3: CateringImg,
  4: HomeChefImg,
};
/* ---------------- CONSTANTS ---------------- */

const IMAGE_BASE_URL = "https://deardabba.webiknows.cloud/";

type WorkingMode = {
  id: number;
  name: string;
  image: string;
  options: { id: number; option: string }[];
};

/* ---------------- SCREEN ---------------- */

export default function OnboardStep1() {
  const [selectedVendor, setSelectedVendor] = useState<WorkingMode | null>(
    null,
  );
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null); // ✅ Single selection only

  const { width, height } = useWindowDimensions();
  const isSmallScreen = height < 700;

  const {
    fetchAllWorkingModes,
    workingModes,
    addVendorWorking,
    workingModeLoading,
    getSelectedWorkingMode,
    selectedWorkingModeLoading,
    selectedWorkingMode,
  } = useOnboardingStore();

  /* ---------------- FETCH MODES ---------------- */

  useEffect(() => {
    fetchAllWorkingModes();
    getSelectedWorkingMode();
  }, []);
  useEffect(() => {
    if (selectedWorkingModeLoading) return;

    // ✅ If working mode already selected → go Step-2
    if (selectedWorkingMode?.length > 0) {
      router.replace("/(onboarding)/onboardStep2");
    }
  }, [selectedWorkingModeLoading, selectedWorkingMode]);

  /* ---------------- HANDLERS ---------------- */

  const selectCategory = (optionId: number) => {
    setSelectedOptionId(optionId); // ✅ Single selection
  };

  const handleSave = async () => {
    if (!selectedVendor || !selectedOptionId) return; // ✅ Single option check

    try {
      await addVendorWorking({
        mode_id: selectedVendor.id,
        option_id: selectedOptionId, // ✅ Single option
      });
      await getSelectedWorkingMode();
      // ✅ Go DIRECTLY to Step-2
      router.replace("/(onboarding)/onboardStep2");
    } catch (e) {
      console.error("Failed to save working mode", e);
    }
  };

  const getImageUrl = (path: string) =>
    path.startsWith("http") ? path : IMAGE_BASE_URL + path;

  /* ---------------- LOADING ---------------- */

  if (workingModeLoading && !workingModes?.data?.length) {
    return <AppLoader label="Loading working modes..." />;
  }

  /* ---------------- UI ---------------- */

  return (
    <GradientScreen>
      {/* HEADER */}
      <View style={styles.header}>
        <Image
          source={require("@/assets/png/AppLogo.png")}
          style={{ width: Math.min(width * 0.8, 260), height: 260 }}
          resizeMode="contain"
        />
      </View>

      {/* GRID */}
      <FlatList
        data={workingModes?.data ?? []}
        numColumns={2}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.gridContainer}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.card, isSmallScreen && styles.cardSmall]}
            onPress={() => {
              setSelectedVendor(item);
              setSelectedOptionId(null); // ✅ Reset selection
            }}
          >
            <Image
              source={WORKING_MODE_IMAGES[item.id]}
              style={styles.cardIcon}
            />
            <Text style={styles.cardTitle}>{item.name}</Text>
          </Pressable>
        )}
      />

      {/* CATEGORY MODAL */}
      <Modal visible={!!selectedVendor} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{selectedVendor?.name}</Text>
            <Text style={styles.modalText}>Select your category</Text>

            <View style={styles.categoryGrid}>
              {selectedVendor?.options.map((opt) => {
                const active = selectedOptionId === opt.id; // ✅ Single selection check
                return (
                  <Pressable
                    key={opt.id}
                    style={[
                      styles.categoryChip,
                      active && styles.categoryChipActive,
                    ]}
                    onPress={() => selectCategory(opt.id)} // ✅ Single select handler
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        active && styles.categoryTextActive,
                      ]}
                    >
                      {opt.option}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <PrimaryButton
              title="Save & Continue"
              fullWidth
              loading={workingModeLoading}
              disabled={!selectedOptionId} // ✅ Single option check
              onPress={handleSave}
            />

            <Pressable
              onPress={() => {
                setSelectedVendor(null);
                setSelectedOptionId(null);
              }}
            >
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </GradientScreen>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  header: { alignItems: "center", paddingVertical: 20 },
  gridContainer: { paddingHorizontal: 16, paddingBottom: 24 },
  row: { justifyContent: "space-between", marginBottom: 18 },

  card: {
    flex: 1,
    aspectRatio: 1,
    marginHorizontal: 8,
    padding: 8,
    backgroundColor: Colors.textLight,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.8,
    borderColor: Colors.gray300,
  },
  cardSmall: { aspectRatio: 1.1 },

  cardIcon: { width: "60%", height: "60%", resizeMode: "contain" },
  cardTitle: {
    textAlign: "center",
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: Colors.textLight,
    padding: 20,
    paddingBottom: 60,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  modalTitle: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.bold,
  },
  modalText: { marginVertical: 12, color: Colors.gray600 },

  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingVertical: 10,
  },
  categoryChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.gray300,
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryText: { fontSize: Typography.small },
  categoryTextActive: { color: Colors.textLight },

  cancel: { textAlign: "center", marginTop: 16, color: Colors.gray600 },
});
