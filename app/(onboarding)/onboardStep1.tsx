import AppLoader from "@/components/common/AppLoader";
import { PrimaryButton } from "@/components/common/primaryButton";
import GradientScreen from "@/components/layout/ScreenLayout";
import { useOnboardingStore } from "@/store/onboarding.store";
import { Colors, fontStyle, Typography, Spacing, Radius } from "@/theme";
import * as Clipboard from "expo-clipboard";
import Toast from "react-native-toast-message";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState, useMemo, useRef } from "react";
import RestaurantsImg from "@/assets/png/restaurant.png";
import TiffinImg from "@/assets/png/tiffin.png";
import CateringImg from "@/assets/png/catering.png";
import HomeChefImg from "@/assets/png/home_chef.png";
import Animated, {
  FadeInDown,
  FadeOutUp,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useAuthStore } from "@/store/auth.store";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { fs } from "@/utils/scale";
const WORKING_MODE_IMAGES: Record<number, any> = {
  1: RestaurantsImg,
  2: TiffinImg,
  3: CateringImg,
  4: HomeChefImg,
};
export default function OnboardStep1() {
  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null);
  const [showVendorChip, setShowVendorChip] = useState(true);
  const [copied, setCopied] = useState(false);

  const scale = useSharedValue(1);
  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["40%", "50%"], []);
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const columns = isTablet ? 3 : 2;
  const logoSize = Math.min(width * (isTablet ? 0.4 : 0.6), 300);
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

  useEffect(() => {
    fetchAllWorkingModes();
    getSelectedWorkingMode();
  }, [fetchAllWorkingModes, getSelectedWorkingMode]);

  const vendorId = user?.id;
  useEffect(() => {
    if (!selectedWorkingModeLoading && selectedWorkingMode?.length > 0) {
      router.replace("/(onboarding)/onboardStep2");
    }
  }, [selectedWorkingModeLoading, selectedWorkingMode]);

  /* ---------------- save ---------------- */

  useEffect(() => {
    if (selectedVendor) {
      const timer = setTimeout(() => {
        bottomSheetRef.current?.snapToIndex(0);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [selectedVendor]);

  const handleSave = async () => {
    if (!selectedVendor || !selectedOptionId) return;

    try {
      await addVendorWorking({
        mode_id: selectedVendor.id,
        option_id: selectedOptionId,
      });

      await getSelectedWorkingMode();
      closeBottomSheet();
      router.replace("/(onboarding)/onboardStep2");
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Unable to save working mode",
        text2: error?.response?.data?.message ?? "Please try again.",
      });
    }
  };

  /* ---------------- loading ---------------- */

  const closeBottomSheet = () => {
    bottomSheetRef.current?.close();
    setTimeout(() => {
      setSelectedVendor(null);
      setSelectedOptionId(null);
    }, 200);
  };
  const handleCopy = async () => {
    await Clipboard.setStringAsync(String(vendorId));

    setCopied(true);

    scale.value = withSequence(withSpring(1.15), withSpring(1));

    Toast.show({
      type: "success",
      text1: "Copied",
      text2: "Vendor ID copied successfully",
    });

    setTimeout(() => {
      setCopied(false);
    }, 1200);
  };
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (workingModeLoading || selectedWorkingModeLoading) {
    return <AppLoader label="Loading..." />;
  }
  return (
    <GradientScreen>
      <View
        style={{ flex: 1, justifyContent: "flex-start", paddingVertical: 20 }}
      >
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

        {vendorId && showVendorChip && (
          <View style={styles.vendorChipContainer}>
            <Pressable style={styles.vendorChip} onPress={handleCopy}>
              <View
                style={{
                  justifyContent: "space-between",
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Text style={styles.vendorLabel}>Vendor ID : </Text>
                <Text style={styles.vendorValue}>{vendorId}</Text>
              </View>
              <Ionicons
                name={copied ? "checkmark-circle" : "copy-outline"}
                size={18}
                color={copied ? Colors.primary : Colors.gray700}
              />
            </Pressable>
          </View>
        )}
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
        </View>
      </View>

      {/* ---------- MODAL ---------- */}

      {selectedVendor && (
        <BottomSheet
          ref={bottomSheetRef}
          index={0}
          snapPoints={snapPoints}
          enableDynamicSizing
          animateOnMount={false}
          enablePanDownToClose
          keyboardBehavior="interactive"
          keyboardBlurBehavior="restore"
          onClose={() => {
            setSelectedVendor(null);
            setSelectedOptionId(null);
          }}
          handleIndicatorStyle={{
            backgroundColor: Colors.primary,
            width: 40,
            height: 5,
          }}
          backdropComponent={(props) => (
            <BottomSheetBackdrop
              {...props}
              appearsOnIndex={0}
              disappearsOnIndex={-1}
              pressBehavior="close"
            />
          )}
        >
          <BottomSheetView style={styles.sheetContainer}>
            <Text style={styles.modalTitle}>{selectedVendor?.name}</Text>
            <Text style={styles.modalText}>Select your category</Text>
            <View style={styles.categoryGrid}>
              {selectedVendor?.options
                ?.slice()
                .sort((a, b) => a.id - b.id)
                .map((opt) => {
                  const active = selectedOptionId === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() => setSelectedOptionId(opt.id)}
                      style={[
                        styles.categoryChip,
                        active && styles.categoryChipActive,
                      ]}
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

            <Pressable onPress={closeBottomSheet}>
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
          </BottomSheetView>
        </BottomSheet>
      )}
    </GradientScreen>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginBottom: 4,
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
    elevation: 4,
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
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    maxHeight: "80%",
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
    borderRadius: Radius.round,
  },

  vendorIdText: {
    fontSize: Typography.tiny,
    color: Colors.gray600,
    fontFamily: fontStyle.semiBold,
  },

  copyButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: Colors.gray100,
  },
  sheetContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 30,
  },

  modalTitle: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
  },

  modalText: {
    color: Colors.gray500,
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
  },

  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 14,
    marginBottom: 20,
  },

  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 2,
    borderRadius: 40,
    borderWidth: 1.3,
    borderColor: Colors.gray200,
    backgroundColor: Colors.textLight,
    minHeight: 34,
    justifyContent: "center",
    alignItems: "center",
  },

  categoryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  categoryText: {
    fontSize: Typography.small,
    color: Colors.gray800,
    fontFamily: fontStyle.regular,
  },

  categoryTextActive: {
    color: Colors.textLight,
  },
  cancel: {
    textAlign: "center",
    marginTop: 16,
    color: Colors.gray500,
    fontSize: fs(16),
    marginBottom: 20,
  },

  vendorChipContainer: {
    justifyContent: "center",
    alignItems: "center",
  },

  vendorChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
    justifyContent: "space-between",
    backgroundColor: "#FFFFFFEE",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,

    borderWidth: 1,
    borderColor: Colors.gray200,
    shadowColor: "#000",
    shadowOpacity: 0.8,
    shadowRadius: 2,
    shadowOffset: {
      width: 0,
      height: 2,
    },

    elevation: 4,
  },

  vendorLabel: {
    fontSize: Typography.body,
    color: Colors.gray500,
    fontFamily: fontStyle.medium,
    textTransform: "uppercase",
  },

  vendorValue: {
    fontSize: Typography.body,
    color: Colors.darkGreen,
    fontFamily: fontStyle.bold,
  },
});
