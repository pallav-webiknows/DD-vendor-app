import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import BottomSheet from "@gorhom/bottom-sheet";

import {
  useLocalSearchParams,
  router,
} from "expo-router";

import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonDropdown from "@/components/common/TimeDropDown";
import FilterBottomSheet from "@/components/OrdersFlow/FilterBottomSheet";

import FilterIcon from "@/assets/svg/setting_chart.svg";

import {
  Colors,
  fontStyle,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

import { getBranch } from "@/utils/storage";

/* ================= CARDS ================= */

import RestaurantHistoryCard from "@/components/OrdersFlow/ItemsCardHistory";
import CateringHistoryCard from "@/components/OrdersFlow/CateringOrderFlow/OrderHistoryCard";
import { vendorOrderApi } from "@/api/orderFlow";
import { cateringApi } from "@/api/catering.api";

/* ================= API ================= */



/* ================= TYPES ================= */

type Option = {
  label: string;
  value: string;
};

/* ================= TIMELINES ================= */

const TIME_RANGES: Option[] = [
  { label: "Daily", value: "daily" },

  { label: "Weekly", value: "weekly" },

  {
    label: "Fortnight",
    value: "fortnight",
  },

  { label: "Monthly", value: "monthly" },

  {
    label: "Quarterly",
    value: "quarterly",
  },

  {
    label: "6 Months",
    value: "6months",
  },

  { label: "Yearly", value: "yearly" },
];

/* ================= CONFIG ================= */

const ORDER_HISTORY_CONFIG = {
  1: {
    title: "Restaurant Orders History",

    card: RestaurantHistoryCard,

    api:
      vendorOrderApi.getVendorOrderHistory,
  },

  3: {
    title: "Catering Orders History",

    card: CateringHistoryCard,

    api:
      cateringApi.getCateringOrderHistory,
  },
};

const OrdersHistory = () => {
  /* ================= ROUTE ================= */

  const { vendorType } =
    useLocalSearchParams();

  const vendorTypeId = Number(vendorType);

  /* ================= CONFIG ================= */

  const config =
    ORDER_HISTORY_CONFIG[vendorTypeId];

  const HistoryCard = config?.card;

  /* ================= STATE ================= */

  const [branchId, setBranchId] =
    useState<number | null>(null);

  const [timeline, setTimeline] =
    useState<Option | null>(null);

  const [filters, setFilters] =
    useState<any>(null);

  const [orders, setOrders] = useState<any[]>(
    []
  );

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [isSheetOpen, setIsSheetOpen] =
    useState(false);

  /* ================= BOTTOM SHEET ================= */

  const sheetRef =
    useRef<BottomSheet>(null);

  const snapPoints = useMemo(
    () => ["55%"],
    []
  );

  /* ================= INITIALIZE ================= */

  useEffect(() => {
    initializeScreen();
  }, []);

  const initializeScreen = async () => {
    try {
      setLoading(true);

      const branch = await getBranch();

      const currentBranchId =
        branch?.branch_id || branch?.id;

      if (!currentBranchId) {
        setOrders([]);
        return;
      }

      setBranchId(currentBranchId);

      await fetchOrderHistory(
        null,
        null,
        false,
        currentBranchId
      );
    } catch (error) {
      console.log(
        "Initialization error:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  /* ================= FETCH HISTORY ================= */

  const fetchOrderHistory = useCallback(
    async (
      selectedTimeline?: Option | null,

      selectedFilters?: any,

      isRefresh = false,

      customBranchId?: number
    ) => {
      try {
        const finalBranchId =
          customBranchId || branchId;

        if (
          !finalBranchId ||
          !config?.api
        ) {
          return;
        }

        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        /* ================= PARAMS ================= */

        const params: any = {
          branch_id: finalBranchId,
        };

        /* ================= TIMELINE ================= */

        if (selectedTimeline?.value) {
          params.timeline =
            selectedTimeline.value;
        }

        /* ================= FILTERS ================= */

        if (selectedFilters?.rejected) {
          params.filter = "rejected";
        }

        if (selectedFilters?.canceled) {
          params.filter = "canceled";
        }

        if (selectedFilters?.late) {
          params.filter =
            "delivered_late";
        }

        if (selectedFilters?.onTime) {
          params.filter =
            "delivered_on_time";
        }

        /* ================= API ================= */

        const response =
          await config.api(params);
console.log(
  "History API DATA:",
  response?.data?.data
);
        /* ================= SUCCESS ================= */

        if (response?.data?.success) {
          setOrders(
            response?.data?.data || []
          );
        } else {
          setOrders([]);
        }
      } catch (error) {
        console.log(
          "Order history error:",
          error
        );

        setOrders([]);
      } finally {
        setLoading(false);

        setRefreshing(false);
      }
    },

    [branchId, config]
  );

  /* ================= REFRESH ================= */

  const onRefresh = () => {
    fetchOrderHistory(
      timeline,
      filters,
      true
    );
  };

  /* ================= BOTTOM SHEET ================= */

  const openFilterSheet = () => {
    sheetRef.current?.expand();
  };

  const closeFilterSheet = () => {
    sheetRef.current?.close();
  };

  return (
    <GradientScreen>
      {/* ================= HEADER ================= */}

      <CommonHeader
        title={
          config?.title || "Orders History"
        }
        onBackPress={() => {
          router.replace("/(tabs)/orders");
        }}
      />

      {/* ================= CONTROLS ================= */}

      <View style={styles.topControlsRow}>
        {/* TIMELINE */}

        <View style={{ flex: 1 }}>
          <CommonDropdown
            label="Timeline"
            value={timeline}
            options={TIME_RANGES}
            onSelect={(item) => {
              setTimeline(item);

              fetchOrderHistory(
                item,
                filters
              );
            }}
          />
        </View>

        {/* FILTER */}

        <TouchableOpacity
          style={styles.filterButton}
          activeOpacity={0.7}
          onPress={openFilterSheet}
        >
          <FilterIcon
            width={16}
            height={16}
          />

          <Text style={styles.filterText}>
            Filter
          </Text>
        </TouchableOpacity>
      </View>

      {/* ================= LOADER ================= */}

      {loading && !refreshing ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator
            size="large"
            color={Colors.darkGreen}
          />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item, index) =>
            `${item?.orderId || index}`
          }
          renderItem={({ item }) =>
            HistoryCard ? (
              <HistoryCard {...item} />
            ) : null
          }
          contentContainerStyle={
            styles.listContainer
          }
          showsVerticalScrollIndicator={
            false
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.darkGreen]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                No orders found
              </Text>
            </View>
          }
          ListFooterComponent={
            <View
              style={{ height: 120 }}
            />
          }
        />
      )}

      {/* ================= FILTER SHEET ================= */}

      <BottomSheet
        ref={sheetRef}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        backgroundStyle={
          styles.bottomSheetBackground
        }
        handleIndicatorStyle={
          styles.bottomSheetIndicator
        }
        onClose={() =>
          setIsSheetOpen(false)
        }
        onChange={(index) =>
          setIsSheetOpen(index >= 0)
        }
      >
        <FilterBottomSheet
          onApply={(values) => {
            setFilters(values);

            fetchOrderHistory(
              timeline,
              values
            );

            closeFilterSheet();
          }}
        />
      </BottomSheet>
    </GradientScreen>
  );
};

export default OrdersHistory;

/* ================= STYLES ================= */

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

    backgroundColor:
      "rgba(115,210,74,0.12)",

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

  bottomSheetBackground: {
    backgroundColor: "#fff",

    borderTopLeftRadius: 24,

    borderTopRightRadius: 24,
  },

  bottomSheetIndicator: {
    backgroundColor: "#D1D5DB",

    width: 50,
  },
});