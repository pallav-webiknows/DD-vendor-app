import { PrimaryButton } from "@/components/common/primaryButton";
import { Colors, fontStyle, Typography } from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  FlatList,
  Image,
  ImageBackground,
  Modal,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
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
  {
    id: 1,
    title: "Restaurants",
    icon: require("@/assets/png/restaurant.png"),
  },
  {
    id: 2,
    title: "Tiffin Services",
    icon: require("@/assets/png/tiffin.png"),
  },
  {
    id: 3,
    title: "Home Chefs",
    icon: require("@/assets/png/home_chef.png"),
  },
  {
    id: 4,
    title: "Catering Services",
    icon: require("@/assets/png/catering.png"),
  },
];

const VendorCategories: Record<number, string[]> = {
  1: ["Restaurant", "Fine Dining", "Cafe", "Cloud Kitchen"],
  2: ["Home Cooked", "Railway Tiffin", "One Time Order", "Subscription"],
  3: ["Veg Only", "Non-Veg", "Healthy Meals", "Custom Orders"],
  4: ["Wedding Catering", "Corporate Catering", "Party Catering"],
};

/* ---------------- SCREEN ---------------- */

const OnboardStep1 = () => {
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const closeModal = () => {
    setSelectedVendor(null);
    setSelectedCategories([])
  };
  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={Colors.primary} />
      <ImageBackground
        source={require("@/assets/png/landingBG.png")} // 👈 your image
        style={styles.bottomImage}
        resizeMode="cover"
      >


      </ImageBackground>
      <LinearGradient
        colors={[
          "#6edf3dff",
          "#aeff8cff",
          "#ffffffe2",
        ]}
        locations={[0, 0.3, 0.6, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Logo */}
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Image
              source={require("@/assets/png/AppLogo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          {/* Vendor Grid */}
          <FlatList
            data={VendorType}
            numColumns={2}
            keyExtractor={(item) => item.id.toString()}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.grid}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable
                style={styles.card}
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
<Text style={styles.brandText}>www.DearDabba.com</Text>
          {/* Modal */}
          <Modal
            visible={!!selectedVendor}
            animationType="slide"
            transparent
            onRequestClose={closeModal}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalCard}>
                <Text style={styles.modalTitle}>
                  {selectedVendor?.title}
                </Text>

                <Text style={styles.modalText}>
                  Please select your category
                </Text>

                <View style={styles.categoryGrid}>
                  {VendorCategories[selectedVendor?.id || 0]?.map((cat) => {
                    const isActive = selectedCategories.includes(cat);

                    return (
                      <Pressable
                        key={`${selectedVendor?.id}-${cat}`}
                        style={[
                          styles.categoryChip,
                          isActive && styles.categoryChipActive,
                        ]}
                        onPress={() => toggleCategory(cat)}
                      >
                        <Text
                          style={[
                            styles.categoryText,
                            isActive && styles.categoryTextActive,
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
                    console.log({
                      vendor: selectedVendor?.title,
                      category: selectedCategories,
                    });

                    closeModal();
                    // navigate to next step here
                  }}
                />

                <Pressable onPress={closeModal}>
                  <Text style={styles.cancel}>Cancel</Text>
                </Pressable>
              </View>
            </View>
          </Modal>
        </View>
      </SafeAreaView>

    </View>
  );
};

export default OnboardStep1;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginTop: 40,
    marginBottom: 20,
  },
  logo: {
    width: 220,
    height: 220,
  },

  grid: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  card: {
    width: "48%",
    backgroundColor: Colors.textLight,
    borderColor: Colors.gray300,
    borderWidth: 0.6,
    borderRadius: 16,
    padding: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  cardIcon: {
    width: 100,
    height: 100,
    resizeMode: "contain",
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    textAlign: "center",
  },
brandText:{
  textAlign:"center",
  marginVertical:40,
  fontFamily:fontStyle.semiBold,
  fontSize:Typography.h2,
  color:Colors.gray600
},
  /* Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  modalTitle: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.bold,
    color: Colors.textDark,
  },
  modalText: {
    fontSize: Typography.small,
    color: Colors.gray600,
    marginVertical: 12,
  },
  cancel: {
    marginTop: 12,
    textAlign: "center",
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
    fontFamily: fontStyle.regular
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.glassGreen
  },
  categoryText: {
    fontSize: Typography.small,
    color: Colors.textDark,
  },
  categoryTextActive: {
    color: "#fff",
  },
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingTop: 20,
  },

  /* Bottom image */
  bottomImage: {
    position: "absolute",
    bottom: 0,
    objectFit:"cover",
    width: "100%",
    height: 600, 
  },

  imageFade: {
    flex: 1,
  },
});
