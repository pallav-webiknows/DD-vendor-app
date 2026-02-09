import React, { useRef, useEffect, useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import BottomSheet, { BottomSheetFlatList } from "@gorhom/bottom-sheet";
import { useOrderStore } from "@/store/orderStore";
import OrderItemCard from "./OrderItemCard";

export default function OrdersBottomSheet() {
  const ref = useRef<BottomSheet>(null);

const orders = useOrderStore(s => s.orders);
const sheetOpen = useOrderStore(s => s.sheetOpen);
const closeSheet = useOrderStore(s => s.closeSheet);


  const snapPoints = useMemo(() => ["30%", "85%"], []);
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
       keyExtractor={(i) => i.order_id.toString()}
        contentContainerStyle={{ padding: 16 }}

        renderItem={({ item }) => (
          <OrderItemCard
            status={item.status}
            time={item.time}
            date={item.date}
            orderId={item.orderId}
            customer={item.customer}
            items={item.items}
            instructions={item.instructions}
            paid={item.paid}
            stage={item.stage || "PREPARING"}
          />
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
