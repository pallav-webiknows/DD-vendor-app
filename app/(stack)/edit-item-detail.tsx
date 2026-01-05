import { View, Text, StyleSheet } from "react-native";
import React from "react";
import { useLocalSearchParams } from "expo-router";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";

const EditItemDetail = () => {
  const { id, title } = useLocalSearchParams();

  return (
    <GradientScreen>
      <CommonHeader title={String(title)} />

      <View style={styles.container}>
        <Text style={styles.label}>Category ID:</Text>
        <Text style={styles.value}>{id}</Text>

        {/* You can load form / dropdown / API-based data here */}
      </View>
    </GradientScreen>
  );
};

export default EditItemDetail;

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  label: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 6,
  },
  value: {
    fontSize: 16,
    fontWeight: "600",
  },
});
