import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { vendorApi } from "../../api/vendor.api";
import { getBranch } from "@/utils/storage";
import { fs, lh } from "@/utils/scale";

type VendorType = "restaurant" | "catering" | "tiffin" | "homeChef";
type DashboardFilter = "daily" | "weekly" | "monthly" | "yearly";

type VendorCompactLiveCardProps = {
  vendorType?: VendorType;
  restaurantName?: string;
  branchId?: string | number;
  branchName?: string;
  address?: string;
  isOpen?: boolean;
  onPress?: () => void;
  onPressLiveOrders?: () => void;
  onPressSales?: () => void;
  onPressReviews?: () => void;
  onPressMenuItems?: () => void;
  onFilterChange?: (filter: DashboardFilter) => void;
  initialFilter?: DashboardFilter;
  onRefresh?: () => void | Promise<void>;
};

type BranchData = {
  address?: string;
  id?: number;
  isOnline?: number | boolean;
  name?: string;
  vendorId?: number;
};

type DashboardData = {
  live_orders: number;
  total_sales: number;
  total_reviews: number;
  total_menu_items: number;
  business_category: string;
  filter: DashboardFilter;
};

type DashboardApiResponse = {
  success: boolean;
  data: DashboardData;
};

const C = {
  white: "#FFFFFF",
  text: "#0F172A",
  textSoft: "#64748B",
  textMute: "#94A3B8",
  border: "#E2E8F0",
  surface: "#F8FAFC",

  primary: "#208e05",
  primarySoft: "#eeffed",

  success: "#16A34A",
  successSoft: "#ECFDF3",

  danger: "#DC2626",
  dangerSoft: "#FEF2F2",

  blue: "#2563EB",
  blueSoft: "#EFF6FF",

  purple: "#7C3AED",
  purpleSoft: "#F5F3FF",
};

const FILTERS: DashboardFilter[] = ["daily", "weekly", "monthly", "yearly"];

const vendorIconMap: Record<
  VendorType,
  keyof typeof MaterialCommunityIcons.glyphMap
> = {
  restaurant: "silverware-fork-knife",
  catering: "food",
  tiffin: "food-variant",
  homeChef: "chef-hat",
};

const vendorLabelMap: Record<VendorType, string> = {
  restaurant: "Restaurant",
  catering: "Catering",
  tiffin: "Tiffin",
  homeChef: "Home Chef",
};

function formatCurrency(value: number) {
  if (!Number.isFinite(value)) return "₹0";
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
  return `₹${value.toFixed(0)}`;
}

function formatCount(value: number) {
  if (!Number.isFinite(value)) return "0";
  if (value >= 100000) return `${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return String(value);
}

function shortAddress(address?: string) {
  if (!address) return "";
  const cleaned = address.replace(/\s+/g, " ").trim();
  return cleaned.length > 42 ? `${cleaned.slice(0, 42)}...` : cleaned;
}

function normalizeDashboardFor(vendorType: VendorType) {
  return vendorType === "homeChef" ? "homechef" : vendorType;
}

type MetricItemProps = {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  bgColor: string;
  iconColor: string;
  onPress?: () => void;
};

const MetricItem = memo(
  ({ label, value, icon, bgColor, iconColor, onPress }: MetricItemProps) => {
    return (
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        android_ripple={{ color: "#E5E7EB" }}
        style={({ pressed }) => [
          styles.metricBox,
          pressed && onPress ? styles.metricBoxPressed : null,
        ]}
      >
        <View style={[styles.metricIconWrap, { backgroundColor: bgColor }]}>
          <Ionicons name={icon} size={14} color={iconColor} />
        </View>

        <View style={styles.metricContent}>
          <Text style={styles.metricBoxValue} numberOfLines={1}>
            {value}
          </Text>
          <Text style={styles.metricBoxLabel} numberOfLines={1}>
            {label}
          </Text>
        </View>

        {!!onPress && (
          <Ionicons name="chevron-forward" size={14} color={C.textMute} />
        )}
      </Pressable>
    );
  },
);

MetricItem.displayName = "MetricItem";

function VendorCompactLiveCardComponent({
  vendorType = "restaurant",
  restaurantName = "Spice Garden",
  branchId,
  branchName,
  address,
  isOpen = true,
  onPress,
  onPressLiveOrders,
  onPressSales,
  onPressReviews,
  onPressMenuItems,
  onFilterChange,
  initialFilter = "weekly",
}: VendorCompactLiveCardProps) {
  const [selectedFilter, setSelectedFilter] =
    useState<DashboardFilter>(initialFilter);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshingFilter, setRefreshingFilter] = useState(false);
  const [error, setError] = useState("");
  const [branch, setBranch] = useState<BranchData | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);

  const enterOpacity = useRef(new Animated.Value(0)).current;
  const enterTranslate = useRef(new Animated.Value(14)).current;
  const cardScale = useRef(new Animated.Value(1)).current;
  const pulse = useRef(new Animated.Value(0.75)).current;

  const vendorBadgeLabel = useMemo(
    () => vendorLabelMap[vendorType],
    [vendorType],
  );
  const vendorIcon = useMemo(() => vendorIconMap[vendorType], [vendorType]);

  const derivedBranchId = useMemo(
    () => Number(branch?.id ?? branchId ?? 0),
    [branch?.id, branchId],
  );

  const derivedBranchName = useMemo(
    () => branch?.name?.trim() || branchName || "Branch",
    [branch?.name, branchName],
  );

  const derivedIsOpen = useMemo(
    () => Boolean(branch?.isOnline ?? isOpen),
    [branch?.isOnline, isOpen],
  );

  const derivedAddress = useMemo(
    () => shortAddress(branch?.address || address),
    [branch?.address, address],
  );

  const fetchDashboard = useCallback(
    async (filterValue: DashboardFilter, isFilterChange = false) => {
      if (!derivedBranchId) {
        setLoading(false);
        return;
      }

      try {
        setError("");

        if (isFilterChange) {
          setRefreshingFilter(true);
        } else {
          setLoading(true);
        }

        const response = await vendorApi.get_vendor_dashboard(
          derivedBranchId,
          filterValue,
          normalizeDashboardFor(vendorType),
        );

        const payload: DashboardApiResponse = response?.data;

        if (payload?.success && payload?.data) {
          setDashboard(payload.data);
        } else {
          setDashboard(null);
          setError("Dashboard data not available");
        }
      } catch (e: any) {
        setDashboard(null);
        setError(e?.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
        setRefreshingFilter(false);
      }
    },
    [derivedBranchId, vendorType],
  );

  useEffect(() => {
    Animated.parallel([
      Animated.timing(enterOpacity, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(enterTranslate, {
        toValue: 0,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [enterOpacity, enterTranslate]);

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.75,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    if (derivedIsOpen) {
      pulseLoop.start();
    }

    return () => pulseLoop.stop();
  }, [derivedIsOpen, pulse]);

  useEffect(() => {
    let isMounted = true;

    const loadBranch = async () => {
      try {
        const savedBranch = await getBranch();
        if (isMounted && savedBranch) {
          setBranch(savedBranch);
        }
      } catch {
        // no-op
      }
    };

    loadBranch();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!derivedBranchId) return;
    fetchDashboard(selectedFilter, false);
  }, [derivedBranchId, selectedFilter, fetchDashboard]);

  const handlePressIn = useCallback(() => {
    Animated.spring(cardScale, {
      toValue: 0.985,
      speed: 35,
      bounciness: 2,
      useNativeDriver: true,
    }).start();
  }, [cardScale]);

  const handlePressOut = useCallback(() => {
    Animated.spring(cardScale, {
      toValue: 1,
      speed: 35,
      bounciness: 2,
      useNativeDriver: true,
    }).start();
  }, [cardScale]);

  const handleSelectFilter = useCallback(
    (value: DashboardFilter) => {
      if (value === selectedFilter) {
        setShowFilterMenu(false);
        return;
      }

      setShowFilterMenu(false);
      setSelectedFilter(value);
      onFilterChange?.(value);
    },
    [onFilterChange, selectedFilter],
  );

  const liveOrders = formatCount(dashboard?.live_orders ?? 0);
  const totalSales = formatCurrency(dashboard?.total_sales ?? 0);
  const totalReviews = formatCount(dashboard?.total_reviews ?? 0);
  const totalMenuItems = formatCount(dashboard?.total_menu_items ?? 0);
  const businessCategory = dashboard?.business_category || vendorBadgeLabel;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          opacity: enterOpacity,
          transform: [{ translateY: enterTranslate }, { scale: cardScale }],
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      >
        <View style={styles.topRow}>
          <View style={styles.topLeft}>
            <View style={styles.vendorBadge}>
              <MaterialCommunityIcons
                name={vendorIcon}
                size={12}
                color={C.primary}
              />
              <Text style={styles.vendorBadgeText}>{businessCategory}</Text>
            </View>

            <Text style={styles.restaurantName} numberOfLines={1}>
              {restaurantName}
            </Text>

            <Text style={styles.branchText} numberOfLines={1}>
              {derivedBranchName}
              {!!derivedBranchId ? ` · BR-${derivedBranchId}` : ""}
            </Text>

            {!!derivedAddress && (
              <Text style={styles.addressText} numberOfLines={1}>
                {derivedAddress}
              </Text>
            )}
          </View>

          <View style={styles.topRight}>
            {/* <View
              style={[
                styles.statusChip,
                {
                  backgroundColor: derivedIsOpen ? C.successSoft : C.dangerSoft,
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: derivedIsOpen ? C.success : C.danger,
                    opacity: derivedIsOpen ? pulse : 1,
                    transform: [{ scale: derivedIsOpen ? pulse : 1 }],
                  },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: derivedIsOpen ? C.success : C.danger },
                ]}
              >
                {derivedIsOpen ? "Live" : "Closed"}
              </Text>
            </View> */}

            <View style={styles.filterWrap}>
              <Pressable
                onPress={() => setShowFilterMenu((prev) => !prev)}
                style={({ pressed }) => [
                  styles.filterButton,
                  pressed && styles.filterButtonPressed,
                ]}
              >
                <Text style={styles.filterButtonText}>
                  {selectedFilter.charAt(0).toUpperCase() +
                    selectedFilter.slice(1)}
                </Text>

                {refreshingFilter ? (
                  <ActivityIndicator size="small" color={C.primary} />
                ) : (
                  <Ionicons
                    name={showFilterMenu ? "chevron-up" : "chevron-down"}
                    size={14}
                    color={C.textSoft}
                  />
                )}
              </Pressable>

              {showFilterMenu && (
                <View style={styles.filterDropdown}>
                  {FILTERS.map((item) => {
                    const active = item === selectedFilter;

                    return (
                      <Pressable
                        key={item}
                        onPress={() => handleSelectFilter(item)}
                        style={({ pressed }) => [
                          styles.filterItem,
                          active && styles.filterItemActive,
                          pressed && styles.filterItemPressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.filterItemText,
                            active && styles.filterItemTextActive,
                          ]}
                        >
                          {item.charAt(0).toUpperCase() + item.slice(1)}
                        </Text>

                        {active && (
                          <Ionicons
                            name="checkmark"
                            size={14}
                            color={C.primary}
                          />
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        </View>

        {loading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator color={C.primary} />
            <Text style={styles.loadingText}>Loading insights...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorWrap}>
            <View style={styles.errorLeft}>
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={C.danger}
              />
              <Text style={styles.errorText} numberOfLines={2}>
                {error}
              </Text>
            </View>

            <Pressable
              onPress={() => fetchDashboard(selectedFilter, true)}
              style={styles.retryBtn}
            >
              <Text style={styles.retryBtnText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.heroMetricRow}>
              <Pressable
                onPress={onPressLiveOrders}
                style={({ pressed }) => [
                  styles.heroMetricCard,
                  pressed && styles.metricBoxPressed,
                ]}
              >
                <View
                  style={[
                    styles.heroMetricIcon,
                    { backgroundColor: C.primarySoft },
                  ]}
                >
                  <Ionicons
                    name="fast-food-outline"
                    size={16}
                    color={C.primary}
                  />
                </View>

                <View style={styles.heroMetricContent}>
                  <Text style={styles.heroMetricValue}>{liveOrders}</Text>
                  <Text style={styles.heroMetricLabel}>Live Orders</Text>
                </View>

                {!!onPressLiveOrders && (
                  <Ionicons
                    name="chevron-forward"
                    size={15}
                    color={C.textMute}
                  />
                )}
              </Pressable>

              <Pressable
                onPress={onPressSales}
                style={({ pressed }) => [
                  styles.heroMetricCard,
                  pressed && styles.metricBoxPressed,
                ]}
              >
                <View
                  style={[
                    styles.heroMetricIcon,
                    { backgroundColor: C.successSoft },
                  ]}
                >
                  <Ionicons name="wallet-outline" size={16} color={C.success} />
                </View>

                <View style={styles.heroMetricContent}>
                  <Text style={[styles.heroMetricValue, { color: C.success }]}>
                    {totalSales}
                  </Text>
                  <Text style={styles.heroMetricLabel}>Sales</Text>
                </View>

                {!!onPressSales && (
                  <Ionicons
                    name="chevron-forward"
                    size={15}
                    color={C.textMute}
                  />
                )}
              </Pressable>
            </View>

            <View style={styles.metricsGrid}>
              <MetricItem
                label="Reviews"
                value={totalReviews}
                icon="chatbubble-ellipses-outline"
                bgColor={C.blueSoft}
                iconColor={C.blue}
                onPress={onPressReviews}
              />
              <MetricItem
                label="Menu Items"
                value={totalMenuItems}
                icon="book-outline"
                bgColor={C.purpleSoft}
                iconColor={C.purple}
                onPress={onPressMenuItems}
              />
            </View>
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

export default memo(VendorCompactLiveCardComponent);

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 12,
  },

  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: "#0F172A",
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
    position: "relative",
    zIndex: 1,
  },

  cardPressed: {
    opacity: 0.98,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 12,
    zIndex: 20,
  },

  topLeft: {
    flex: 1,
    paddingRight: 10,
  },

  topRight: {
    alignItems: "flex-end",
    zIndex: 50,
  },

  vendorBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: C.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 8,
  },

  vendorBadgeText: {
    fontSize: fs(12),
    fontWeight: "600",
    color: C.primary,
  },

  restaurantName: {
    fontSize: fs(14),
    fontWeight: "800",
    color: C.text,
    marginBottom: 2,
  },

  branchText: {
    fontSize: fs(10),
    color: C.textSoft,
    fontWeight: "700",
  },

  addressText: {
    marginTop: 3,
    fontSize: fs(11),
    color: C.textMute,
  },

  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 8,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    marginRight: 6,
  },

  statusText: {
    fontSize: fs(11),
    fontWeight: "800",
  },

  filterWrap: {
    position: "relative",
    zIndex: 99,
    minWidth: 104,
  },

  filterButton: {
    minHeight: 34,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  filterButtonPressed: {
    opacity: 0.9,
  },

  filterButtonText: {
    fontSize: fs(12),
    fontWeight: "700",
    color: C.text,
  },

  filterDropdown: {
    position: "absolute",
    top: 38,
    right: 0,
    width: 118,
    backgroundColor: C.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    paddingVertical: 6,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
    zIndex: 999,
  },

  filterItem: {
    minHeight: 34,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  filterItemActive: {
    backgroundColor: C.primarySoft,
  },

  filterItemPressed: {
    opacity: 0.85,
  },

  filterItemText: {
    fontSize: fs(12),
    fontWeight: "600",
    color: C.textSoft,
  },

  filterItemTextActive: {
    color: C.primary,
    fontWeight: "800",
  },

  loaderWrap: {
    minHeight: 108,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  loadingText: {
    fontSize: fs(12),
    color: C.textSoft,
    fontWeight: "600",
  },

  errorWrap: {
    minHeight: 88,
    borderRadius: 14,
    padding: 12,
    backgroundColor: C.dangerSoft,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  errorLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  errorText: {
    flex: 1,
    fontSize: fs(12),
    color: C.danger,
    fontWeight: "600",
  },

  retryBtn: {
    backgroundColor: C.white,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#FECACA",
  },

  retryBtnText: {
    color: C.danger,
    fontSize: fs(12),
    fontWeight: "800",
  },

  heroMetricRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },

  heroMetricCard: {
    flex: 1,
    minHeight: 72,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  heroMetricIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  heroMetricContent: {
    flex: 1,
  },

  heroMetricValue: {
    fontSize: fs(18),
    lineHeight: lh(22),
    fontWeight: "900",
    color: C.text,
    marginBottom: 2,
  },

  heroMetricLabel: {
    fontSize: fs(11),
    fontWeight: "700",
    color: C.textSoft,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },

  metricsGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },

  metricBox: {
    flex: 1,
    minHeight: 58,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  metricBoxPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  metricIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  metricContent: {
    flex: 1,
  },

  metricBoxValue: {
    fontSize: fs(15),
    lineHeight: lh(18),
    fontWeight: "900",
    color: C.text,
    marginBottom: 2,
  },

  metricBoxLabel: {
    fontSize: fs(11),
    color: C.textSoft,
    fontWeight: "700",
  },

  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingTop: 2,
  },

  bottomMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flex: 1,
  },

  bottomMetaText: {
    fontSize: fs(11),
    color: C.textMute,
    fontWeight: "700",
    textTransform: "capitalize",
  },
});
