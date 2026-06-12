import React, { useRef, useEffect, useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import BottomSheet, { BottomSheetFlatList } from "@gorhom/bottom-sheet";
import { useOrderStore } from "@/store/orderStore";
import OrderItemCard from "./OrderItemCard";

export default function OrdersBottomSheet() {
  const ref = useRef<BottomSheet>(null);

  const orders = useOrderStore((s) => s.orders);
  const sheetOpen = useOrderStore((s) => s.sheetOpen);
  const closeSheet = useOrderStore((s) => s.closeSheet);
  const pendingOrders = React.useMemo(
    () => orders.filter((o) => o.status === "pending"),
    [orders],
  );
  const snapPoints = useMemo(() => ["30%", "85%"], []);

  useEffect(() => {
    if (sheetOpen) {
      ref.current?.expand();
    } else {
      ref.current?.close();
    }
  }, [sheetOpen]);
  useEffect(() => {
    if (pendingOrders.length === 0) {
      closeSheet();
    }
  }, [pendingOrders.length, closeSheet]);

  if (pendingOrders.length === 0) {
    return null;
  }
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
        data={pendingOrders}
        keyExtractor={(item) => item.orderId}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <OrderItemCard
            orderId={item.orderId}
            branchId={item.branchId} // 🔥 add
            status={item.status}
            time={item.formattedTime}
            customer={item.customerName}
            items={item.items}
            instructions={item.instructions}
            paid={item.payment?.paid}
            total={item.payment?.total}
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
