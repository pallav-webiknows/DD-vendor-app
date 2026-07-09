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

import { useLocalSearchParams, router } from "expo-router";

import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonDropdown from "@/components/common/TimeDropDown";
import FilterBottomSheet from "@/components/OrdersFlow/FilterBottomSheet";
import type { FilterBottomSheetRef } from "@/components/OrdersFlow/FilterBottomSheet";
import FilterIcon from "@/assets/svg/setting_chart.svg";

import { Colors, fontStyle, Typography } from "@/theme";

import { getBranch } from "@/utils/storage";

/* ================= CARDS ================= */

import RestaurantHistoryCard from "@/components/OrdersFlow/ItemsCardHistory";
import CateringHistoryCard from "@/components/OrdersFlow/CateringOrderFlow/OrderHistoryCard";
import TiffinHistoryCard from "@/components/OrdersFlow/TiffinOrderFlow/TiffinHistoryCard";
import HomeOrderHistoryCard from "@/components/OrdersFlow/HomeChefOrderFlow/HomeOrderHistoryCard";

import { vendorOrderApi } from "@/api/orderFlow";
import { cateringApi } from "@/api/catering.api";
import { tiffinApi } from "@/api/tiffin.api";
import { homeChefApi } from "@/api/homeChef.api";

/* ================= TYPES ================= */

type Option = {
  label: string;
  value: string;
};

const FILTERS = [
  {
    label: "Delivered",
    value: "delivered",
  },
  {
    label: "Rejected",
    value: "rejected",
  },
  {
    label: "Cancelled",
    value: "cancelled",
  },
];

const TIME_RANGES: Option[] = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Fortnight", value: "fortnight" },
  { label: "Monthly", value: "monthly" },
  { label: "Quarterly", value: "quarterly" },
  { label: "6 Months", value: "6months" },
  { label: "Yearly", value: "yearly" },
];

/* ================= CONFIG ================= */

const ORDER_HISTORY_CONFIG: any = {
  1: {
    title: "Restaurant Orders History",
    card: RestaurantHistoryCard,
    api: vendorOrderApi.getVendorOrderHistory,
  },
  2: {
    title: "Tiffin Orders History",
    card: TiffinHistoryCard,
    api: tiffinApi.getTiffinOrderHistory,
  },
  3: {
    title: "Catering Orders History",
    card: CateringHistoryCard,
    api: cateringApi.getCateringOrderHistory,
  },
  4: {
    title: "Home Chef Orders History",
    card: HomeOrderHistoryCard,
    api: homeChefApi.getOrderHistory,
  },
};

const OrdersHistory = () => {
  const { vendorType } = useLocalSearchParams();
  const vendorTypeId = Number(vendorType);

  const config = ORDER_HISTORY_CONFIG[vendorTypeId];
  const HistoryCard = config?.card;

  const [branchId, setBranchId] = useState<number | null>(null);
  const [timeline, setTimeline] = useState<Option | null>(null);
  const [filters, setFilters] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const sheetRef = useRef<FilterBottomSheetRef>(null);

  useEffect(() => {
    initializeScreen();
  }, []);

  const initializeScreen = async () => {
    try {
      setLoading(true);

      const branch = await getBranch();
      const currentBranchId = branch?.branch_id || branch?.id;

      if (!currentBranchId) {
        setOrders([]);
        return;
      }

      setBranchId(currentBranchId);

      await fetchOrderHistory(null, null, false, currentBranchId);
    } catch (error) {
      console.log("Initialization error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderHistory = useCallback(
    async (
      selectedTimeline?: Option | null,
      selectedFilters?: any,
      isRefresh = false,
      customBranchId?: number,
    ) => {
      try {
        const finalBranchId = customBranchId || branchId;

        if (!finalBranchId || !config?.api) {
          return;
        }

        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const params: any = {
          branch_id: finalBranchId,
        };

        if (selectedTimeline?.value) {
          params.timeline = selectedTimeline.value;
        }

        if (vendorTypeId === 4) {
          if (selectedFilters?.delivered) {
            params.status = "delivered";
          } else if (selectedFilters?.rejected) {
            params.status = "rejected";
          } else if (selectedFilters?.cancelled) {
            params.status = "cancelled";
          } else {
            params.status = "delivered";
          }
        } else {
          if (selectedFilters?.rejected) {
            params.filter = "rejected";
          } else if (selectedFilters?.cancelled) {
            params.filter = "cancelled";
          } else if (selectedFilters?.late) {
            params.filter = "delivered_late";
          } else if (selectedFilters?.onTime) {
            params.filter = "delivered_on_time";
          }
        }

        const response = await config.api(params);

        console.log("History API DATA:", response?.data?.data);

        if (response?.data?.success) {
          setOrders(response?.data?.data || []);
        } else {
          setOrders([]);
        }
      } catch (error) {
        console.log("Order history error:", error);
        setOrders([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [branchId, config, vendorTypeId],
  );

  const onRefresh = () => {
    fetchOrderHistory(timeline, filters, true);
  };

  const openFilterSheet = () => {
    sheetRef.current?.open();
  };

  const closeFilterSheet = () => {
    sheetRef.current?.close();
  };

  const isHomeChef = vendorTypeId === 4;

  return (
    <GradientScreen>
      <CommonHeader
        title={config?.title || "Orders History"}
        onBackPress={() => {
          router.replace("/(tabs)/orders");
        }}
      />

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

        <TouchableOpacity
          style={styles.filterButton}
          activeOpacity={0.7}
          onPress={openFilterSheet}
        >
          <FilterIcon width={16} height={16} />
          <Text style={styles.filterText}>Filter</Text>
        </TouchableOpacity>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={Colors.darkGreen} />
        </View>
      ) : isHomeChef ? (
        <HomeOrderHistoryCard orders={orders} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item, index) =>
            String(item?.order_id || item?.orderId || index)
          }
          renderItem={({ item }) =>
            HistoryCard ? <HistoryCard {...item} /> : null
          }
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.darkGreen]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No orders found</Text>
            </View>
          }
          ListFooterComponent={<View style={{ height: 120 }} />}
        />
      )}

      <FilterBottomSheet
        ref={sheetRef}
        title="Order Filters"
        type="multiple"
        options={FILTERS}
        selected={filters}
        onApply={(values) => {
          setFilters(values);
          fetchOrderHistory(timeline, values);
          closeFilterSheet();
        }}
      />
    </GradientScreen>
  );
};

export default OrdersHistory;

const styles = StyleSheet.create({
  topControlsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 14,
    zIndex: 100,
  },

  filterButton: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "rgba(115,210,74,0.12)",
    borderWidth: 1,
    borderColor: Colors.darkGreen,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },

  filterText: {
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },

  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 120,
    flexGrow: 1,
  },

  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
    fontFamily: fontStyle.medium,
  },
});
