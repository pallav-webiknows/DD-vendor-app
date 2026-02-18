import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors, fontStyle, Radius, Spacing, Typography } from "@/theme";
import CommonDropdown from "@/components/common/TimeDropDown";
import ItemsHistoryCard from "@/components/OrdersFlow/ItemsCardHistory";
import FilterIcon from "@/assets/svg/setting_chart.svg";
import BottomSheet from "@gorhom/bottom-sheet";
import FilterBottomSheet from "@/components/OrdersFlow/FilterBottomSheet";
import { vendorOrderApi } from "@/api/orderFlow";
import { router } from "expo-router";

type Option = {
  label: string;
  value: string;
};

export const TIME_RANGES: Option[] = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Fortnight", value: "fortnight" },
  { label: "Monthly", value: "monthly" },
  { label: "Quarterly", value: "quarterly" },
  { label: "6 Months", value: "6months" },
  { label: "Yearly", value: "yearly" },
];

const Orders = () => {
  const [timeline, setTimeline] = useState<Option | null>(null);
  const [filters, setFilters] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const sheetRef = useRef<BottomSheet>(null);

  const BRANCH_ID = 4;

  /* ================= API CALL ================= */

  const fetchOrderHistory = useCallback(
    async (
      selectedTimeline?: Option | null,
      selectedFilters?: any,
      isRefresh = false
    ) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const params: any = {
          branch_id: BRANCH_ID,
        };

        if (selectedTimeline?.value) {
          params.timeline = selectedTimeline.value;
        }

        if (selectedFilters) {
          if (selectedFilters.rejected) {
            params.filter = "rejected";
          } else if (selectedFilters.canceled) {
            params.filter = "canceled";
          } else if (selectedFilters.late) {
            params.filter = "delivered_late";
          } else if (selectedFilters.onTime) {
            params.filter = "delivered_on_time";
          }
        }

        const response =
          await vendorOrderApi.getVendorOrderHistory(params);

        if (response?.data?.success) {
          setOrders(response.data.data || []);
        } else {
          setOrders([]);
        }
      } catch (error) {
        console.log("History fetch error:", error);
        setOrders([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  /* ================= INITIAL LOAD ================= */

  useEffect(() => {
    fetchOrderHistory();
  }, []);

  /* ================= REFRESH ================= */

  const onRefresh = () => {
    fetchOrderHistory(timeline, filters, true);
  };

  /* ================= SHEET ================= */

  const toggleSheet = () => {
    if (!sheetRef.current) return;

    if (isSheetOpen) {
      sheetRef.current.close();
    } else {
      sheetRef.current.expand();
    }

    setIsSheetOpen(!isSheetOpen);
  };


  return (
    <GradientScreen>
      <CommonHeader onBackPress={()=>{
        router.replace("/(tabs)/orders")
      }} title="Orders History" />

      {/* Top Controls */}
      <View style={styles.topControlsRow}>
        <View style={{ flex: 1 }}>
          <CommonDropdown
            label="Timeline"
            value={timeline}
            options={TIME_RANGES}
            onSelect={(item) => {
              setTimeline(item);
              fetchOrderHistory(item, filters);
            }}
          />
        </View>

        <TouchableOpacity style={styles.filterUI} onPress={toggleSheet}>
          <FilterIcon width={16} height={16} />
          <Text style={styles.filterText}>Filter</Text>
        </TouchableOpacity>
      </View>

      {/* Loading Spinner */}
      {loading && !refreshing && (
        <ActivityIndicator
          size="large"
          color={Colors.darkGreen}
          style={{ marginTop: 20 }}
        />
      )}

      {/* Orders List */}
      <FlatList
        data={orders}
        keyExtractor={(item) => item.orderId}
        renderItem={({ item }) => <ItemsHistoryCard {...item} />}
        contentContainerStyle={{
          padding: 16,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.darkGreen]}
          />
        }
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                No orders found for selected filters
              </Text>
            </View>
          )
        }
        ListFooterComponent={<View style={{ height: 120 }} />}
      />

      {/* Filter Sheet */}
      <FilterBottomSheet
        ref={sheetRef}
        onApply={(values) => {
          setFilters(values);
          fetchOrderHistory(timeline, values);
        }}
        onChange={(index) => setIsSheetOpen(index >= 0)}
      />
    </GradientScreen>
  );
};

export default Orders;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  topControlsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: Spacing.md,
  },

  filterUI: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: Radius.sm,
    backgroundColor: Colors.green100 + 40,
    borderWidth: 1,
    borderColor: Colors.darkGreen,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },

  filterText: {
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
    color: Colors.textDark,
  },

  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 80,
  },

  emptyText: {
    fontSize: 15,
    color: "#777",
  },
});
