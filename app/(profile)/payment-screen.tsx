import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { isAxiosError } from "axios";
import { router } from "expo-router";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { PrimaryButton } from "@/components/common/primaryButton";
import { reportsApi } from "@/api/reports.api";
import type {
  PayoutDetails,
  PayoutListFilters,
  PayoutListItem,
  PayoutTransaction,
} from "@/api/reports.api";
import {
  generatePayoutInvoiceHtml,
  getPayoutInvoiceLogoDataUri,
} from "@/service/export/paymentPdfTemplate";
import { getBranch } from "@/utils/storage";
import { fs, lh } from "@/utils/scale";

const formatINR = (value: string | number | null | undefined) => {
  const amount = Number(value);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
};

const formatDate = (value: string | null | undefined) => {
  if (!value) return "Not available";
  const date = new Date(value.includes("T") ? value : value.replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatFilterDate = (date: Date | null) =>
  date
    ? date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Select date";

const toApiDate = (date: Date | null) =>
  date
    ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
    : undefined;

const formatStatus = (status: string) =>
  status
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const PAYOUT_STATUS_FILTERS = [
  { label: "All", value: "" },
  { label: "Completed", value: "completed" },
  { label: "Pending", value: "pending" },
  { label: "Processing", value: "processing" },
  { label: "Failed", value: "failed" },
] as const;

const DEFAULT_PAYOUT_FILTERS: PayoutListFilters = {
  page: 1,
  limit: 10,
  status: "",
  from_date: "",
  to_date: "",
};

const getStatusTone = (status: string) => {
  const normalized = status.toLowerCase();
  if (["completed", "processed", "success", "successful"].includes(normalized)) {
    return { background: "#EAF8EF", foreground: "#177245", dot: "#1E9E5A" };
  }
  if (["failed", "rejected", "cancelled"].includes(normalized)) {
    return { background: "#FDECEC", foreground: "#C13C35", dot: "#E5484D" };
  }
  return { background: "#FFF4D8", foreground: "#946200", dot: "#F5A524" };
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

const maskAccountNumber = (accountNumber: string | null | undefined) => {
  if (!accountNumber) return "Not available";
  return `•••• ${accountNumber.slice(-4)}`;
};

const StatusBadge = ({ status }: { status: string }) => {
  const tone = getStatusTone(status);
  return (
    <View style={[styles.statusBadge, { backgroundColor: tone.background }]}>
      <View style={[styles.statusDot, { backgroundColor: tone.dot }]} />
      <Text style={[styles.statusText, { color: tone.foreground }]}>
        {formatStatus(status)}
      </Text>
    </View>
  );
};

const PayoutCard = ({
  payout,
  onPress,
}: {
  payout: PayoutListItem;
  onPress: (payout: PayoutListItem) => void;
}) => (
  <Pressable
    onPress={() => onPress(payout)}
    style={({ pressed }) => [styles.payoutCard, pressed && styles.pressed]}
    accessibilityRole="button"
    accessibilityLabel={`Payout ${payout.payout_reference || payout.id}, ${formatINR(payout.amount)}`}
  >
    <View style={styles.cardTopRow}>
      <View style={styles.cardDateWrap}>
        <Ionicons name="calendar-outline" size={14} color="#7B8794" />
        <Text style={styles.cardDate}>
          {formatDate(payout.processed_at || payout.created_at)}
        </Text>
      </View>
      <StatusBadge status={payout.status} />
    </View>
    <View style={styles.payoutReferenceRow}>
      <View style={styles.payoutReferenceWrap}>
        <Text style={styles.payoutMetaLabel}>Transaction ID</Text>
        <Text style={styles.payoutReference} numberOfLines={1}>
          {payout.payout_reference ||
            payout.razorpay_payout_id ||
            `Payout #${payout.id}`}
        </Text>
      </View>
      <View style={styles.payoutAmountWrap}>
        <Text style={styles.payoutMetaLabel}>Amount</Text>
        <Text style={styles.payoutAmount}>{formatINR(payout.amount)}</Text>
      </View>
    </View>
    {payout.bank_utr_no || payout.payout_period ? (
      <View style={styles.payoutFooter}>
        <Text style={styles.payoutCaption} numberOfLines={1}>
          {payout.bank_utr_no
            ? `UTR ${payout.bank_utr_no}`
            : `Period ${payout.payout_period}`}
        </Text>
        <Ionicons name="chevron-forward" size={16} color="#98A2B3" />
      </View>
    ) : (
      <View style={styles.payoutFooter}>
        <Text style={styles.payoutCaption}>Tap for payout details</Text>
        <Ionicons name="chevron-forward" size={16} color="#98A2B3" />
      </View>
    )}
  </Pressable>
);

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value || "Not available"}</Text>
  </View>
);

const TransactionLine = ({ transaction }: { transaction: PayoutTransaction }) => (
  <View style={styles.transactionLine}>
    <View style={styles.transactionHeader}>
      <Text style={styles.transactionTitle} numberOfLines={1}>
        {transaction.order_id
          ? `Order #${transaction.order_id}`
          : transaction.type || "Order earnings"}
      </Text>
      <Text style={styles.transactionAmount}>{formatINR(transaction.amount)}</Text>
    </View>
    <Text style={styles.transactionMetaText}>
      {formatDate(transaction.created_at)}
      {transaction.description ? ` · ${transaction.description}` : ""}
    </Text>
  </View>
);

const PayoutDetailsSheet = ({
  visible,
  payout,
  details,
  loading,
  error,
  onClose,
  onRetry,
}: {
  visible: boolean;
  payout: PayoutListItem | null;
  details: PayoutDetails | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
}) => {
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  const handleDownloadInvoice = async () => {
    if (!payout || !details || generatingPdf) return;
    try {
      setGeneratingPdf(true);
      const logoDataUri = await getPayoutInvoiceLogoDataUri();
      const { uri } = await Print.printToFileAsync({
        html: generatePayoutInvoiceHtml(payout, details, logoDataUri),
      });
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert("Invoice created", `PDF saved at ${uri}`);
        return;
      }
      await Sharing.shareAsync(uri, {
        UTI: ".pdf",
        mimeType: "application/pdf",
        dialogTitle: `Payout-${payout.id}-invoice.pdf`,
      });
    } catch (pdfError) {
      Alert.alert(
        "Unable to create invoice",
        getErrorMessage(pdfError, "Please try again."),
      );
    } finally {
      setGeneratingPdf(false);
    }
  };

  const payoutData = details?.payout;
  const bank = payoutData?.bank_details;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.modalBackdrop}>
        <Pressable
          style={styles.backdropPressable}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close payout details"
        />
        <View
          style={[
            styles.detailsSheet,
            {
              maxHeight: Math.min(height * 0.92, height - insets.top - 16),
              paddingBottom: insets.bottom + 12,
            },
          ]}
        >
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <View>
              <Text style={styles.sheetTitle}>Payout details</Text>
              <Text style={styles.sheetSubtitle}>
                {payout?.payout_reference || `Payout #${payout?.id ?? ""}`}
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={12} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </View>

          {loading ? (
            <View style={styles.centerState}>
              <ActivityIndicator size="large" color="#177245" />
              <Text style={styles.stateText}>Loading payout details…</Text>
            </View>
          ) : error ? (
            <View style={styles.centerState}>
              <Text style={styles.errorTitle}>Couldn’t load details</Text>
              <Text style={styles.stateText}>{error}</Text>
              <PrimaryButton title="Try again" onPress={onRetry} />
            </View>
          ) : payout && details && payoutData ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.sheetContent}
            >
              <View style={styles.invoiceSummary}>
                <View style={styles.invoiceAmountBlock}>
                  <Text style={styles.invoiceLabel}>PAYOUT SUMMARY</Text>
                  <Text style={styles.heroAmount}>
                    {formatINR(payoutData.amount)}
                  </Text>
                </View>
                <View style={styles.invoiceSummaryMeta}>
                  <Text style={styles.invoiceStatus}>
                    {formatStatus(payoutData.status)}
                  </Text>
                  <Text style={styles.heroDate}>
                    {formatDate(payoutData.processed_at || payout.created_at)}
                  </Text>
                </View>
              </View>

              <View style={styles.invoiceSection}>
                <View style={styles.invoiceSectionHeading}>
                  <Text style={styles.invoiceSectionTitle}>PAYMENT DETAILS</Text>
                  <View style={styles.invoiceHeadingRule} />
                </View>
                <DetailRow
                  label="Reference"
                  value={
                    payoutData.payout_reference ||
                    payoutData.razorpay_payout_id ||
                    `Payout #${payoutData.id}`
                  }
                />
                {payoutData.bank_utr_no ? (
                  <DetailRow label="Bank UTR" value={payoutData.bank_utr_no} />
                ) : null}
                {payoutData.razorpay_payout_id ? (
                  <DetailRow
                    label="Razorpay ID"
                    value={payoutData.razorpay_payout_id}
                  />
                ) : null}
                {bank?.bank_name ? (
                  <DetailRow label="Bank" value={bank.bank_name} />
                ) : null}
                {bank?.account_number ? (
                  <DetailRow
                    label="Account"
                    value={maskAccountNumber(bank.account_number)}
                  />
                ) : null}
              </View>

              <View style={styles.invoiceSection}>
                <View style={styles.invoiceSectionHeading}>
                  <Text style={styles.invoiceSectionTitle}>TRANSACTIONS</Text>
                  <Text style={styles.invoiceSectionCount}>
                    {details.summary.total_transactions}
                  </Text>
                  <View style={styles.invoiceHeadingRule} />
                </View>
                {details.transactions.length ? (
                  details.transactions.map((transaction) => (
                    <TransactionLine key={transaction.id} transaction={transaction} />
                  ))
                ) : (
                  <Text style={styles.invoiceEmptyText}>
                    No transaction items are available for this payout.
                  </Text>
                )}
              </View>

              <View style={styles.invoiceSection}>
                <View style={styles.invoiceSectionHeading}>
                  <Text style={styles.invoiceSectionTitle}>SETTLEMENT</Text>
                  <View style={styles.invoiceHeadingRule} />
                </View>
                <DetailRow
                  label="Credits settled"
                  value={formatINR(details.summary.total_credit_settled)}
                />
                <DetailRow
                  label="Settlement check"
                  value={details.summary.match ? "Matched" : "Needs review"}
                />
              </View>

              {payout.failure_reason ? (
                <View style={styles.invoiceSection}>
                  <View style={styles.invoiceSectionHeading}>
                    <Text style={styles.invoiceSectionTitle}>FAILURE REASON</Text>
                    <View style={styles.invoiceHeadingRule} />
                  </View>
                  <Text style={styles.failureText}>{payout.failure_reason}</Text>
                </View>
              ) : null}

              <PrimaryButton
                fullWidth
                title={generatingPdf ? "Creating invoice…" : "Download payout invoice"}
                onPress={handleDownloadInvoice}
                disabled={generatingPdf}
              />
            </ScrollView>
          ) : null}
        </View>
      </View>
    </Modal>
  );
};

const MyPayments = () => {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [payouts, setPayouts] = useState<PayoutListItem[]>([]);
  const [totalPayouts, setTotalPayouts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [paginationError, setPaginationError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [statusFilter, setStatusFilter] = useState<
    PayoutListFilters["status"]
  >("");
  const [showFilters, setShowFilters] = useState(false);
  const [datePickerField, setDatePickerField] = useState<"from" | "to" | null>(
    null,
  );
  const [filterError, setFilterError] = useState<string | null>(null);
  const [appliedFilters, setAppliedFilters] =
    useState<PayoutListFilters>(DEFAULT_PAYOUT_FILTERS);
  const [selectedPayout, setSelectedPayout] = useState<PayoutListItem | null>(
    null,
  );
  const [details, setDetails] = useState<PayoutDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const hasLoadedRef = useRef(false);
  const detailsRequestRef = useRef(0);
  const loadingMoreRef = useRef(false);
  const payoutsRequestRef = useRef(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadPayouts = useCallback(
    async (filters: PayoutListFilters = {}, append = false) => {
      const requestId = append
        ? payoutsRequestRef.current
        : ++payoutsRequestRef.current;
      setLoading(!hasLoadedRef.current && !append);
      setRefreshing(hasLoadedRef.current && !append);
      setLoadingMore(append);
      if (append) {
        loadingMoreRef.current = true;
        setPaginationError(null);
      } else {
        loadingMoreRef.current = false;
        setLoadingMore(false);
        setListError(null);
        setPaginationError(null);
      }
      try {
        const branch = await getBranch();
        const selectedBranchId = Number(branch?.id ?? branch?.branch_id);
        if (!Number.isInteger(selectedBranchId) || selectedBranchId <= 0) {
          throw new Error(
            "No branch is selected. Select a branch and try again.",
          );
        }
        const response = await reportsApi.get_all_transactions(
          selectedBranchId,
          filters,
        );
        if (requestId !== payoutsRequestRef.current) return;
        if (!response.data.success) {
          throw new Error(response.data.message || "Unable to load payouts.");
        }
        if (!Array.isArray(response.data.data)) {
          throw new Error("The payout list response was invalid.");
        }
        setPayouts((current) =>
          append
            ? [
                ...current,
                ...response.data.data.filter(
                  (next) => !current.some((item) => item.id === next.id),
                ),
              ]
            : response.data.data,
        );
        setTotalPayouts(
          response.data.pagination?.total ?? response.data.data.length,
        );
        setCurrentPage(response.data.pagination?.page ?? filters.page ?? 1);
        setTotalPages(response.data.pagination?.totalPages ?? 1);
      } catch (error) {
        if (requestId !== payoutsRequestRef.current) return;
        const message = getErrorMessage(error, "Unable to load payouts.");
        if (append) setPaginationError(message);
        else setListError(message);
      } finally {
        if (requestId === payoutsRequestRef.current) {
          hasLoadedRef.current = true;
          setLoading(false);
          setRefreshing(false);
          setLoadingMore(false);
          loadingMoreRef.current = false;
        }
      }
    },
    [],
  );

  useEffect(() => {
    void loadPayouts(DEFAULT_PAYOUT_FILTERS);
  }, [loadPayouts]);

  const applyFilters = () => {
    if (Boolean(fromDate) !== Boolean(toDate)) {
      setFilterError(
        "Select both a start date and an end date, or clear both dates.",
      );
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (
      (fromDate && fromDate.getTime() > today.getTime()) ||
      (toDate && toDate.getTime() > today.getTime())
    ) {
      setFilterError("Payout dates cannot be in the future.");
      return false;
    }

    if (fromDate && toDate && fromDate.getTime() > toDate.getTime()) {
      setFilterError("Start date must be on or before the end date.");
      return false;
    }

    setFilterError(null);
    const filters: PayoutListFilters = {
      page: 1,
      limit: 10,
      status: statusFilter ?? "",
      from_date: toApiDate(fromDate) ?? "",
      to_date: toApiDate(toDate) ?? "",
    };
    setAppliedFilters(filters);
    void loadPayouts(filters);
    setShowFilters(false);
    return true;
  };

  const clearFilters = () => {
    setFromDate(null);
    setToDate(null);
    setStatusFilter("");
    setDatePickerField(null);
    setFilterError(null);
    const filters = DEFAULT_PAYOUT_FILTERS;
    setAppliedFilters(filters);
    void loadPayouts(filters);
    setShowFilters(false);
  };

  const loadNextPage = () => {
    if (
      loading ||
      refreshing ||
      loadingMoreRef.current ||
      currentPage >= totalPages
    ) {
      return;
    }
    loadingMoreRef.current = true;
    setPaginationError(null);
    void loadPayouts(
      { ...appliedFilters, page: currentPage + 1 },
      true,
    );
  };

  const loadDetails = useCallback(async (payout: PayoutListItem) => {
    const requestId = ++detailsRequestRef.current;
    setSelectedPayout(payout);
    setDetails(null);
    setDetailsError(null);
    setDetailsLoading(true);
    try {
      const response = await reportsApi.get_transaction_details(payout.id);
      if (!response.data.success) {
        throw new Error(response.data.message || "Unable to load payout details.");
      }
      if (
        !response.data.data?.payout ||
        !Array.isArray(response.data.data.transactions) ||
        !response.data.data.summary
      ) {
        throw new Error("The payout details response was invalid.");
      }
      if (requestId === detailsRequestRef.current) {
        setDetails(response.data.data);
      }
    } catch (error) {
      if (requestId === detailsRequestRef.current) {
        setDetailsError(
          getErrorMessage(error, "Unable to load payout details."),
        );
      }
    } finally {
      if (requestId === detailsRequestRef.current) {
        setDetailsLoading(false);
      }
    }
  }, []);

  const closeDetails = () => {
    detailsRequestRef.current += 1;
    setSelectedPayout(null);
    setDetails(null);
    setDetailsError(null);
    setDetailsLoading(false);
  };

  const hasActiveFilters = Boolean(
    appliedFilters.from_date ||
      appliedFilters.to_date ||
      appliedFilters.status,
  );
  const filterSummary = [
    appliedFilters.status ? formatStatus(appliedFilters.status) : null,
    appliedFilters.from_date || appliedFilters.to_date
      ? `${appliedFilters.from_date || "Any"} – ${appliedFilters.to_date || "Any"}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <GradientScreen>
      <CommonHeader
        title="My Payments"
        onBackPress={() => router.push("/(tabs)/profile")}
      />
      <View style={styles.filterToolbar}>
        <View style={styles.listHeading}>
          <Text style={styles.listHeadingTitle}>Payout history</Text>
          <Text style={styles.filterSummary} numberOfLines={1}>
            {totalPayouts} {totalPayouts === 1 ? "payout" : "payouts"}
            {filterSummary ? ` · ${filterSummary}` : ""}
          </Text>
        </View>
        <Pressable
          onPress={() => setShowFilters(true)}
          style={({ pressed }) => [
            styles.filterIconButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Open payout filters"
        >
          <Ionicons name="options-outline" size={20} color="#177245" />
          {hasActiveFilters ? <View style={styles.activeFilterDot} /> : null}
        </Pressable>
      </View>

      <Modal
        visible={showFilters}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowFilters(false);
          setDatePickerField(null);
          setFilterError(null);
        }}
        statusBarTranslucent
      >
        <View style={styles.filterModalBackdrop}>
          <Pressable
            style={styles.filterModalDismiss}
            onPress={() => {
              setShowFilters(false);
              setDatePickerField(null);
              setFilterError(null);
            }}
            accessibilityRole="button"
            accessibilityLabel="Close payout filters"
          />
          <View
            style={[
              styles.filterSheet,
              {
                maxHeight: Math.min(height * 0.88, height - insets.top - 16),
                paddingBottom: insets.bottom + 12,
              },
            ]}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.filterModalHeader}>
              <View>
                <Text style={styles.filterModalTitle}>Filter payouts</Text>
                <Text style={styles.filterModalSubtitle}>
                  Filter payouts by status and date range
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  setShowFilters(false);
                  setDatePickerField(null);
                  setFilterError(null);
                }}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Close filters"
              >
                <Ionicons name="close-circle" size={27} color="#98A2B3" />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.filterSheetContent}
            >
              <Text style={styles.filterLabel}>Date range</Text>
              <View style={styles.dateFields}>
                <Pressable
                  onPress={() => setDatePickerField("from")}
                  style={styles.dateField}
                  accessibilityRole="button"
                  accessibilityLabel="Select start date"
                >
                  <Text style={styles.dateFieldLabel}>From</Text>
                  <Text style={styles.dateFieldValue}>
                    {formatFilterDate(fromDate)}
                  </Text>
                </Pressable>
                <Text style={styles.dateRangeDash}>—</Text>
                <Pressable
                  onPress={() => setDatePickerField("to")}
                  style={styles.dateField}
                  accessibilityRole="button"
                  accessibilityLabel="Select end date"
                >
                  <Text style={styles.dateFieldLabel}>To</Text>
                  <Text style={styles.dateFieldValue}>
                    {formatFilterDate(toDate)}
                  </Text>
                </Pressable>
              </View>
              <Text style={styles.dateRangeHint}>
                Select both dates to filter a range. Future dates aren’t available.
              </Text>

              {datePickerField ? (
                <View style={styles.datePickerWrap}>
                  <DateTimePicker
                    value={
                      (datePickerField === "from" ? fromDate : toDate) ||
                      new Date()
                    }
                    mode="date"
                    display={Platform.OS === "ios" ? "compact" : "default"}
                    maximumDate={
                      datePickerField === "from"
                        ? toDate || new Date()
                        : new Date()
                    }
                    minimumDate={
                      datePickerField === "to"
                        ? fromDate || undefined
                        : undefined
                    }
                    onChange={(event, selectedDate) => {
                      if (event.type === "dismissed") {
                        setDatePickerField(null);
                        return;
                      }
                      if (selectedDate) {
                        const normalizedDate = new Date(selectedDate);
                        normalizedDate.setHours(0, 0, 0, 0);
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        if (normalizedDate > today) {
                          setFilterError("Payout dates cannot be in the future.");
                        } else {
                          if (datePickerField === "from") {
                            setFromDate(normalizedDate);
                          } else {
                            setToDate(normalizedDate);
                          }
                          setFilterError(null);
                        }
                      }
                      if (Platform.OS !== "ios") setDatePickerField(null);
                    }}
                  />
                  {Platform.OS === "ios" ? (
                    <Pressable
                      onPress={() => setDatePickerField(null)}
                      style={styles.dateDoneButton}
                    >
                      <Text style={styles.dateDoneText}>Done</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}

              <Text style={styles.filterLabel}>Status</Text>
              <View style={styles.statusFilters}>
                {PAYOUT_STATUS_FILTERS.map((item) => {
                  const active = statusFilter === item.value;
                  return (
                    <Pressable
                      key={item.label}
                      onPress={() => setStatusFilter(item.value)}
                      style={[
                        styles.statusFilter,
                        active && styles.statusFilterActive,
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                    >
                      <Text
                        style={[
                          styles.statusFilterText,
                          active && styles.statusFilterTextActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {filterError ? (
                <Text style={styles.filterError}>{filterError}</Text>
              ) : null}
            </ScrollView>

            <View style={styles.filterActions}>
              <Pressable
                onPress={clearFilters}
                style={styles.clearFiltersButton}
              >
                <Text style={styles.clearFiltersText}>Clear</Text>
              </Pressable>
              <Pressable
                onPress={applyFilters}
                style={styles.applyFiltersButton}
                accessibilityRole="button"
              >
                <Text style={styles.applyFiltersText}>Apply filters</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="#177245" />
          <Text style={styles.stateText}>Loading payouts…</Text>
        </View>
      ) : listError ? (
        <View style={styles.centerState}>
          <Text style={styles.errorTitle}>Couldn’t load payouts</Text>
          <Text style={styles.stateText}>{listError}</Text>
          <PrimaryButton
            title="Try again"
            onPress={() => void loadPayouts(appliedFilters)}
          />
        </View>
      ) : (
        <FlatList
          data={payouts}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <PayoutCard payout={item} onPress={loadDetails} />
          )}
          onEndReached={loadNextPage}
          onEndReachedThreshold={0.5}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: Math.max(insets.bottom, 16) + 24 },
            payouts.length === 0 && styles.emptyListContent,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadPayouts(appliedFilters)}
              tintColor="#177245"
              colors={["#177245"]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No payouts yet</Text>
              <Text style={styles.emptySubtitle}>
                Completed and pending payouts for this branch will appear here.
              </Text>
            </View>
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator
                style={styles.listFooter}
                color="#177245"
                size="small"
              />
            ) : paginationError ? (
              <Pressable
                onPress={loadNextPage}
                style={styles.listFooterError}
                accessibilityRole="button"
              >
                <Text style={styles.paginationErrorText}>
                  {paginationError} Tap to retry.
                </Text>
              </Pressable>
            ) : null
          }
        />
      )}

      <PayoutDetailsSheet
        visible={Boolean(selectedPayout)}
        payout={selectedPayout}
        details={details}
        loading={detailsLoading}
        error={detailsError}
        onClose={closeDetails}
        onRetry={() => {
          if (selectedPayout) void loadDetails(selectedPayout);
        }}
      />
    </GradientScreen>
  );
};

export default MyPayments;

const styles = StyleSheet.create({
  filterToolbar: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 10,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  listHeading: {
    flex: 1,
    gap: 3,
  },
  listHeadingTitle: {
    color: "#101828",
    fontSize: fs(17),
    fontWeight: "800",
  },
  filterSummary: {
    color: "#667085",
    fontSize: fs(12),
  },
  filterIconButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D8E9DD",
    backgroundColor: "#FFFFFF",
  },
  activeFilterDot: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: "#E5484D",
  },
  filterModalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(16, 24, 40, 0.48)",
  },
  filterModalDismiss: {
    ...StyleSheet.absoluteFillObject,
  },
  filterSheet: {
    flexShrink: 1,
    paddingTop: 12,
    paddingHorizontal: 18,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    backgroundColor: "#FFFFFF",
  },
  filterModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 14,
  },
  filterModalTitle: {
    color: "#101828",
    fontSize: fs(19),
    fontWeight: "800",
  },
  filterModalSubtitle: {
    marginTop: 3,
    color: "#667085",
    fontSize: fs(12),
  },
  filterSheetContent: {
    paddingBottom: 12,
  },
  filterLabel: {
    marginTop: 12,
    marginBottom: 7,
    color: "#667085",
    fontSize: fs(11),
    fontWeight: "700",
  },
  dateFields: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dateField: {
    flex: 1,
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E3E8EE",
    backgroundColor: "#FAFBFC",
  },
  dateFieldLabel: {
    marginBottom: 3,
    color: "#98A2B3",
    fontSize: fs(10),
    fontWeight: "600",
  },
  dateFieldValue: {
    color: "#344054",
    fontSize: fs(12),
    fontWeight: "700",
  },
  dateRangeDash: {
    color: "#98A2B3",
    fontSize: fs(14),
  },
  dateRangeHint: {
    marginTop: 6,
    color: "#7B8794",
    fontSize: fs(10),
    lineHeight: lh(15),
  },
  datePickerWrap: {
    alignItems: "flex-end",
    marginTop: 8,
  },
  dateDoneButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dateDoneText: {
    color: "#177245",
    fontSize: fs(13),
    fontWeight: "700",
  },
  statusFilters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  statusFilter: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E3E8EE",
    backgroundColor: "#FAFBFC",
  },
  statusFilterActive: {
    borderColor: "#B8DDBF",
    backgroundColor: "#EAF8EF",
  },
  statusFilterText: {
    color: "#667085",
    fontSize: fs(11),
    fontWeight: "600",
  },
  statusFilterTextActive: {
    color: "#177245",
  },
  filterError: {
    marginTop: 8,
    color: "#C13C35",
    fontSize: fs(12),
  },
  filterActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#EEF1F4",
  },
  clearFiltersButton: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#F2F4F7",
  },
  clearFiltersText: {
    color: "#475467",
    fontSize: fs(12),
    fontWeight: "700",
  },
  applyFiltersButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#177245",
  },
  applyFiltersText: {
    color: "#FFFFFF",
    fontSize: fs(12),
    fontWeight: "700",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 2,
    paddingBottom: 32,
  },
  listFooter: {
    paddingVertical: 16,
  },
  listFooterError: {
    alignItems: "center",
    paddingVertical: 14,
  },
  paginationErrorText: {
    color: "#C13C35",
    fontSize: fs(12),
    textAlign: "center",
  },
  emptyListContent: {
    flexGrow: 1,
  },
  payoutCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: "#E9EDF2",
    marginBottom: 9,
  },
  pressed: {
    opacity: 0.82,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
  },
  cardDateWrap: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 7,
  },
  statusText: {
    fontSize: fs(10),
    fontWeight: "700",
  },
  cardDate: {
    flexShrink: 1,
    color: "#667085",
    fontSize: fs(11),
    fontWeight: "600",
  },
  payoutReferenceRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
    paddingBottom: 10,
  },
  payoutReferenceWrap: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  payoutAmountWrap: {
    alignItems: "flex-end",
    gap: 3,
  },
  payoutMetaLabel: {
    color: "#98A2B3",
    fontSize: fs(10),
    fontWeight: "600",
  },
  payoutReference: {
    color: "#344054",
    fontSize: fs(12),
    fontWeight: "700",
  },
  payoutAmount: {
    color: "#177245",
    fontSize: fs(17),
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  payoutFooter: {
    minHeight: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#EEF1F4",
  },
  payoutCaption: {
    color: "#7B8794",
    fontSize: fs(10),
    flex: 1,
  },
  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    gap: 12,
  },
  stateText: {
    color: "#667085",
    fontSize: fs(14),
    textAlign: "center",
    lineHeight: lh(20),
  },
  errorTitle: {
    color: "#101828",
    fontSize: fs(17),
    fontWeight: "800",
    textAlign: "center",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    marginTop: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E9EDF2",
  },
  emptyTitle: {
    color: "#111827",
    fontSize: fs(16),
    fontWeight: "800",
    marginBottom: 6,
  },
  emptySubtitle: {
    color: "#667085",
    fontSize: fs(13),
    textAlign: "center",
    lineHeight: lh(19),
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(16, 24, 40, 0.48)",
  },
  backdropPressable: {
    ...StyleSheet.absoluteFillObject,
  },
  detailsSheet: {
    flexShrink: 1,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  sheetHandle: {
    width: 42,
    height: 5,
    alignSelf: "center",
    borderRadius: 3,
    backgroundColor: "#D0D5DD",
    marginBottom: 14,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E4E7EC",
  },
  sheetTitle: {
    color: "#101828",
    fontSize: fs(20),
    fontWeight: "800",
  },
  sheetSubtitle: {
    color: "#667085",
    fontSize: fs(12),
    marginTop: 3,
  },
  closeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#EAEEF1",
  },
  closeButtonText: {
    color: "#344054",
    fontSize: fs(12),
    fontWeight: "700",
  },
  sheetContent: {
    paddingBottom: 20,
  },
  invoiceSummary: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#D9DEE5",
  },
  invoiceAmountBlock: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },
  invoiceLabel: {
    color: "#667085",
    fontSize: fs(10),
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  invoiceStatus: {
    color: "#177245",
    fontSize: fs(12),
    fontWeight: "700",
    textAlign: "right",
  },
  invoiceSummaryMeta: {
    flexShrink: 1,
    alignItems: "flex-end",
    gap: 5,
  },
  heroAmount: {
    color: "#101828",
    fontSize: fs(24),
    fontWeight: "800",
  },
  heroDate: {
    color: "#667085",
    fontSize: fs(10),
    textAlign: "right",
  },
  invoiceSection: {
    paddingTop: 15,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#D9DEE5",
  },
  invoiceSectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  invoiceSectionTitle: {
    color: "#344054",
    fontSize: fs(10),
    fontWeight: "700",
    letterSpacing: 0.7,
  },
  invoiceSectionCount: {
    color: "#667085",
    fontSize: fs(10),
    fontWeight: "600",
  },
  invoiceHeadingRule: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#D9DEE5",
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 7,
  },
  detailLabel: {
    flex: 1,
    color: "#667085",
    fontSize: fs(12),
    lineHeight: lh(16),
  },
  detailValue: {
    flex: 1.4,
    flexShrink: 1,
    color: "#344054",
    fontSize: fs(12),
    fontWeight: "700",
    textAlign: "right",
    lineHeight: lh(16),
  },
  transactionLine: {
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#EEF1F4",
  },
  transactionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginBottom: 4,
  },
  transactionTitle: {
    flex: 1,
    color: "#101828",
    fontSize: fs(12),
    fontWeight: "700",
  },
  transactionAmount: {
    color: "#101828",
    fontSize: fs(12),
    fontWeight: "800",
  },
  transactionMetaText: {
    color: "#667085",
    fontSize: fs(10),
    lineHeight: lh(15),
    flexShrink: 1,
  },
  invoiceEmptyText: {
    color: "#667085",
    fontSize: fs(10),
    paddingVertical: 8,
  },
  failureText: {
    color: "#A23434",
    fontSize: fs(12),
    lineHeight: lh(16),
    paddingVertical: 6,
  },
});
