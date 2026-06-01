import AppLoader from "@/components/common/AppLoader";
import { PrimaryButton } from "@/components/common/primaryButton";
import GradientScreen from "@/components/layout/ScreenLayout";
import { useOnboardingStore } from "@/store/onboarding.store";
import { Colors, fontStyle, Typography, Spacing, Radius } from "@/theme";
import * as Clipboard from "expo-clipboard";
import Toast from "react-native-toast-message";
import { MaterialIcons } from "@expo/vector-icons";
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
  ScrollView,
  useWindowDimensions,
} from "react-native";

import { useAuthStore } from "@/store/auth.store";

const WORKING_MODE_IMAGES: Record<number, any> = {
  1: RestaurantsImg,
  2: TiffinImg,
  3: CateringImg,
  4: HomeChefImg,
};

export default function OnboardStep1() {
  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null);

  const { width, height } = useWindowDimensions();

  /* ---------------- responsive logic ---------------- */

  const isTablet = width >= 768;

  // dynamic grid columns
  const columns = isTablet ? 3 : 2;

  // logo responsive
  const logoSize = Math.min(width * (isTablet ? 0.4 : 0.65), 300);

  const {
    fetchAllWorkingModes,
    workingModes,
    addVendorWorking,
    workingModeLoading,
    getSelectedWorkingMode,
    selectedWorkingModeLoading,
    selectedWorkingMode,
  } = useOnboardingStore();
  const { user } = useAuthStore();
  /* ---------------- fetch ---------------- */

  useEffect(() => {
    fetchAllWorkingModes();
    getSelectedWorkingMode();
  }, []);

  const vendorId = user?.id;
  useEffect(() => {
    if (!selectedWorkingModeLoading && selectedWorkingMode?.length > 0) {
      router.replace("/(onboarding)/onboardStep2");
    }
  }, [selectedWorkingModeLoading, selectedWorkingMode]);

  /* ---------------- save ---------------- */

  const handleSave = async () => {
    if (!selectedVendor || !selectedOptionId) return;

    await addVendorWorking({
      mode_id: selectedVendor.id,
      option_id: selectedOptionId,
    });

    router.replace("/(onboarding)/onboardStep2");
  };

  /* ---------------- loading ---------------- */

  if (workingModeLoading && !workingModes?.data?.length) {
    return <AppLoader label="Loading working modes..." />;
  }

  /* ---------------- UI ---------------- */
  const handleCopy = async () => {
    await Clipboard.setStringAsync(`Vendor ID: ${vendorId}`);

    Toast.show({
      type: "success",
      text1: "Copied",
      text2: "Vendor ID copied to clipboard",
      // position: "bottom",
      // visibilityTime: 1200,
    });
  };
  return (
    <GradientScreen>
      <View style={{ flex: 1, justifyContent: "center" }}>
        <View style={styles.header}>
          <Image
            source={require("@/assets/png/AppLogo.png")}
            style={{
              width: logoSize,
              height: logoSize,
            }}
            resizeMode="contain"
          />
        </View>
        <View>
          <FlatList
            data={workingModes?.data ?? []}
            numColumns={columns}
            key={columns}
            initialNumToRender={6}
            maxToRenderPerBatch={6}
            windowSize={5}
            removeClippedSubviews
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.gridContainer}
            columnWrapperStyle={styles.row}
            renderItem={({ item }) => (
              <Pressable
                style={({ pressed }) => [
                  styles.card,
                  pressed && { transform: [{ scale: 0.98 }] },
                ]}
                onPress={() => {
                  setSelectedVendor(item);
                  setSelectedOptionId(null);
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
          {vendorId && (
            <View style={styles.vendorIdContainer}>
              <Text style={styles.vendorIdText}>Vendor ID: {vendorId}</Text>

              <Pressable onPress={handleCopy} style={styles.copyButton}>
                <MaterialIcons
                  name="content-copy"
                  size={16}
                  color={Colors.darkGreen}
                />
              </Pressable>
            </View>
          )}
        </View>
      </View>

      {/* ---------- MODAL ---------- */}
      <Modal visible={!!selectedVendor} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>{selectedVendor?.name}</Text>
              <Text style={styles.modalText}>Select your category</Text>

              <View style={styles.categoryGrid}>
                {selectedVendor?.options
                  ?.slice()
                  .sort((a: any, b: any) => a.id - b.id)
                  .map((opt: any) => {
                    const active = selectedOptionId === opt.id;

                    return (
                      <Pressable
                        key={opt.id}
                        style={[
                          styles.categoryChip,
                          active && styles.categoryChipActive,
                        ]}
                        onPress={() => setSelectedOptionId(opt.id)}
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
                disabled={!selectedOptionId}
                loading={workingModeLoading}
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
            </ScrollView>
          </View>
        </View>
      </Modal>
    </GradientScreen>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    paddingVertical: Spacing.lg,
  },

  gridContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },

  row: {
    justifyContent: "space-between",
  },

  card: {
    flex: 1,
    aspectRatio: 1,
    padding: Spacing.xs,
    margin: Spacing.sm,
    backgroundColor: Colors.textLight,
    borderRadius: Radius.lg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.gray200,
    shadowColor: "#0101019b",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 4
  },

  cardIcon: {
    width: "60%",
    height: "60%",
    resizeMode: "contain",
  },
  cardTitle: {
    textAlign: "center",
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginTop: Spacing.sm,
  },

  /* ---------- modal ---------- */

  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: "flex-end",
  },

  modalCard: {
    backgroundColor: Colors.textLight,
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    maxHeight: "80%",
  },

  modalTitle: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.bold,
    marginBottom: 6
  },

  modalText: {
    color: Colors.gray600,
    marginBottom: Spacing.lg
  },

  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.lg
  },

  categoryChip: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.round,
    borderWidth: 1,
    borderColor: Colors.gray200,
    minWidth: 110,
    alignItems: "center"
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  categoryText: {
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
    color: Colors.darkGreen,
  },

  categoryTextActive: {
    color: Colors.textLight,
  },

  cancel: {
    textAlign: "center",
    marginTop: Spacing.lg,
    color: Colors.gray600,
    marginBottom: Spacing.xxl,
  },
  vendorIdContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
    gap: 10,
    backgroundColor: Colors.textLight,
    alignSelf: "center",
    borderColor: Colors.green100,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.round
  },

  vendorIdText: {
    fontSize: Typography.tiny,
    color: Colors.gray600,
    fontFamily: fontStyle.semiBold,
  },

  copyButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: Colors.gray100
  }
});
