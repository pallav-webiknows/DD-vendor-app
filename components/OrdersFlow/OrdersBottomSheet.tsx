import React, { useRef, useEffect, useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import BottomSheet, { BottomSheetFlatList } from "@gorhom/bottom-sheet";
import { useOrderStore } from "@/store/orderStore";

export default function OrdersBottomSheet() {
  const ref = useRef<BottomSheet>(null);

  const { orders, sheetOpen, closeSheet } = useOrderStore();

  const snapPoints = useMemo(() => ["30%", "85%"], []);

  // ⭐⭐ THIS IS THE IMPORTANT PART ⭐⭐
  useEffect(() => {
    if (sheetOpen) {
      ref.current?.expand();
    } else {
      ref.current?.close();
    }
  }, [sheetOpen]);

  return (
    <BottomSheet
      ref={ref}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose
      onClose={closeSheet}
      backgroundStyle={styles.bg}
    >
      <BottomSheetFlatList
        data={orders}
        keyExtractor={(i) => i.id.toString()}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>Order #{item.id}</Text>
            <Text>₹ {item.total}</Text>
          </View>
        )}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  bg: { borderRadius: 24 },

  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },

  title: {
    fontWeight: "600",
  },
});
