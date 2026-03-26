import { View, Text, StyleSheet } from "react-native";
import React from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const CateringOrderScreen = () => {
  return (
    <GradientScreen>
      <CommonHeader
        onBackPress={() => {
          router.replace("/(tabs)/orders");
        }}
        title="Catering Orders"
      />

      <View style={styles.container}>
        <Ionicons name="construct-outline" size={80} color="#ff8c00" />

        <Text style={styles.title}>Under Development 🚧</Text>

        <Text style={styles.subtitle}>
          We’re working hard to bring Tiffin Orders to you.
        </Text>

        <Text style={styles.desc}>
          This feature will be available soon. Stay tuned!
        </Text>
      </View>
    </GradientScreen>
  );
};

export default CateringOrderScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 16,
    color: "#333",
  },

  subtitle: {
    fontSize: 15,
    marginTop: 10,
    color: "#666",
    textAlign: "center",
  },

  desc: {
    fontSize: 13,
    marginTop: 6,
    color: "#999",
    textAlign: "center",
  },
});
