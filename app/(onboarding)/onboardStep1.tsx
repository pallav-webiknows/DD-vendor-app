import { PrimaryButton } from "@/components/common/primaryButton";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors, fontStyle, Typography } from "@/theme";

import { router } from "expo-router";
import React, { useState } from "react";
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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/* ---------------- TYPES ---------------- */

type Vendor = {
  id: number;
  title: string;
  icon: any;
};

/* ---------------- DATA ---------------- */

const VendorType: Vendor[] = [
  { id: 1, title: "Restaurants", icon: require("@/assets/png/restaurant.png") },
  { id: 2, title: "Tiffin Services", icon: require("@/assets/png/tiffin.png") },
  {
    id: 3,
    title: "Catering Services",
    icon: require("@/assets/png/catering.png"),
  },
  { id: 4, title: "Home Chefs", icon: require("@/assets/png/home_chef.png") },
];

const VendorCategories: Record<number, string[]> = {
  1: ["Restaurant", "Dining", "Cafe", "Cloud Kitchen"],
  2: ["Home Cooked", "Railway & Bus Stand", "One Time Order"],
  3: ["Wedding & Corporate", "Social Events", "Outdoor & BBQ","Airline & Railway"],
  4: ["Veg", "Non-Veg", "Jain Food", "Baking & Dessert Chef(Home baker)"],
};

const SocialMedia = [
  {
    id: 1,
    icon: require("@/assets/png/facebbok1.png"),
    url: "https://facebook.com",
  },
  {
    id: 2,
    icon: require("@/assets/png/instagram.png"),
    url: "https://instagram.com",
  },
  {
    id: 3,
    icon: require("@/assets/png/inklin.png"),
    url: "https://linkedin.com",
  },
  {
    id: 4,
    icon: require("@/assets/png/snapshot.png"),
    url: "https://snapchat.com",
  },
];


/* ---------------- SCREEN ---------------- */

const OnboardStep1 = () => {
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const { width, height } = useWindowDimensions(); // responsive logo & spacing [web:9]

  const logoSize = Math.min(width * 0.8, 280);

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  return (
    <GradientScreen>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.screen}>
          {/* TOP: LOGO */}
          <View style={styles.header}>
            <Image
              source={require("@/assets/png/AppLogo.png")}
              style={{ width: logoSize, height: logoSize }}
              resizeMode="contain"
            />
          </View>

          {/* CENTER: GRID */}
          <View style={styles.gridWrapper}>
            <FlatList
              data={VendorType}
              numColumns={2}
              scrollEnabled={false} // no scroll bar for cards
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.grid}
              columnWrapperStyle={styles.row}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  style={({ pressed }) => [
                    styles.card,
                    pressed && { opacity: 0.85 },
                  ]}
                  onPress={() => {
                    setSelectedVendor(item);
                    setSelectedCategories([]);
                  }}
                >
                  <Image source={item.icon} style={styles.cardIcon} />
                  <Text style={styles.cardTitle}>{item.title}</Text>
                </Pressable>
              )}
            />
          </View>

          {/* BOTTOM: FOOTER URL */}
          <View style={styles.footer}>
            <Text style={styles.brandText}>www.deardabba.com</Text>

            <Text style={styles.followText}>Follow Us On</Text>

              <View style={styles.socialRow}>
              {SocialMedia.map(({ id, icon, url }) => (
                <Pressable
                  key={id}
                  onPress={() => {
                    // Linking.openURL(url)
                  }}
                  style={({ pressed }) => [
                    styles.socialIconWrapper,
                    pressed && { opacity: 0.7 },
                  ]}
                  accessibilityRole="link"
                >
                  <Image
                    source={icon}
                    style={{ width: 28, height: 28 }}
                    resizeMode="contain"
                  />
                </Pressable>
              ))}

            </View>
          </View>
        </View>

        {/* MODAL */}
        <Modal
          visible={!!selectedVendor}
          animationType="slide"
          transparent
          onRequestClose={() => setSelectedVendor(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>{selectedVendor?.title}</Text>
              <Text style={styles.modalText}>Please select your category</Text>

              <View style={styles.categoryGrid}>
                {VendorCategories[selectedVendor?.id || 0]?.map((cat) => {
                  const active = selectedCategories.includes(cat);
                  return (
                    <Pressable
                      key={cat}
                      style={[
                        styles.categoryChip,
                        active && styles.categoryChipActive,
                      ]}
                      onPress={() => toggleCategory(cat)}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          active && styles.categoryTextActive,
                        ]}
                      >
                        {cat}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <PrimaryButton
                title="Save & Continue"
                fullWidth
                disabled={selectedCategories.length === 0}
                onPress={() => {
                  const vendorId = selectedVendor?.id;
                  setSelectedVendor(null);
                  InteractionManager.runAfterInteractions(() => {
                    router.push({
                      pathname: "/onboardStep2",
                      params: { vendorId },
                    });
                  });
                }}
              />

              <Pressable onPress={() => setSelectedVendor(null)}>
                <Text style={styles.cancel}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </GradientScreen>
  );
};

export default OnboardStep1;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  // Whole screen split into header / grid / footer
  screen: {
    flex: 1,
    paddingHorizontal: 16,
  },

  /* HEADER (Logo fixed at top) */
  header: {
    alignItems: "center",
    justifyContent: "flex-start",
    paddingBottom: 24,
  },

  /* CENTER GRID WRAPPER (cards centered) */
  gridWrapper: {
    flex: 1,
    justifyContent: "center",
  },

  grid: {
    alignItems: "center",
  },

  row: {
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 18,
  },

  // Equal square cards, fully responsive [web:8]
  card: {
    flex: 1,
    aspectRatio: 1,
    marginHorizontal: 6,
    backgroundColor: Colors.textLight,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
    borderWidth: 0.8,
    borderColor: Colors.gray300,
    elevation: 4,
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



  /* MODAL */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },

  modalCard: {
    backgroundColor: Colors.textLight,
    padding: 20,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingBottom: 80,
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
    color: Colors.gray600,
  },
  footer: {
    paddingTop: 8,
    paddingBottom: 14,
    alignItems: "center",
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
    overflow:"hidden",
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.textLight,
    borderWidth: 0.4,
    borderColor: Colors.gray300,
    elevation: 2,
  },

});
