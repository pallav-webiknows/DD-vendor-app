import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  InputAccessoryView,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { Colors, fontStyle, Spacing, Typography } from "@/theme";
import { useDiningStore } from "@/store/diningStore";
import Toast from "react-native-toast-message";
import ConfirmModal from "@/components/ui/ConfirmModel";
import { useSmartRefresh } from "@/hooks/useSmartRefresh";
import { FloatingInput } from "@/components/common/FloatingInput";
import Divider from "@/components/common/Divider";
import ImageUploadButton from "@/components/common/ImageUploadButton";
import { fs, lh } from "@/utils/scale";

const BASE_URL = process.env.EXPO_PUBLIC_IMAGE_API_URL;

const TAB_SETUP = "setup";
const TAB_REQUESTS = "requests";

const SETUP_FILTERS = ["all", "weekday", "weekend"];
const REQUEST_FILTERS = ["booked", "accepted", "completed"];

const PAYMENT_METHODS = [
  { key: "upi", label: "UPI", icon: "phone-portrait-outline" },
  { key: "cash", label: "Cash", icon: "cash-outline" },
  { key: "card", label: "Card", icon: "card-outline" },
];

const STATUS_CONFIG = {
  booked: {
    label: "New Request",
    icon: "time-outline",
    color: "#B45309",
    background: "#FFF7E8",
  },
  accepted: {
    label: "Accepted",
    icon: "checkmark-circle-outline",
    color: Colors.primary,
    background: "#EEF9EA",
  },
  completed: {
    label: "Completed",
    icon: "checkmark-circle",
    color: Colors.primary,
    background: "#E8F6E4",
  },
};

const safeNumber = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const formatCurrency = (value) => {
  if (value === undefined || value === null || value === "") return "—";
  return `₹${safeNumber(value).toLocaleString("en-IN")}`;
};

const formatDiscount = (value) => {
  const number = safeNumber(value);
  return Number.isInteger(number) ? String(number) : number.toFixed(1);
};

const formatTime = (time) => {
  if (!time) return "Not specified";

  const parts = String(time).split(":");
  if (parts.length < 2) return String(time);

  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return String(time);
  }

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDate = (dateString) => {
  if (!dateString) return "Date unavailable";

  // Parse YYYY-MM-DD manually to avoid timezone-related date shifting.
  const raw = String(dateString).slice(0, 10);
  const parts = raw.split("-");

  if (parts.length === 3) {
    const [year, month, day] = parts;
    if (year && month && day) return `${day}-${month}-${year}`;
  }

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return String(dateString);

  return `${String(date.getDate()).padStart(2, "0")}-${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}-${date.getFullYear()}`;
};

const capitalize = (text) => {
  if (!text) return "";
  return String(text).charAt(0).toUpperCase() + String(text).slice(1);
};

const getImageUri = (url) => {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;

  const base = BASE_URL || "";
  if (!base) return url;

  return `${base.replace(/\/$/, "")}/${String(url).replace(/^\//, "")}`;
};

export default function DiningRequest() {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;

  const [activeTab, setActiveTab] = useState(TAB_SETUP);
  const [setupFilter, setSetupFilter] = useState("all");
  const [requestFilter, setRequestFilter] = useState("booked");
  const [deleteId, setDeleteId] = useState(null);
  const [bookingActionData, setBookingActionData] = useState(null);
  const [completeBooking, setCompleteBooking] = useState(null);
  const [billImage, setBillImage] = useState(null);
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [isCompleteModalVisible, setIsCompleteModalVisible] = useState(false);

  const {
    setups,
    bookings,
    loading,
    getDiningSetups,
    deleteDiningSetup,
    getDiningBookings,
    bookingAction,
    markBookingComplete,
    loading: markDone,
  } = useDiningStore();

  const fetchAllData = useCallback(async () => {
    if (activeTab === TAB_SETUP) {
      await getDiningSetups();
    } else {
      await getDiningBookings();
    }
  }, [activeTab, getDiningSetups, getDiningBookings]);

  const {
    refreshing,
    loading: refreshLoading,
    onRefresh,
  } = useSmartRefresh({
    fetchFn: fetchAllData,
  });

  const filteredSetups = useMemo(() => {
    const list = Array.isArray(setups) ? setups : [];
    if (setupFilter === "all") return list;
    return list.filter((item) => item.type === setupFilter);
  }, [setups, setupFilter]);

  const filteredBookings = useMemo(() => {
    const list = Array.isArray(bookings) ? bookings : [];
    return list.filter((item) => item.booking_status === requestFilter);
  }, [bookings, requestFilter]);

  const listData = activeTab === TAB_SETUP ? filteredSetups : filteredBookings;

  const closeModal = useCallback(() => {
    Keyboard.dismiss();
    setIsCompleteModalVisible(false);
    setCompleteBooking(null);
    setAmount("");
    setPaymentMethod("upi");
    setBillImage(null);
  }, []);

  const openCompleteModal = useCallback((booking) => {
    Keyboard.dismiss();
    setCompleteBooking(booking);
    setAmount("");
    setPaymentMethod("upi");
    setBillImage(null);
    setIsCompleteModalVisible(true);
  }, []);

  const handleSubmit = useCallback(
    async (bookingId) => {
      if (!bookingId) return;

      if (!amount) {
        Toast.show({
          type: "error",
          text1: "Enter amount",
        });
        return;
      }

      Keyboard.dismiss();

      try {
        await markBookingComplete({
          bookingId,
          bill_amount: amount,
          payment_method: paymentMethod,
          bill_image: billImage,
        });

        Toast.show({
          type: "success",
          text1: "Dine-In Completed",
        });

        closeModal();
      } catch (err) {
        Toast.show({
          type: "error",
          text1: "Something went wrong",
        });
      }
    },
    [amount, paymentMethod, billImage, markBookingComplete, closeModal],
  );

  const handleTabChange = useCallback((tab) => {
    Keyboard.dismiss();
    setActiveTab(tab);
  }, []);

  const renderItem = useCallback(
    ({ item }) =>
      activeTab === TAB_SETUP ? (
        <SetupCard item={item} compact={isCompact} onDelete={setDeleteId} />
      ) : (
        <BookingCard
          item={item}
          compact={isCompact}
          onAction={setBookingActionData}
          onComplete={openCompleteModal}
        />
      ),
    [activeTab, isCompact, openCompleteModal],
  );

  const keyExtractor = useCallback(
    (item, index) => String(item?.id ?? item?.booking_id ?? `dining-${index}`),
    [],
  );

  const emptyTitle =
    activeTab === TAB_SETUP ? "No dining setups" : "No bookings found";

  const emptySubtitle =
    activeTab === TAB_SETUP
      ? "Your dining configurations will appear here."
      : `There are no ${requestFilter} requests right now.`;

  return (
    <GradientScreen>
      <CommonHeader title="Dining Management" />

      <View style={styles.screen}>
        {/* Main tabs */}
        <View style={styles.tabWrapper}>
          <View style={styles.tabRow}>
            <MainTab
              active={activeTab === TAB_SETUP}
              icon="restaurant-outline"
              label="Your Setups"
              onPress={() => handleTabChange(TAB_SETUP)}
            />
            <MainTab
              active={activeTab === TAB_REQUESTS}
              icon="calendar-outline"
              label="Requests"
              onPress={() => handleTabChange(TAB_REQUESTS)}
            />
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filterSection}>
          {activeTab === TAB_SETUP ? (
            <SegmentControl
              values={SETUP_FILTERS}
              value={setupFilter}
              onChange={setSetupFilter}
            />
          ) : (
            <SegmentControl
              values={REQUEST_FILTERS}
              value={requestFilter}
              onChange={setRequestFilter}
            />
          )}
        </View>

        {/* Initial loading */}
        {refreshLoading && !refreshing && (
          <View style={styles.initialLoader}>
            <View style={styles.loaderCircle}>
              <ActivityIndicator size="small" color={Colors.primary} />
            </View>
            <Text style={styles.loaderText}>Loading dining data...</Text>
          </View>
        )}

        <FlatList
          data={listData}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={[
            styles.listContent,
            listData.length === 0 && styles.emptyListContent,
          ]}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={onRefresh}
          keyboardShouldPersistTaps="handled"
          removeClippedSubviews={Platform.OS === "android"}
          initialNumToRender={6}
          maxToRenderPerBatch={8}
          windowSize={7}
          updateCellsBatchingPeriod={50}
          ListEmptyComponent={
            !refreshLoading ? (
              <EmptyState
                icon={
                  activeTab === TAB_SETUP
                    ? "restaurant-outline"
                    : "calendar-clear-outline"
                }
                title={emptyTitle}
                subtitle={emptySubtitle}
              />
            ) : null
          }
        />
      </View>

      {/* Delete setup */}
      <ConfirmModal
        visible={deleteId !== null}
        title="Delete Setup?"
        description="This action cannot be undone."
        image={require("@/assets/png/remove.png")}
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor="#DC2626"
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          await deleteDiningSetup(deleteId);

          Toast.show({
            type: "success",
            text1: "Setup deleted",
          });

          onRefresh();
          setDeleteId(null);
        }}
      />

      {/* Booking action */}
      <ConfirmModal
        visible={bookingActionData !== null}
        title="Update Booking?"
        description="Are you sure you want to update this booking?"
        image={require("@/assets/png/delete_popup.png")}
        confirmText="Confirm"
        cancelText="Cancel"
        confirmColor="#16A34A"
        onCancel={() => setBookingActionData(null)}
        onConfirm={async () => {
          await bookingAction(bookingActionData?.id, bookingActionData?.action);

          Toast.show({
            type: "success",
            text1: "Booking updated",
          });

          onRefresh();
          setBookingActionData(null);
        }}
      />

      {/* Complete dine-in */}
      <CompleteDineInModal
        visible={isCompleteModalVisible}
        booking={completeBooking}
        amount={amount}
        setAmount={setAmount}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        billImage={billImage}
        setBillImage={setBillImage}
        submitting={markDone}
        onClose={closeModal}
        onSubmit={() => handleSubmit(completeBooking?.booking_id)}
      />

      {/* Keep the store variable referenced so screen behavior remains explicit. */}
      {loading && false ? null : null}
    </GradientScreen>
  );
}

/* -------------------------------------------------------------------------- */
/* Main tab                                                                    */
/* -------------------------------------------------------------------------- */

const MainTab = ({ active, label, onPress }) => (
  <TouchableOpacity
    activeOpacity={0.82}
    style={[styles.mainTab, active && styles.mainTabActive]}
    onPress={onPress}
  >
    <Text style={[styles.mainTabText, active && styles.mainTabTextActive]}>
      {label}
    </Text>
  </TouchableOpacity>
);

const SegmentControl = ({ values, value, onChange }) => (
  <View style={styles.segmentContainer}>
    {values.map((item) => {
      const active = value === item;

      return (
        <TouchableOpacity
          key={item}
          activeOpacity={0.8}
          style={[styles.segmentBtn, active && styles.segmentActive]}
          onPress={() => {
            Keyboard.dismiss();
            onChange(item);
          }}
        >
          <Text
            numberOfLines={1}
            style={[styles.segmentText, active && styles.segmentActiveText]}
          >
            {capitalize(item)}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

/* -------------------------------------------------------------------------- */
/* Setup card                                                                  */
/* -------------------------------------------------------------------------- */

const SetupCard = ({ item, compact, onDelete }) => {
  const image = getImageUri(item?.images?.[0]?.url);

  return (
    <View style={styles.setupCard}>
      <View style={styles.setupImageWrap}>
        {image ? (
          <Image
            source={{ uri: image }}
            style={styles.setupImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.setupImageFallback}>
            <Ionicons
              name="restaurant-outline"
              size={34}
              color={Colors.primary}
            />
            <Text style={styles.setupImageFallbackText}>Dining setup</Text>
          </View>
        )}

        <View style={styles.imageShade} />

        <View style={styles.discountBadge}>
          <Ionicons name="pricetag-outline" size={12} color="#166534" />
          <Text style={styles.discountText}>
            {formatDiscount(item?.discount_percentage)}% OFF
          </Text>
        </View>

        <View style={styles.setupTypeBadge}>
          <Text style={styles.setupTypeText}>
            {item?.type === "weekday" ? "Weekday" : "Weekend"}
          </Text>
        </View>
      </View>

      <View style={styles.setupContent}>
        <View style={styles.setupTitleRow}>
          <View style={styles.setupTitleWrap}>
            <Text style={styles.setupTitle} numberOfLines={1}>
              {item?.type === "weekday" ? "Weekday Dining" : "Weekend Dining"}
            </Text>

            <View style={styles.setupMetaRow}>
              <Ionicons
                name="calendar-outline"
                size={13}
                color={Colors.gray600}
              />
              <Text style={styles.daysText} numberOfLines={1}>
                {item?.days?.length
                  ? item.days.join(" • ")
                  : "Days not specified"}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.82}
            style={styles.deleteBtn}
            onPress={() => onDelete(item?.id)}
            accessibilityRole="button"
            accessibilityLabel="Delete dining setup"
          >
            <Ionicons name="trash-outline" size={17} color="#fff" />
          </TouchableOpacity>
        </View>

        <View
          style={[styles.setupInfoGrid, compact && styles.setupInfoGridCompact]}
        >
          <SetupInfo
            icon="time-outline"
            label="Time"
            value={`${formatTime(item?.start_time)} - ${formatTime(
              item?.end_time,
            )}`}
          />

          <SetupInfo
            icon="people-outline"
            label="Maximum guests"
            value={String(item?.maximun_guest_count ?? 0)}
          />
        </View>
      </View>
    </View>
  );
};

const SetupInfo = ({ icon, label, value }) => (
  <View style={styles.setupInfoItem}>
    <View style={styles.setupInfoIcon}>
      <Ionicons name={icon} size={16} color={Colors.primary} />
    </View>
    <View style={styles.setupInfoTextWrap}>
      <Text style={styles.setupInfoLabel}>{label}</Text>
      <Text style={styles.setupInfoValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  </View>
);

/* -------------------------------------------------------------------------- */
/* Booking card                                                                */
/* -------------------------------------------------------------------------- */

const BookingCard = ({ item, compact, onAction, onComplete }) => {
  const status = STATUS_CONFIG[item?.booking_status] || STATUS_CONFIG.booked;
  const isBooked = item?.booking_status === "booked";
  const isAccepted = item?.booking_status === "accepted";
  const isCompleted = item?.booking_status === "completed";

  return (
    <View
      style={[
        styles.bookingCard,
        isAccepted && styles.acceptedBookingCard,
        isCompleted && styles.completedBookingCard,
      ]}
    >
      <View style={styles.bookingTopRow}>
        <View style={styles.bookingDateSection}>
          <View style={styles.dateTextWrap}>
            <Text style={styles.bookingDate}>{formatDate(item?.date)}</Text>
            <Text style={styles.bookingDateLabel}>Booking date</Text>
          </View>
        </View>

        <View
          style={[styles.statusBadge, { backgroundColor: status.background }]}
        >
          <Ionicons name={status.icon} size={14} color={status.color} />
          <Text style={[styles.statusText, { color: status.color }]}>
            {status.label}
          </Text>
        </View>
      </View>

      <View style={styles.customerSection}>
        <View style={styles.customerIcon}>
          <Ionicons name="person-outline" size={16} color={Colors.primary} />
        </View>

        <View style={styles.customerInfo}>
          <Text style={styles.bookingIdLabel}>
            Booking ID: {item?.booking_id ?? "—"}{" "}
          </Text>
          <Text style={styles.customerName} numberOfLines={1}>
            {item?.user_name || "Guest"}
          </Text>
        </View>
      </View>

      <View style={[styles.detailGrid, compact && styles.detailGridCompact]}>
        <BookingDetail
          icon="people-outline"
          label="Guests"
          value={`${item?.guests ?? 0}`}
        />

        <BookingDetail
          icon="time-outline"
          label="Time"
          value={item?.time_slot || "Not specified"}
        />
      </View>

      <View style={styles.paymentSummary}>
        <View style={styles.paymentLeft}>
          <View style={styles.paymentIcon}>
            <Ionicons name="wallet-outline" size={18} color={Colors.primary} />
          </View>

          <View style={styles.paymentTextWrap}>
            <Text style={styles.paymentLabel}>Cover Charge</Text>
            <Text style={styles.paymentSubLabel}>Booking amount</Text>
          </View>
        </View>

        <Text style={styles.paymentAmount}>
          {formatCurrency(item?.cover_charge)}
        </Text>
      </View>

      {isBooked && (
        <View style={styles.actionButtons}>
          <ActionButton
            type="reject"
            label="Reject"
            icon="close-circle-outline"
            onPress={() =>
              onAction({
                id: item?.booking_id,
                action: "rejected",
              })
            }
          />

          <ActionButton
            type="accept"
            label="Accept"
            icon="checkmark-circle-outline"
            onPress={() =>
              onAction({
                id: item?.booking_id,
                action: "accepted",
              })
            }
          />
        </View>
      )}

      {isAccepted && (
        <TouchableOpacity
          activeOpacity={0.86}
          style={styles.completeBtn}
          onPress={() => onComplete(item)}
        >
          <View style={styles.completeIcon}>
            <Ionicons name="checkmark" size={18} color={Colors.primary} />
          </View>

          <View style={styles.completeTextContainer}>
            <Text style={styles.completeTitle}>Complete Dine-In</Text>
            <Text style={styles.completeSubtitle}>
              Add final amount & payment details
            </Text>
          </View>

          <View style={styles.completeArrow}>
            <Ionicons name="chevron-forward" size={18} color="#fff" />
          </View>
        </TouchableOpacity>
      )}

      {isCompleted && (
        <View style={styles.completedBanner}>
          <View style={styles.completedIcon}>
            <Ionicons name="checkmark" size={14} color={Colors.primary} />
          </View>

          <View style={styles.completedTextWrap}>
            <Text style={styles.completedBannerTitle}>Dine-In completed</Text>
            <Text style={styles.completedBannerText}>
              Booking has been completed successfully.
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

const BookingDetail = ({ label, value }) => (
  <View style={styles.detailItem}>
    <View style={styles.detailContent}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  </View>
);

const ActionButton = ({ type, label, icon, onPress }) => {
  const isAccept = type === "accept";

  return (
    <TouchableOpacity
      activeOpacity={0.84}
      style={[styles.actionBtn, isAccept ? styles.acceptBtn : styles.rejectBtn]}
      onPress={onPress}
    >
      <Ionicons name={icon} size={17} color="#fff" />
      <Text style={styles.btnText}>{label}</Text>
    </TouchableOpacity>
  );
};

/* -------------------------------------------------------------------------- */
/* Empty state                                                                 */
/* -------------------------------------------------------------------------- */

const EmptyState = ({ icon, title, subtitle }) => (
  <View style={styles.emptyState}>
    <View style={styles.emptyIcon}>
      <Ionicons name={icon} size={30} color={Colors.primary} />
    </View>

    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptySubtitle}>{subtitle}</Text>
  </View>
);

/* -------------------------------------------------------------------------- */
/* Complete dine-in modal                                                      */
/* -------------------------------------------------------------------------- */

const CompleteDineInModal = ({
  visible,
  booking,
  amount,
  setAmount,
  paymentMethod,
  setPaymentMethod,
  billImage,
  setBillImage,
  submitting,
  onClose,
  onSubmit,
}) => {
  const inputAccessoryId = "dining-amount-done";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.modalRoot}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => Keyboard.dismiss()}
          />

          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderText}>
                <Text style={styles.modalTitle}>Complete Dine-In</Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.modalCloseBtn}
                onPress={onClose}
              >
                <Ionicons name="close" size={20} color="#30352F" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalDivider} />

            <FlatList
              data={[{ key: "form" }]}
              keyExtractor={(item) => item.key}
              renderItem={() => (
                <View style={styles.modalContent}>
                  {booking && (
                    <View style={styles.infoBox}>
                      <View style={styles.infoMain}>
                        <Text style={styles.infoTitle}>
                          {booking?.user_name || "Guest"}
                        </Text>

                        <Text style={styles.infoSubText}>
                          Booking #{booking?.booking_id ?? "—"} •{" "}
                          {booking?.guests ?? 0} guests
                        </Text>

                        <View style={styles.infoMetaRow}>
                          <View style={styles.infoMeta}>
                            <Ionicons
                              name="calendar-outline"
                              size={12}
                              color={Colors.gray600}
                            />
                            <Text style={styles.infoMetaText}>
                              {formatDate(booking?.date)}
                            </Text>
                          </View>

                          <View style={styles.infoMeta}>
                            <Ionicons
                              name="time-outline"
                              size={12}
                              color={Colors.gray600}
                            />
                            <Text style={styles.infoMetaText}>
                              {booking?.time_slot || "Time not specified"}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  )}

                  <View style={styles.formSection}>
                    <View style={styles.sectionHeadingRow}>
                      <View>
                        <Text style={styles.sectionTitle}>
                          Final bill amount
                        </Text>
                      </View>
                    </View>

                    <View style={styles.amountInputWrap}>
                      <FloatingInput
                        value={amount}
                        onChange={setAmount}
                        label="Enter Amount"
                        type="number"
                        maxLength={7}
                        inputAccessoryViewID={inputAccessoryId}
                      />
                    </View>
                  </View>

                  <View style={styles.formSection}>
                    <View style={styles.sectionHeadingRow}>
                      <Text style={styles.sectionTitle}>Payment method</Text>
                    </View>

                    <View style={styles.paymentMethodGrid}>
                      {PAYMENT_METHODS.map((method) => {
                        const active = paymentMethod === method.key;

                        return (
                          <TouchableOpacity
                            key={method.key}
                            activeOpacity={0.82}
                            style={[
                              styles.paymentMethodBtn,
                              active && styles.paymentMethodActive,
                            ]}
                            onPress={() => {
                              Keyboard.dismiss();
                              setPaymentMethod(method.key);
                            }}
                          >
                            <Text
                              style={[
                                styles.paymentMethodText,
                                active && styles.paymentMethodTextActive,
                              ]}
                            >
                              {method.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  <Divider />

                  <View style={styles.formSection}>
                    <View style={styles.sectionHeadingRow}>
                      <View>
                        <Text style={styles.sectionTitle}>Bill attachment</Text>
                        <Text style={styles.sectionHint}>
                          Optional receipt or bill image
                        </Text>
                      </View>
                    </View>
                    <View style={styles.uploadRow}>
                      <ImageUploadButton
                        label="Upload Bill"
                        value={billImage}
                        onChange={(file) => setBillImage(file)}
                      />
                    </View>
                  </View>
                </View>
              )}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.modalScrollContent}
            />

            <View style={styles.modalFooter}>
              <TouchableOpacity
                activeOpacity={0.82}
                style={styles.cancelBtn}
                onPress={onClose}
                disabled={submitting}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.86}
                style={[
                  styles.submitBtn,
                  (!amount || submitting) && styles.submitBtnDisabled,
                ]}
                disabled={!amount || submitting}
                onPress={onSubmit}
              >
                {submitting ? (
                  <>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.submitText}>Submitting...</Text>
                  </>
                ) : (
                  <>
                    <Text style={styles.submitText}>Submit</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      {Platform.OS === "ios" && (
        <InputAccessoryView nativeID={inputAccessoryId}>
          <View style={styles.keyboardAccessory}>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => Keyboard.dismiss()}
            >
              <Text style={styles.keyboardDone}>Done</Text>
            </TouchableOpacity>
          </View>
        </InputAccessoryView>
      )}
    </Modal>
  );
};

/* -------------------------------------------------------------------------- */
/* Styles                                                                      */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },

  tabWrapper: {
    paddingHorizontal: 16,
    paddingTop: 10,
  },

  tabRow: {
    flexDirection: "row",
    backgroundColor: "#EDF3EA",
    borderRadius: 16,
    padding: 4,
    minHeight: 54,
  },

  mainTab: {
    flex: 1,
    minHeight: 46,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },

  mainTabActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 7,
    elevation: 2,
  },

  mainTabIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 7,
  },

  mainTabIconActive: {
    backgroundColor: "#EEF9EA",
  },

  mainTabText: {
    color: Colors.gray600,
    fontSize: fs(13),
    fontFamily: fontStyle.medium,
  },

  mainTabTextActive: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  filterSection: {
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 2,
  },

  segmentContainer: {
    flexDirection: "row",
    backgroundColor: "#E9F0E6",
    borderRadius: 13,
    padding: 4,
    minHeight: 46,
  },

  segmentBtn: {
    flex: 1,
    minWidth: 0,
    minHeight: 38,
    paddingHorizontal: 6,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  segmentActive: {
    backgroundColor: Colors.primary,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 1,
  },

  segmentText: {
    color: "#4B514B",
    fontSize: fs(12),
    fontFamily: fontStyle.medium,
  },

  segmentActiveText: {
    color: "#fff",
    fontFamily: fontStyle.semiBold,
  },

  listContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 32,
  },

  emptyListContent: {
    flexGrow: 1,
  },

  initialLoader: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
  },

  loaderCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#EEF9EA",
    alignItems: "center",
    justifyContent: "center",
  },

  loaderText: {
    marginTop: 8,
    color: Colors.gray600,
    fontSize: fs(12),
    fontFamily: fontStyle.regular,
  },

  /* Setup */

  setupCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    marginBottom: 15,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E7ECE4",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.055,
    shadowRadius: 9,
    elevation: 2,
  },

  setupImageWrap: {
    height: 160,
    width: "100%",
    position: "relative",
    overflow: "hidden",
    backgroundColor: "#EEF5EB",
  },

  setupImage: {
    width: "100%",
    height: "100%",
  },

  setupImageFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  setupImageFallbackText: {
    marginTop: 5,
    color: Colors.gray600,
    fontSize: fs(11),
    fontFamily: fontStyle.medium,
  },

  imageShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.08)",
  },

  discountBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF3",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },

  discountText: {
    color: "#166534",
    fontSize: fs(11),
    fontFamily: fontStyle.semiBold,
  },

  setupTypeBadge: {
    position: "absolute",
    bottom: 12,
    left: 12,
    backgroundColor: "rgba(255,255,255,0.94)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
  },

  setupTypeText: {
    color: Colors.primary,
    fontSize: fs(11),
    fontFamily: fontStyle.semiBold,
  },

  setupContent: {
    padding: 15,
  },

  setupTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  setupTitleWrap: {
    flex: 1,
    minWidth: 0,
    paddingRight: 10,
  },

  setupTitle: {
    color: Colors.textDark,
    fontSize: fs(17),
    fontFamily: fontStyle.bold,
  },

  setupMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 7,
    minWidth: 0,
  },

  daysText: {
    flex: 1,
    color: Colors.gray600,
    fontSize: fs(11),
    marginLeft: 5,
    fontFamily: fontStyle.regular,
  },

  deleteBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "#EF4444",
    alignItems: "center",
    justifyContent: "center",
  },

  setupInfoGrid: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },

  setupInfoGridCompact: {
    gap: 7,
  },

  setupInfoItem: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7FAF5",
    borderRadius: 12,
    padding: 10,
  },

  setupInfoIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },

  setupInfoTextWrap: {
    flex: 1,
    minWidth: 0,
  },

  setupInfoLabel: {
    color: Colors.gray600,
    fontSize: fs(9),
    fontFamily: fontStyle.regular,
  },

  setupInfoValue: {
    color: Colors.textDark,
    fontSize: fs(12),
    lineHeight: lh(16),
    marginTop: 2,
    fontFamily: fontStyle.semiBold,
  },

  /* Booking */

  bookingCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#E7ECE4",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.055,
    shadowRadius: 9,
    elevation: 2,
  },

  acceptedBookingCard: {
    borderColor: "#D7EED1",
  },

  completedBookingCard: {
    borderColor: "#CDE6C6",
  },

  bookingTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  bookingDateSection: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
  },

  calendarIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#EEF9EA",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  dateTextWrap: {
    flex: 1,
    minWidth: 0,
  },

  bookingDate: {
    color: Colors.textDark,
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
  },

  bookingDateLabel: {
    color: Colors.gray600,
    fontSize: fs(10),
    marginTop: 2,
    fontFamily: fontStyle.regular,
  },

  statusBadge: {
    flexShrink: 1,
    maxWidth: "48%",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },

  statusText: {
    fontSize: fs(10),
    fontFamily: fontStyle.semiBold,
  },

  bookingIdRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    paddingVertical: 10,
    paddingHorizontal: 10,
    backgroundColor: "#F8FAF7",
    borderRadius: 10,
  },

  bookingIdLeft: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
  },

  bookingIdLabel: {
    color: Colors.gray800,
    fontSize: fs(12),
    marginLeft: 6,
    fontFamily: fontStyle.regular,
    includeFontPadding: false,
  },

  bookingIdValue: {
    color: Colors.textDark,
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
  },

  customerSection: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
  },

  customerIcon: {
    width: 30,
    height: 30,
    borderRadius: 12,
    backgroundColor: "#F0F8ED",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  customerInfo: {
    flex: 1,
    minWidth: 0,
  },

  customerLabel: {
    color: Colors.gray800,
    fontSize: fs(12),
    marginBottom: 2,
    fontFamily: fontStyle.regular,
    includeFontPadding: false,
  },

  customerName: {
    color: Colors.textDark,
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
  },

  detailGrid: {
    flexDirection: "row",
    gap: 9,
    marginTop: 14,
  },

  detailGridCompact: {
    gap: 7,
  },

  detailItem: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAF7",
    borderRadius: 12,
    padding: 9,
  },

  detailIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },

  detailContent: {
    flex: 1,
    minWidth: 0,
  },

  detailLabel: {
    color: Colors.gray600,
    fontSize: fs(9),
    fontFamily: fontStyle.regular,
  },

  detailValue: {
    color: Colors.textDark,
    fontSize: fs(12),
    marginTop: 2,
    lineHeight: lh(16),
    fontFamily: fontStyle.semiBold,
  },

  paymentSummary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 13,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: "#EFF2ED",
  },

  paymentLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
  },

  paymentIcon: {
    width: 35,
    height: 35,
    borderRadius: 10,
    backgroundColor: "#EEF9EA",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 9,
  },

  paymentTextWrap: {
    flex: 1,
    minWidth: 0,
  },

  paymentLabel: {
    color: Colors.textDark,
    fontSize: fs(12),
    fontFamily: fontStyle.medium,
  },

  paymentSubLabel: {
    color: Colors.gray600,
    fontSize: fs(9),
    marginTop: 2,
    fontFamily: fontStyle.regular,
  },

  paymentAmount: {
    color: Colors.primary,
    fontSize: fs(18),
    fontFamily: fontStyle.bold,
  },

  actionButtons: {
    flexDirection: "row",
    gap: 9,
    marginTop: 15,
  },

  actionBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },

  rejectBtn: {
    backgroundColor: "#EF4444",
  },

  acceptBtn: {
    backgroundColor: "#16A34A",
  },

  btnText: {
    color: "#fff",
    fontSize: fs(13),
    fontFamily: fontStyle.semiBold,
  },

  completeBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
    minHeight: 60,
    padding: 10,
    backgroundColor: Colors.primary,
    borderRadius: 14,
  },

  completeIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  completeTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  completeTitle: {
    color: "#fff",
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
  },

  completeSubtitle: {
    color: "rgba(255,255,255,0.78)",
    fontSize: fs(10),
    marginTop: 3,
    fontFamily: fontStyle.regular,
  },

  completeArrow: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },

  completedBanner: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    padding: 11,
    backgroundColor: "#EEF9EA",
    borderRadius: 12,
  },

  completedIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: "#DDF2D7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 9,
  },

  completedTextWrap: {
    flex: 1,
    minWidth: 0,
  },

  completedBannerTitle: {
    color: Colors.primary,
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
  },

  completedBannerText: {
    color: Colors.gray600,
    fontSize: fs(9),
    marginTop: 2,
    fontFamily: fontStyle.regular,
  },

  /* Empty */

  emptyState: {
    flex: 1,
    minHeight: 260,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },

  emptyIcon: {
    width: 66,
    height: 66,
    borderRadius: 22,
    backgroundColor: "#EEF9EA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  emptyTitle: {
    color: Colors.textDark,
    fontSize: fs(16),
    fontFamily: fontStyle.semiBold,
    textAlign: "center",
  },

  emptySubtitle: {
    color: Colors.gray600,
    fontSize: fs(12),
    lineHeight: lh(18),
    marginTop: 6,
    textAlign: "center",
    fontFamily: fontStyle.regular,
  },

  /* Modal */

  modalRoot: {
    flex: 1,
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(10,18,10,0.48)",
  },

  modalSheet: {
    maxHeight: "92%",
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
    paddingTop: 8,
  },

  modalHandle: {
    alignSelf: "center",
    width: 42,
    height: 4,
    borderRadius: 99,
    backgroundColor: "#D7DDD5",
    marginBottom: 5,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 9,
    paddingBottom: 13,
  },

  modalHeaderText: {
    flex: 1,
    minWidth: 0,
  },

  modalTitle: {
    color: Colors.textDark,
    fontSize: fs(18),
    fontFamily: fontStyle.bold,
    includeFontPadding: false,
  },

  modalSubtitle: {
    color: Colors.gray600,
    fontSize: fs(10),
    marginTop: 4,
    fontFamily: fontStyle.regular,
  },

  modalCloseBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#F3F5F2",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },

  modalDivider: {
    height: 1,
    backgroundColor: "#EEF1ED",
  },

  modalScrollContent: {
    paddingHorizontal: 18,
    paddingTop: 15,
    paddingBottom: 12,
  },

  modalContent: {
    paddingBottom: 2,
  },

  infoBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.gray100,
    padding: 12,
    borderRadius: 15,
    marginBottom: 18,
  },

  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#E8F6E4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  infoMain: {
    flex: 1,
    minWidth: 0,
  },

  infoTitle: {
    color: Colors.textDark,
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
  },

  infoSubText: {
    color: Colors.gray600,
    fontSize: fs(10),
    marginTop: 3,
    fontFamily: fontStyle.regular,
  },

  infoMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 7,
  },

  infoMeta: {
    flexDirection: "row",
    alignItems: "center",
  },

  infoMetaText: {
    color: Colors.gray600,
    fontSize: fs(9),
    marginLeft: 4,
    fontFamily: fontStyle.medium,
  },

  formSection: {
    marginBottom: 18,
  },

  sectionHeadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  sectionTitle: {
    color: Colors.textDark,
    fontSize: fs(13),
    fontFamily: fontStyle.semiBold,
  },

  sectionHint: {
    color: Colors.gray600,
    fontSize: fs(10),
    marginTop: 3,
    fontFamily: fontStyle.regular,
  },

  rupeeBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "#EEF9EA",
    alignItems: "center",
    justifyContent: "center",
  },

  rupeeBadgeText: {
    color: Colors.primary,
    fontSize: fs(17),
    fontFamily: fontStyle.bold,
  },

  amountInputWrap: {
    marginTop: 1,
  },

  paymentMethodGrid: {
    flexDirection: "row",
    gap: 8,
  },

  paymentMethodBtn: {
    flex: 1,
    marginTop: 8,
    minWidth: 0,
    minHeight: 30,
    borderWidth: 1,
    borderColor: "#E3E8E0",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    position: "relative",
    paddingHorizontal: 5,
  },

  paymentMethodActive: {
    borderColor: Colors.primary,
    backgroundColor: "#F5FBF2",
  },

  paymentMethodText: {
    color: Colors.gray600,
    fontSize: fs(12),
    fontFamily: fontStyle.medium,
  },

  paymentMethodTextActive: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  uploadRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
    width: 80,
    height: 80,
  },

  uploadSuccess: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5FAF3",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "#E0EEDC",
  },

  uploadSuccessIcon: {
    width: 27,
    height: 27,
    borderRadius: 8,
    backgroundColor: "#E3F3DE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },

  uploadSuccessTextWrap: {
    flex: 1,
    minWidth: 0,
    marginRight: 6,
  },

  uploadSuccessTitle: {
    color: Colors.primary,
    fontSize: fs(10),
    fontFamily: fontStyle.semiBold,
  },

  uploadSuccessText: {
    color: Colors.gray600,
    fontSize: fs(9),
    marginTop: 2,
    fontFamily: fontStyle.regular,
  },

  uploadHintBox: {
    flex: 1,
    minWidth: 0,
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: "#F7F8F6",
    borderWidth: 1,
    borderColor: "#E9ECE7",
  },

  uploadHintText: {
    flex: 1,
    color: Colors.gray600,
    fontSize: fs(9),
    lineHeight: lh(14),
    marginLeft: 7,
    fontFamily: fontStyle.regular,
  },

  modalFooter: {
    flexDirection: "row",
    gap: 9,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 40 : 60,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#EEF1ED",
  },

  cancelBtn: {
    minHeight: 50,
    flex: 1,
    borderRadius: 13,
    backgroundColor: Colors.gray100,
    alignItems: "center",
    justifyContent: "center",
  },

  cancelText: {
    color: Colors.gray800,
    fontSize: fs(13),
    fontFamily: fontStyle.semiBold,
  },

  submitBtn: {
    flex: 1,
    minHeight: 50,
    borderRadius: 13,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },

  submitBtnDisabled: {
    opacity: 0.45,
  },

  submitText: {
    color: "#fff",
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
  },

  keyboardAccessory: {
    height: 46,
    backgroundColor: "#F6F7F5",
    borderTopWidth: 1,
    borderTopColor: "#DDE2DA",
    alignItems: "flex-end",
    justifyContent: "center",
    paddingHorizontal: 18,
  },

  keyboardDone: {
    color: Colors.primary,
    fontSize: fs(15),
    fontFamily: fontStyle.semiBold,
  },
});
