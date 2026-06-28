import React, { memo, useCallback, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { router } from "expo-router";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { PrimaryButton } from "@/components/common/primaryButton";
import {
  generatePaymentPdfHtml,
  PaymentPdfData,
  PaymentStatus,
  PaymentType,
} from "@/service/export/paymentPdfTemplate";

type PaymentItem = PaymentPdfData;

const FILTER_TYPES = [
  { label: "All", value: "all" },
  { label: "Weekly", value: "weekly" },
  { label: "Fortnight", value: "fortnight" },
  { label: "Monthly", value: "monthly" },
] as const;

const STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Paid", value: "Paid" },
  { label: "Processing", value: "Processing" },
  { label: "Failed", value: "Failed" },
] as const;

const MONTHS = [
  "All",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const PAYMENTS: PaymentItem[] = [
  {
    id: "SET-2026-06-001",
    status: "Paid",
    type: "monthly",
    month: "June",
    settlementDate: "30 Jun 2026",
    periodLabel: "1 Jun - 30 Jun",
    orders: 312,
    grossAmount: 58420,
    fees: 2600,
    taxes: 820,
    discounts: 450,
    netAmount: 54550,
    bankRef: "HDFC •••• 1208",
    vendorName: "Panda Fresh Supplies",
    vendorCode: "VND-2048",
    companyName: "VendorPay",
    supportEmail: "support@vendorpay.com",
  },
  {
    id: "SET-2026-06-002",
    status: "Processing",
    type: "fortnight",
    month: "June",
    settlementDate: "15 Jun 2026",
    periodLabel: "1 Jun - 15 Jun",
    orders: 148,
    grossAmount: 28200,
    fees: 1200,
    taxes: 380,
    discounts: 170,
    netAmount: 26450,
    bankRef: "HDFC •••• 1208",
    vendorName: "Panda Fresh Supplies",
    vendorCode: "VND-2048",
    companyName: "VendorPay",
    supportEmail: "support@vendorpay.com",
  },
  {
    id: "SET-2026-05-001",
    status: "Paid",
    type: "monthly",
    month: "May",
    settlementDate: "31 May 2026",
    periodLabel: "1 May - 31 May",
    orders: 295,
    grossAmount: 54100,
    fees: 2400,
    taxes: 760,
    discounts: 300,
    netAmount: 50640,
    bankRef: "HDFC •••• 1208",
    vendorName: "Panda Fresh Supplies",
    vendorCode: "VND-2048",
    companyName: "VendorPay",
    supportEmail: "support@vendorpay.com",
  },
];

const formatINR = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const getStatusTone = (status: PaymentStatus) => {
  switch (status) {
    case "Paid":
      return { bg: "#EAF8EF", text: "#177245", dot: "#1E9E5A" };
    case "Processing":
      return { bg: "#FFF4D8", text: "#946200", dot: "#F5A524" };
    case "Failed":
      return { bg: "#FDECEC", text: "#C13C35", dot: "#E5484D" };
    default:
      return { bg: "#EEF2F6", text: "#667085", dot: "#98A2B3" };
  }
};

const TopFilterChip = memo(
  ({
    label,
    active,
    onPress,
  }: {
    label: string;
    active?: boolean;
    onPress: () => void;
  }) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryChip,
        active && styles.primaryChipActive,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[styles.primaryChipText, active && styles.primaryChipTextActive]}
      >
        {label}
      </Text>
    </Pressable>
  ),
);

const SoftFilterChip = memo(
  ({
    label,
    active,
    onPress,
  }: {
    label: string;
    active?: boolean;
    onPress: () => void;
  }) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.softChip,
        active && styles.softChipActive,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.softChipText, active && styles.softChipTextActive]}>
        {label}
      </Text>
    </Pressable>
  ),
);

const StatMini = ({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) => {
  return (
    <View style={styles.statMini}>
      <Text style={styles.statMiniLabel}>{label}</Text>
      <Text style={styles.statMiniValue}>{value}</Text>
    </View>
  );
};

const PaymentCard = memo(
  ({
    item,
    onPress,
    compact,
  }: {
    item: PaymentItem;
    onPress: (item: PaymentItem) => void;
    compact: boolean;
  }) => {
    const tone = getStatusTone(item.status);

    return (
      <Pressable
        onPress={() => onPress(item)}
        style={({ pressed }) => [
          styles.card,
          compact && styles.cardCompact,
          pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.cardTopRow}>
          <View style={[styles.statusPill, { backgroundColor: tone.bg }]}>
            <View style={[styles.statusDot, { backgroundColor: tone.dot }]} />
            <Text style={[styles.statusText, { color: tone.text }]}>
              {item.status}
            </Text>
          </View>

          <Text style={styles.cardDate}>{item.settlementDate}</Text>
        </View>

        <Text style={styles.cardAmount}>{formatINR(item.netAmount)}</Text>
        <Text style={styles.cardSubText}>Net payout</Text>

        <View style={styles.cardBottomRow}>
          <StatMini label="Cycle" value={item.type} />
          <StatMini label="Orders" value={item.orders} />
          <StatMini label="Ref" value={item.id.slice(-6)} />
        </View>
      </Pressable>
    );
  },
);

const BreakdownRow = ({
  label,
  value,
  positive,
  final,
}: {
  label: string;
  value: number;
  positive?: boolean;
  final?: boolean;
}) => (
  <View style={[styles.breakdownRow, final && styles.breakdownRowFinal]}>
    <Text style={[styles.breakdownLabel, final && styles.breakdownLabelFinal]}>
      {label}
    </Text>
    <Text
      style={[
        styles.breakdownValue,
        positive && styles.breakdownValuePositive,
        final && styles.breakdownValueFinal,
      ]}
    >
      {positive ? "" : "- "}
      {formatINR(value)}
    </Text>
  </View>
);

const PayslipSheet = ({
  payment,
  onClose,
}: {
  payment: PaymentItem | null;
  onClose: () => void;
}) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const handleDownloadPdf = async () => {
    if (!payment || isGeneratingPdf) return;

    try {
      setIsGeneratingPdf(true);

      const html = generatePaymentPdfHtml(payment);

      const { uri } = await Print.printToFileAsync({
        html,
        base64: false,
      });

      const isSharingAvailable = await Sharing.isAvailableAsync();

      if (!isSharingAvailable) {
        Alert.alert("PDF created", `Saved successfully: ${uri}`);
        return;
      }

      await Sharing.shareAsync(uri, {
        UTI: ".pdf",
        mimeType: "application/pdf",
        dialogTitle: `${payment.id}.pdf`,
      });
    } catch (error) {
      Alert.alert("Error", "Unable to create PDF. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  if (!payment) return null;

  const tone = getStatusTone(payment.status);

  return (
    <Modal
      visible={!!payment}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropTapArea} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.sheetHandle} />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sheetContent}
          >
            <View style={styles.sheetHeaderRow}>
              <View>
                <Text style={styles.sheetTitle}>Payment payslip</Text>
                <Text style={styles.sheetSubtitle}>{payment.id}</Text>
              </View>

              <View style={[styles.statusPill, { backgroundColor: tone.bg }]}>
                <View
                  style={[styles.statusDot, { backgroundColor: tone.dot }]}
                />
                <Text style={[styles.statusText, { color: tone.text }]}>
                  {payment.status}
                </Text>
              </View>
            </View>

            <View style={styles.heroCard}>
              <Text style={styles.heroLabel}>Settled amount</Text>
              <Text style={styles.heroAmount}>
                {formatINR(payment.netAmount)}
              </Text>
              <Text style={styles.heroSub}>
                Paid on {payment.settlementDate}
              </Text>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Payment summary</Text>

              <View style={styles.summaryGrid}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Vendor</Text>
                  <Text style={styles.summaryValue}>{payment.vendorName}</Text>
                </View>

                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Vendor code</Text>
                  <Text style={styles.summaryValue}>{payment.vendorCode}</Text>
                </View>

                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Settlement cycle</Text>
                  <Text style={styles.summaryValue}>{payment.type}</Text>
                </View>

                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Orders</Text>
                  <Text style={styles.summaryValue}>{payment.orders}</Text>
                </View>

                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Period</Text>
                  <Text style={styles.summaryValue}>{payment.periodLabel}</Text>
                </View>

                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Bank account</Text>
                  <Text style={styles.summaryValue}>{payment.bankRef}</Text>
                </View>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Settlement breakdown</Text>

              <BreakdownRow
                label="Gross sales"
                value={payment.grossAmount}
                positive
              />
              <BreakdownRow label="Platform fees" value={payment.fees} />
              <BreakdownRow label="Taxes & charges" value={payment.taxes} />
              <BreakdownRow label="Discounts" value={payment.discounts} />

              <View style={styles.separator} />

              <BreakdownRow
                label="Final settled amount"
                value={payment.netAmount}
                positive
                final
              />
            </View>

            <PrimaryButton
              fullWidth
              title={isGeneratingPdf ? "Generating PDF..." : "Download PDF"}
              onPress={handleDownloadPdf}
            />

            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const MyPayments = () => {
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 390 || fontScale > 1.08;

  const [cycleFilter, setCycleFilter] =
    useState<(typeof FILTER_TYPES)[number]["value"]>("all");
  const [statusFilter, setStatusFilter] =
    useState<(typeof STATUS_FILTERS)[number]["value"]>("all");
  const [monthFilter, setMonthFilter] =
    useState<(typeof MONTHS)[number]>("All");
  const [selectedPayment, setSelectedPayment] = useState<PaymentItem | null>(
    null,
  );

  const isFiltered =
    cycleFilter !== "all" || statusFilter !== "all" || monthFilter !== "All";

  const filteredPayments = useMemo(() => {
    return PAYMENTS.filter((item) => {
      const matchCycle = cycleFilter === "all" || item.type === cycleFilter;
      const matchStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchMonth = monthFilter === "All" || item.month === monthFilter;
      return matchCycle && matchStatus && matchMonth;
    });
  }, [cycleFilter, statusFilter, monthFilter]);

  const totals = useMemo(() => {
    const paid = filteredPayments
      .filter((item) => item.status === "Paid")
      .reduce((sum, item) => sum + item.netAmount, 0);

    const processing = filteredPayments
      .filter((item) => item.status === "Processing")
      .reduce((sum, item) => sum + item.netAmount, 0);

    return {
      paid,
      processing,
      count: filteredPayments.length,
    };
  }, [filteredPayments]);

  const clearFilters = () => {
    setCycleFilter("all");
    setStatusFilter("all");
    setMonthFilter("All");
  };

  const renderItem = useCallback(
    ({ item }: { item: PaymentItem }) => (
      <PaymentCard item={item} onPress={setSelectedPayment} compact={compact} />
    ),
    [compact],
  );

  return (
    <GradientScreen>
      <CommonHeader
        title="My Payments"
        onBackPress={() => router.push("/(tabs)/profile")}
      />

      <View style={styles.filterSection}>
        <View style={styles.filterHeader}>
          <Text style={styles.filterTitle}>Filter payments</Text>

          {isFiltered ? (
            <Pressable onPress={clearFilters} style={styles.clearBtn}>
              <Text style={styles.clearBtnText}>Clear</Text>
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.primaryFilterRow}
        >
          {FILTER_TYPES.map((item) => (
            <TopFilterChip
              key={item.value}
              label={item.label}
              active={cycleFilter === item.value}
              onPress={() => setCycleFilter(item.value)}
            />
          ))}
        </ScrollView>

        <View style={styles.subFilterBlock}>
          <Text style={styles.subFilterTitle}>Month</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.softFilterRow}
          >
            {MONTHS.map((item) => (
              <SoftFilterChip
                key={item}
                label={item}
                active={monthFilter === item}
                onPress={() => setMonthFilter(item)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.subFilterBlock}>
          <Text style={styles.subFilterTitle}>Status</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.softFilterRow}
          >
            {STATUS_FILTERS.map((item) => (
              <SoftFilterChip
                key={item.value}
                label={item.label}
                active={statusFilter === item.value}
                onPress={() => setStatusFilter(item.value)}
              />
            ))}
          </ScrollView>
        </View>
      </View>

      <FlatList
        data={filteredPayments}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        initialNumToRender={6}
        windowSize={7}
        removeClippedSubviews={Platform.OS === "android"}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No payments found</Text>
            <Text style={styles.emptySubtitle}>
              Try changing month, cycle, or settlement status.
            </Text>
          </View>
        }
      />

      <PayslipSheet
        payment={selectedPayment}
        onClose={() => setSelectedPayment(null)}
      />
    </GradientScreen>
  );
};

export default MyPayments;

const styles = StyleSheet.create({
  summaryWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
  },
  summaryCard: {
    minWidth: 136,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#EAECEF",
    shadowColor: "#101828",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 2,
  },
  summaryCardCompact: {
    minWidth: 124,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  summaryCardLabel: {
    fontSize: 12,
    color: "#8B95A7",
    marginBottom: 6,
    fontWeight: "600",
  },
  summaryCardValue: {
    fontSize: 18,
    color: "#111827",
    fontWeight: "800",
  },

  filterSection: {
    marginTop: 14,
    marginHorizontal: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9EDF2",
    borderRadius: 22,
    padding: 14,
  },
  filterHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  filterTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#101828",
  },
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#F4F6F8",
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#667085",
  },

  primaryFilterRow: {
    gap: 8,
    paddingBottom: 2,
  },
  primaryChip: {
    minHeight: 42,
    paddingHorizontal: 16,
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: "#F5F7F9",
    borderWidth: 1,
    borderColor: "#E7EBF0",
  },
  primaryChipActive: {
    backgroundColor: "#163A2A",
    borderColor: "#163A2A",
  },
  primaryChipText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#667085",
  },
  primaryChipTextActive: {
    color: "#FFFFFF",
  },

  subFilterBlock: {
    marginTop: 14,
  },
  subFilterTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#98A2B3",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  softFilterRow: {
    gap: 8,
    paddingBottom: 2,
  },
  softChip: {
    minHeight: 36,
    paddingHorizontal: 13,
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: "#FAFBFC",
    borderWidth: 1,
    borderColor: "#E8ECF1",
  },
  softChipActive: {
    backgroundColor: "#EEF8F1",
    borderColor: "#C9E8D1",
  },
  softChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#667085",
  },
  softChipTextActive: {
    color: "#1E7A46",
  },

  pressed: {
    opacity: 0.85,
  },

  listContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 34,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E9EDF2",
    marginBottom: 12,
    shadowColor: "#101828",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 18,
    elevation: 3,
  },
  cardCompact: {
    padding: 14,
    borderRadius: 20,
  },
  cardPressed: {
    transform: [{ scale: 0.995 }],
    opacity: 0.96,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
    marginRight: 7,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  cardDate: {
    fontSize: 12,
    color: "#98A2B3",
    fontWeight: "700",
  },
  cardAmount: {
    fontSize: 28,
    color: "#101828",
    fontWeight: "900",
    marginBottom: 4,
    letterSpacing: -0.4,
  },
  cardSubText: {
    fontSize: 13,
    color: "#7B8794",
    marginBottom: 14,
    fontWeight: "500",
  },
  cardBottomRow: {
    flexDirection: "row",
    gap: 10,
  },
  statMini: {
    flex: 1,
    backgroundColor: "#F8FAFB",
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 10,
  },
  statMiniLabel: {
    fontSize: 10,
    color: "#98A2B3",
    textTransform: "uppercase",
    marginBottom: 4,
    fontWeight: "700",
  },
  statMiniValue: {
    fontSize: 12,
    color: "#344054",
    fontWeight: "800",
    textTransform: "capitalize",
  },

  emptyState: {
    marginTop: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E9EDF2",
    padding: 22,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
  },

  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.28)",
    justifyContent: "flex-end",
  },
  backdropTapArea: {
    flex: 1,
  },
  sheet: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: "89%",
    paddingTop: 10,
  },
  sheetHandle: {
    width: 54,
    height: 5,
    borderRadius: 999,
    backgroundColor: "#D5D9E0",
    alignSelf: "center",
    marginBottom: 6,
  },
  sheetContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 34,
  },
  sheetHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#101828",
    marginBottom: 4,
  },
  sheetSubtitle: {
    fontSize: 12,
    color: "#8A94A6",
    fontWeight: "600",
  },
  heroCard: {
    backgroundColor: "#F3FBF5",
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E1F2E5",
  },
  heroLabel: {
    fontSize: 12,
    color: "#667085",
    marginBottom: 4,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  heroAmount: {
    fontSize: 32,
    fontWeight: "900",
    color: "#14532D",
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  heroSub: {
    fontSize: 13,
    color: "#667085",
    fontWeight: "500",
  },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#EAEDF2",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#101828",
    marginBottom: 14,
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  summaryItem: {
    width: "48.4%",
    backgroundColor: "#F8FAFB",
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 11,
    color: "#98A2B3",
    marginBottom: 5,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  summaryValue: {
    fontSize: 13,
    color: "#344054",
    fontWeight: "800",
    textTransform: "capitalize",
    lineHeight: 18,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 9,
  },
  breakdownRowFinal: {
    paddingTop: 4,
  },
  breakdownLabel: {
    fontSize: 14,
    color: "#475467",
    fontWeight: "600",
  },
  breakdownLabelFinal: {
    fontSize: 15,
    color: "#101828",
    fontWeight: "900",
  },
  breakdownValue: {
    fontSize: 14,
    color: "#344054",
    fontWeight: "800",
  },
  breakdownValuePositive: {
    color: "#15803D",
  },
  breakdownValueFinal: {
    fontSize: 18,
    color: "#166534",
    fontWeight: "900",
  },
  separator: {
    height: 1,
    backgroundColor: "#EEF2F6",
    marginVertical: 4,
  },
  closeBtn: {
    paddingVertical: 12,
    alignItems: "center",
  },
  closeText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#667085",
  },
});
