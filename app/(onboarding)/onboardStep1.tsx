import { PrimaryButton } from "@/components/common/primaryButton";
import GradientScreen from "@/components/layout/ScreenLayout";
import { useOnboardingStore } from "@/store/onboarding.store";
import { Colors, fontStyle, Typography } from "@/theme";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  InteractionManager,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";

/* ---------------- TYPES ---------------- */
const SocialMedia = [
  { id: 1, icon: require("@/assets/png/facebbok1.png") },
  { id: 2, icon: require("@/assets/png/instagram.png") },
  { id: 3, icon: require("@/assets/png/inklin.png") },
  { id: 4, icon: require("@/assets/png/snapshot.png") },
];
type WorkingMode = {
  id: number;
  name: string;
  image: string;
  options: {
    id: number;
    option: string;
  }[];
};

/* ---------------- CONSTANTS ---------------- */

const IMAGE_BASE_URL = "http://192.168.0.123:3001/";

/* ---------------- SCREEN ---------------- */

const OnboardStep1 = () => {
  const [selectedVendor, setSelectedVendor] = useState<WorkingMode | null>(
    null
  );
  const [selectedOptionIds, setSelectedOptionIds] = useState<number[]>([]);
  const { width, height } = useWindowDimensions();

  const {
    fetchAllWorkingModes,
    workingModes,
    loading,
    addVendorWorking,
    getSelectedWorkingMode,
  } = useOnboardingStore();

  const logoSize = Math.min(width * 0.8, 260);
  const isSmallScreen = height < 700;

  /* ---------------- EFFECTS ---------------- */

  useEffect(() => {
    fetchAllWorkingModes();
  }, []);
  const handleSaveWorkingModes = async () => {
    if (!selectedVendor) return;

    try {
      for (const optionId of selectedOptionIds) {
        await addVendorWorking({
          mode_id: selectedVendor.id,
          option_id: optionId,
        });
      }

      setSelectedVendor(null);
      setSelectedOptionIds([]);

      InteractionManager.runAfterInteractions(() => {
        router.replace("/onboardStep2");
      });
    } catch (e) {
      console.log("Failed to save working modes", e);
    }
  };

  const toggleCategory = (optionId: number) => {
    setSelectedOptionIds((prev) =>
      prev.includes(optionId)
        ? prev.filter((id) => id !== optionId)
        : [...prev, optionId]
    );
  };

  const getImageUrl = (path: string) =>
    path.startsWith("http") ? path : IMAGE_BASE_URL + path;

  /* ---------------- LOADING ---------------- */

  if (loading && workingModes.length === 0) {
    return (
      <GradientScreen>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loaderText}>Loading vendors...</Text>
        </View>
      </GradientScreen>
    );
  }

  /* ---------------- RENDER ---------------- */

  return (
    <GradientScreen>
      {/* HEADER */}
      <View style={styles.header}>
        <Image
          source={require("@/assets/png/AppLogo.png")}
          style={{ width: logoSize, height: logoSize }}
          resizeMode="contain"
        />
      </View>

      {/* VENDOR GRID */}
      <FlatList
        data={workingModes?.data}
        numColumns={2}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.gridContainer}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [
              styles.card,
              isSmallScreen && styles.cardSmall,
              pressed && { opacity: 0.85 },
            ]}
            onPress={() => {
              setSelectedVendor(item);
              setSelectedOptionIds([]);
            }}
          >
            <Image
              source={{ uri: getImageUrl(item.image) }}
              style={styles.cardIcon}
            />
            <Text style={styles.cardTitle}>{item.name}</Text>
          </Pressable>
        )}
        ListFooterComponent={
          <View style={styles.footer}>
            <Text style={styles.brandText}>www.deardabba.com</Text>
            <Text style={styles.followText}>Follow Us On</Text>

            <View style={styles.socialRow}>
              {SocialMedia.map(({ id, icon }) => (
                <View key={id} style={styles.socialIconWrapper}>
                  <Image
                    source={icon}
                    style={{ width: 28, height: 28 }}
                    resizeMode="contain"
                  />
                </View>
              ))}
            </View>
            <PrimaryButton
              title="text"
              onPress={() => getSelectedWorkingMode()}
            />
          </View>
        }
      />

      {/* CATEGORY MODAL */}
      <Modal
        visible={!!selectedVendor}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedVendor(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{selectedVendor?.name}</Text>
            <Text style={styles.modalText}>Please select your category</Text>

            <View style={styles.categoryGrid}>
              {selectedVendor?.options.map((opt) => {
                const active = selectedOptionIds.includes(opt.id);

                return (
                  <Pressable
                    key={opt.id}
                    style={[
                      styles.categoryChip,
                      active && styles.categoryChipActive,
                    ]}
                    onPress={() => toggleCategory(opt.id)}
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
              loading={loading}
              disabled={selectedOptionIds.length === 0}
              onPress={handleSaveWorkingModes}
            />

            <Pressable onPress={() => setSelectedVendor(null)}>
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </GradientScreen>
  );
};

export default OnboardStep1;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    paddingVertical: 20,
  },

  gridContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },

  row: {
    justifyContent: "space-between",
    marginBottom: 18,
  },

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
    elevation: 4,
  },

  cardSmall: {
    aspectRatio: 1.1,
  },

  cardIcon: {
    width: "60%",
    height: "60%",
    resizeMode: "contain",
    marginBottom: 8,
  },

  cardTitle: {
    textAlign: "center",
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loaderText: {
    marginTop: 12,
    fontSize: Typography.small,
    color: Colors.gray600,
  },

  /* MODAL */

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },

  modalCard: {
    backgroundColor: Colors.textLight,
    padding: 20,
    paddingBottom: 80,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },

  modalTitle: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.bold,
    color: Colors.textDark,
  },

  modalText: {
    marginVertical: 12,
    color: Colors.gray600,
  },

  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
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

  categoryText: {
    fontSize: Typography.small,
    color: Colors.textDark,
  },

  categoryTextActive: {
    color: Colors.textLight,
  },

  cancel: {
    textAlign: "center",
    marginTop: 16,
    fontSize: Typography.h3,
    color: Colors.gray600,
  },

  footer: {
    alignItems: "center",
    marginBottom: 20,
    marginTop: 10,
  },

  brandText: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
    color: Colors.gray600,
    marginBottom: 6,
  },

  followText: {
    fontSize: Typography.small,
    color: Colors.gray600,
    marginBottom: 10,
  },

  socialRow: {
    flexDirection: "row",
    gap: 14,
  },

  socialIconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.textLight,
    borderWidth: 0.4,
    borderColor: Colors.gray300,
    elevation: 2,
  },
});
