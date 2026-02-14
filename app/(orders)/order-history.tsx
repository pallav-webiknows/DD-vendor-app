import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Switch,
  Image,
  FlatList,
  TouchableOpacity,
} from "react-native";
import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors, fontStyle, Radius, Spacing, Typography } from "@/theme";
import { router } from "expo-router";
import CommonDropdown from "@/components/common/TimeDropDown";
import OrderItemCard from "@/components/OrdersFlow/OrderItemCard";
import AcceptTimerButton from "@/components/OrdersFlow/AcceptButton";
import FilterIcon from "@/assets/svg/setting_chart.svg";
import BottomSheet from "@gorhom/bottom-sheet";
import FilterBottomSheet from "@/components/OrdersFlow/FilterBottomSheet";
import { vendorOrderApi } from "@/api/orderFlow";
const menuItems = [
  {
    label: "Order History",
    icon: "book-outline",
    // onPress: () => router.push("/(orders)/order-history.tsx"),
  },
  {
    label: "Scheduled order",
    icon: "calendar-outline",
    // onPress: () => router.push("/(stack)/price"),
  },
  {
    icon: "information-circle-outline",
    label: "Help & Support",
    // onPress: () => router.push("/(stack)/dining-request"),
  },
];
type Option = {
  label: string;
  value: string;
};
export const dummyOrders = [
  {
    orderId: "14001",
    status: "Delivered",
    time: "08:10 PM",
    date: "07 Feb 2026",
    customer: "Nupur Kadam",
    paid: true,
    total: 250,
    instructions: "Please don't add onions",
    items: [
      { id: "1", name: "Aloo Tiki", qty: 1, price: 150, type: "veg" },
      { id: "2", name: "Cold Coffee", qty: 1, price: 100, type: "veg" },
    ],
  },

  {
    orderId: "14002",
    status: "Delivered",
    time: "07:45 PM",
    date: "07 Feb 2026",
    customer: "Rahul Sharma",
    paid: false,
    total: 320,
    items: [{ id: "1", name: "Paneer Wrap", qty: 2, price: 160, type: "veg" }],
  },

  {
    orderId: "14003",
    status: "Delivered",
    time: "07:20 PM",
    date: "07 Feb 2026",
    customer: "Priya Desai",
    paid: true,
    total: 410,
    items: [
      { id: "1", name: "Chicken Burger", qty: 1, price: 210, type: "nonveg" },
      { id: "2", name: "Fries", qty: 1, price: 120, type: "veg" },
      { id: "3", name: "Pepsi", qty: 1, price: 80, type: "veg" },
    ],
  },

  {
    orderId: "14004",
    status: "Cancelled",
    time: "06:55 PM",
    date: "07 Feb 2026",
    customer: "Amit Joshi",
    paid: false,
    total: 180,
    items: [{ id: "1", name: "Veg Sandwich", qty: 2, price: 90, type: "veg" }],
  },

  {
    orderId: "14005",
    status: "Delivered",
    time: "06:30 PM",
    date: "07 Feb 2026",
    customer: "Sneha Patil",
    paid: true,
    total: 520,
    instructions: "Less spicy",
    items: [
      { id: "1", name: "Butter Chicken", qty: 1, price: 320, type: "nonveg" },
      { id: "2", name: "Naan", qty: 2, price: 100, type: "veg" },
    ],
  },

  {
    orderId: "14006",
    status: "Delivered",
    time: "05:50 PM",
    date: "07 Feb 2026",
    customer: "Karan Mehta",
    paid: false,
    total: 270,
    items: [{ id: "1", name: "Momos", qty: 3, price: 90, type: "veg" }],
  },

  {
    orderId: "14007",
    status: "Delivered",
    time: "05:10 PM",
    date: "07 Feb 2026",
    customer: "Meera Iyer",
    paid: true,
    total: 350,
    items: [{ id: "1", name: "Egg Roll", qty: 2, price: 175, type: "nonveg" }],
  },

  {
    orderId: "14008",
    status: "Delivered",
    time: "04:40 PM",
    date: "07 Feb 2026",
    customer: "Rohit Verma",
    paid: true,
    total: 199,
    items: [
      { id: "1", name: "Veg Burger", qty: 1, price: 119, type: "veg" },
      { id: "2", name: "Coke", qty: 1, price: 80, type: "veg" },
    ],
  },

  {
    orderId: "14009",
    status: "Delivered",
    time: "04:05 PM",
    date: "07 Feb 2026",
    customer: "Anjali Singh",
    paid: false,
    total: 600,
    instructions: "No garlic",
    items: [
      { id: "1", name: "Paneer Biryani", qty: 2, price: 300, type: "veg" },
    ],
  },

  {
    orderId: "14010",
    status: "Delivered",
    time: "03:30 PM",
    date: "07 Feb 2026",
    customer: "Vikram Rao",
    paid: true,
    total: 480,
    items: [
      { id: "1", name: "Chicken Pizza", qty: 1, price: 380, type: "nonveg" },
      { id: "2", name: "Garlic Bread", qty: 1, price: 100, type: "veg" },
    ],
  },
];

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
  const [language, setLanguage] = useState<Option | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const [timeline, setTimeline] = useState<Option | null>(null);
  const [filters, setFilters] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const sheetRef = useRef<BottomSheet>(null);

  const BRANCH_ID = 2;

  const fetchOrderHistory = async (
    selectedTimeline?: Option | null,
    selectedFilters?: any,
  ) => {
    try {
      setLoading(true);

      const params: any = {
        branch_id: BRANCH_ID,
      };

      if (selectedTimeline?.value) {
        params.timeline = selectedTimeline.value;
      }

      if (selectedFilters) {
        // map bottom sheet filters
        if (selectedFilters.rejected) params.filter = "rejected";
        if (selectedFilters.canceled) params.filter = "canceled";
        if (selectedFilters.late) params.filter = "late";
        if (selectedFilters.onTime) params.filter = "on_time";
      }

      const response = await vendorOrderApi.getVendorOrderHistory(params);

      if (response.data?.success && response.data?.data?.length) {
        setOrders(response.data.data);
      } else {
        setOrders(dummyOrders); // fallback
      }
    } catch (error) {
      console.log("History fetch error", error);
      setOrders(dummyOrders); // fallback
    } finally {
      setLoading(false);
    }
  };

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
      {/* Header */}
      <CommonHeader title="Orders History" menuItems={menuItems as any} />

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

      <View style={styles.content}>
        <FlatList
          data={orders}
          keyExtractor={(item) => item.orderId}
          renderItem={({ item }) => <OrderItemCard {...item} />}
          contentContainerStyle={{ padding: 16 }}
          ListFooterComponent={<View style={{ height: 160 }} />}
          showsVerticalScrollIndicator={false}
        />
      </View>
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
const styles = StyleSheet.create({
  toggleContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 16,
    marginTop: 12,
  },
  statusText: {
    marginRight: 8,
    fontSize: 14,
    fontWeight: "600",
  },
  topControlsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: Spacing.md,
  },

  tabsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 16,
    marginTop: 16,
  },
  tab: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#E6F7E9",
  },
  tabText: {
    fontSize: 13,
    color: "#666",
  },
  activeTabText: {
    color: "#2E7D32",
    fontWeight: "600",
  },

  content: {
    // flex: 1,
    // justifyContent: "center",
    // alignItems: "center",
    // paddingBottom: 40,
  },
  image: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1B1B1B",
  },
  statusSub: {
    fontSize: 14,
    color: "#777",
    marginTop: 4,
  },
  carouselWrapper: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    overflow: "hidden",
  },

  bannerImage: {
    width: "100%",
    height: "100%",
    borderRadius: 16,
  },

  closeButton: {
    position: "absolute",
    right: 8,
    top: 8,
    zIndex: 10,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },

  closeText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 12,
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: 50,
    backgroundColor: Colors.gray300,
    marginHorizontal: 6,
  },

  activeDot: {
    backgroundColor: Colors.darkGreen,
    width: 10,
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
});
