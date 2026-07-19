import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Platform,
  ScrollView,
} from "react-native";
import { Colors, fontStyle, Typography } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import ConfirmModal from "@/components/ui/ConfirmModel";
import { tiffinApi } from "@/api/tiffin.api";
import Toast from "react-native-toast-message";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";

type ActionType = "pause" | "resume" | null;

type PauseErrors = {
  pauseReason?: string;
  pauseStartDate?: string;
  pauseEndDate?: string;
};

const formatDisplayDate = (date?: Date | null) => {
  if (!date) return "";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatApiDate = (date: Date) => {
  return date.toISOString().split("T")[0];
};

const getTomorrowDate = () => {
  const now = new Date();
  return new Date(now.getTime() + 24 * 60 * 60 * 1000);
};

const hasValidDays = (days: any) => {
  if (days === null || days === undefined || days === "") return false;
  const parsed = Number(days);
  return !Number.isNaN(parsed) && parsed > 0;
};

const TiffinOrderCard = ({ order, onRefresh }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [actionType, setActionType] = useState<ActionType>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const [pauseReason, setPauseReason] = useState("");
  const [loading, setLoading] = useState(false);

  const [pauseStartDate, setPauseStartDate] = useState("");
  const [pauseEndDate, setPauseEndDate] = useState("");
  const [selectedStartDate, setSelectedStartDate] = useState<Date | null>(null);
  const [selectedEndDate, setSelectedEndDate] = useState<Date | null>(null);
  const [datePickerType, setDatePickerType] = useState<"start" | "end" | null>(
    null,
  );

  const [errors, setErrors] = useState<PauseErrors>({});

  const showDaysBadge = useMemo(() => hasValidDays(order?.days), [order?.days]);
  const showOrderAction = useMemo(() => showDaysBadge, [showDaysBadge]);
  const cardDisabled = useMemo(() => !showDaysBadge, [showDaysBadge]);

  const resetState = () => {
    setActionType(null);
    setSelectedOrderId(null);
    setPauseReason("");
    setPauseStartDate("");
    setPauseEndDate("");
    setSelectedStartDate(null);
    setSelectedEndDate(null);
    setDatePickerType(null);
    setErrors({});
    setLoading(false);
  };

  const openPauseModal = () => {
    setSelectedOrderId(order?.orderId);
    setActionType("pause");
  };

  const openResumeModal = () => {
    setSelectedOrderId(order?.orderId);
    setActionType("resume");
  };

  const handleCardPress = () => {
    if (cardDisabled) return;

    router.push({
      pathname: "/(tiffinOrders)/tiffin-details-screen",
      params: {
        orderId: order.orderId,
      },
    });
  };

  const validatePauseForm = () => {
    const newErrors: PauseErrors = {};

    if (!pauseReason.trim()) {
      newErrors.pauseReason = "Please enter a reason";
    } else if (pauseReason.trim().length < 3) {
      newErrors.pauseReason = "Reason must be at least 3 characters";
    }

    if (!pauseStartDate) {
      newErrors.pauseStartDate = "Please select start date";
    }

    if (!pauseEndDate) {
      newErrors.pauseEndDate = "Please select end date";
    }

    const minStart = getTomorrowDate();
    const start = selectedStartDate ? new Date(selectedStartDate) : null;
    const end = selectedEndDate ? new Date(selectedEndDate) : null;

    if (start && start.getTime() < minStart.getTime()) {
      newErrors.pauseStartDate =
        "Start date must be at least 24 hours from now";
    }

    if (start && end && end.getTime() < start.getTime()) {
      newErrors.pauseEndDate = "End date cannot be earlier than start date";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirm = async () => {
    if (!selectedOrderId || loading) return;

    try {
      if (actionType === "pause") {
        if (!validatePauseForm()) return;

        setLoading(true);
        const res = await tiffinApi.pauseSubscription({
          tiffin_order_id: selectedOrderId,
          pause_start_date: pauseStartDate,
          pause_end_date: pauseEndDate,
          pause_reason: pauseReason.trim(),
        });

        Toast.show({
          type: "success",
          text1: res?.data?.message || "Order paused successfully",
        });
      }

      if (actionType === "resume") {
        setLoading(true);
        const res = await tiffinApi.resumeSubscription({
          tiffin_order_id: selectedOrderId,
        });

        Toast.show({
          type: "success",
          text1: res?.data?.message || "Order resumed successfully",
        });
      }

      onRefresh?.();
      resetState();
    } catch (e: any) {
      Toast.show({
        type: "error",
        text1: e?.message || "Something went wrong",
      });
      setLoading(false);
    }
  };

  const handleDateChange = (event: any, date?: Date) => {
    const currentPickerType = datePickerType;
    setDatePickerType(null);

    if (Platform.OS === "android" && event?.type === "dismissed") return;
    if (!date || !currentPickerType) return;

    const apiDate = formatApiDate(date);

    if (currentPickerType === "start") {
      setSelectedStartDate(date);
      setPauseStartDate(apiDate);

      if (errors.pauseStartDate) {
        setErrors((prev) => ({ ...prev, pauseStartDate: undefined }));
      }

      if (selectedEndDate && selectedEndDate.getTime() < date.getTime()) {
        setSelectedEndDate(null);
        setPauseEndDate("");
      }
    }

    if (currentPickerType === "end") {
      setSelectedEndDate(date);
      setPauseEndDate(apiDate);

      if (errors.pauseEndDate) {
        setErrors((prev) => ({ ...prev, pauseEndDate: undefined }));
      }
    }
  };

  const statusColor =
    order?.status === "active"
      ? "#16a34a"
      : order?.status === "paused"
        ? "#d97706"
        : "#6b7280";

  return (
    <>
      <TouchableOpacity
        activeOpacity={cardDisabled ? 1 : 0.88}
        disabled={cardDisabled}
        onPress={handleCardPress}
        style={[
          styles.card,
          cardDisabled && styles.cardDisabled,
          order?.status === "paused" && styles.pausedCard,
        ]}
      >
        <View style={styles.topRow}>
          <View style={styles.leftTopRow}>
            {showDaysBadge ? (
              <View style={styles.daysBadge}>
                <Ionicons
                  name="calendar-clear-outline"
                  size={12}
                  color="#8a5a00"
                />
                <Text style={styles.daysText}>{order.days} DAYS</Text>
              </View>
            ) : null}

            <View
              style={[
                styles.statusChip,
                { backgroundColor: `${statusColor}15` },
              ]}
            >
              <View
                style={[styles.statusDot, { backgroundColor: statusColor }]}
              />
              <Text style={[styles.statusText, { color: statusColor }]}>
                {String(order?.status || "unknown").toUpperCase()}
              </Text>
            </View>
          </View>

          {showOrderAction && order?.status === "active" ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={openPauseModal}
              style={styles.actionBtn}
            >
              <Ionicons
                name="pause-circle-outline"
                size={16}
                color={Colors.brandRed || "#ef4444"}
              />
              <Text style={styles.pauseActionText}>Pause</Text>
            </TouchableOpacity>
          ) : null}

          {showOrderAction && order?.status === "paused" ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={openResumeModal}
              style={[styles.actionBtn, styles.resumeBtn]}
            >
              <Ionicons name="play-circle-outline" size={16} color="#16a34a" />
              <Text style={styles.resumeActionText}>Restart</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.header}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.title} numberOfLines={1}>
              {order?.name}
            </Text>
            <Text style={styles.orderId}>Order ID: {order?.orderId}</Text>
          </View>

          {order?.mealType ? (
            <View style={styles.typeChip}>
              <Text style={styles.typeText}>{order.mealType}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={15} color="#6b7280" />
            <Text style={styles.infoText}>
              {order?.startDate} • {order?.endDate}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="alarm-outline" size={15} color="#6b7280" />
            <Text style={styles.infoText}>{order?.time || "--"}</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => setShowMenu(true)}
            style={styles.menuLinkWrap}
            android_ripple={{ color: "#00000010" }}
          >
            <Ionicons
              name="restaurant-outline"
              size={15}
              color={Colors.darkGreen}
            />
            <Text style={styles.viewMenu}>View Menu</Text>
          </Pressable>

          <Text style={styles.price}>
            ₹{order?.price}{" "}
            <Text style={styles.smallText}>for {order?.people}</Text>
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.footer}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.footerLabel}>Ordered By</Text>
            <Text style={styles.customerNameText} numberOfLines={1}>
              {order?.customer}
            </Text>
          </View>

          <View style={styles.totalBlock}>
            <Text style={styles.footerLabel}>Total</Text>
            <Text style={styles.total}>₹{order?.totalAmount}</Text>
          </View>
        </View>

        {cardDisabled ? (
          <View style={styles.disabledNote}>
            <Ionicons
              name="information-circle-outline"
              size={14}
              color="#9ca3af"
            />
            <Text style={styles.disabledNoteText}>
              Details unavailable because no active subscribed days remain.
            </Text>
          </View>
        ) : null}
      </TouchableOpacity>

      <TiffinMenuModal
        visible={showMenu}
        onClose={() => setShowMenu(false)}
        menu={order?.menu}
        title={order?.name}
        mealType={order?.mealType}
      />

      {actionType === "resume" ? (
        <ConfirmModal
          visible={true}
          title="Restart Subscription"
          description="Do you want to resume this subscribed order?"
          confirmText={loading ? "Processing..." : "Restart"}
          cancelText="Cancel"
          confirmColor="#16a34a"
          onCancel={resetState}
          onConfirm={handleConfirm}
        />
      ) : null}

      {actionType === "pause" ? (
        <Modal transparent animationType="fade" visible={true}>
          <View style={styles.overlay}>
            <View style={styles.pauseModal}>
              <View style={styles.modalTopIcon}>
                <Ionicons
                  name="pause-circle"
                  size={34}
                  color={Colors.brandRed || "#ef4444"}
                />
              </View>

              <Text style={styles.pauseTitle}>
                Pause Subscription for{" "}
                <Text style={styles.customerAccent}>{order?.customer}</Text>
              </Text>

              <Text style={styles.pauseHint}>
                Select a pause period. The start date must be at least 24 hours
                from now.
              </Text>

              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 4 }}
              >
                <Text style={styles.label}>Reason</Text>
                <TextInput
                  placeholder="Enter pause reason"
                  placeholderTextColor="#9ca3af"
                  value={pauseReason}
                  onChangeText={(text) => {
                    setPauseReason(text);
                    if (errors.pauseReason) {
                      setErrors((prev) => ({
                        ...prev,
                        pauseReason: undefined,
                      }));
                    }
                  }}
                  style={[
                    styles.inputBox,
                    styles.textArea,
                    errors.pauseReason && styles.inputError,
                  ]}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
                {errors.pauseReason ? (
                  <Text style={styles.errorText}>{errors.pauseReason}</Text>
                ) : null}

                <Text style={styles.label}>Pause Start Date</Text>
                <Pressable
                  style={[
                    styles.dateInput,
                    errors.pauseStartDate && styles.inputError,
                  ]}
                  onPress={() => setDatePickerType("start")}
                >
                  <Text
                    style={[
                      styles.dateValue,
                      !selectedStartDate && styles.datePlaceholder,
                    ]}
                  >
                    {selectedStartDate
                      ? formatDisplayDate(selectedStartDate)
                      : "Select start date"}
                  </Text>
                  <Ionicons name="calendar-outline" size={18} color="#6b7280" />
                </Pressable>
                {errors.pauseStartDate ? (
                  <Text style={styles.errorText}>{errors.pauseStartDate}</Text>
                ) : null}

                <Text style={styles.label}>Pause End Date</Text>
                <Pressable
                  style={[
                    styles.dateInput,
                    errors.pauseEndDate && styles.inputError,
                  ]}
                  onPress={() => setDatePickerType("end")}
                >
                  <Text
                    style={[
                      styles.dateValue,
                      !selectedEndDate && styles.datePlaceholder,
                    ]}
                  >
                    {selectedEndDate
                      ? formatDisplayDate(selectedEndDate)
                      : "Select end date"}
                  </Text>
                  <Ionicons name="calendar-outline" size={18} color="#6b7280" />
                </Pressable>
                {errors.pauseEndDate ? (
                  <Text style={styles.errorText}>{errors.pauseEndDate}</Text>
                ) : null}
              </ScrollView>

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={resetState}
                  disabled={loading}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.pauseBtn, loading && styles.disabledBtn]}
                  onPress={handleConfirm}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.pauseTextBtn}>Pause Order</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}

      {datePickerType ? (
        <DateTimePicker
          value={
            datePickerType === "start"
              ? selectedStartDate || getTomorrowDate()
              : selectedEndDate || selectedStartDate || getTomorrowDate()
          }
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          minimumDate={
            datePickerType === "start"
              ? getTomorrowDate()
              : selectedStartDate || getTomorrowDate()
          }
          onChange={handleDateChange}
        />
      ) : null}
    </>
  );
};

export default TiffinOrderCard;

const TiffinMenuModal = ({ visible, onClose, menu, title, mealType }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!menu) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {title}
              </Text>
              <Text style={styles.modalSubtitle}>Subscribed meal menu</Text>
            </View>

            {mealType ? (
              <View style={styles.typeChip}>
                <Text style={styles.typeText}>{mealType}</Text>
              </View>
            ) : null}
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 4 }}
          >
            {menu?.length ? (
              menu.map((section, index) => {
                const isOpen = openIndex === index;

                return (
                  <View key={index} style={styles.sectionCard}>
                    <Pressable
                      style={styles.sectionHeader}
                      onPress={() => setOpenIndex(isOpen ? null : index)}
                    >
                      <Text style={styles.sectionTitle}>
                        {section?.title || `Section ${index + 1}`}
                      </Text>

                      <Ionicons
                        name={isOpen ? "chevron-up" : "chevron-down"}
                        size={18}
                        color="#6b7280"
                      />
                    </Pressable>

                    {isOpen && section?.items?.length ? (
                      <View style={styles.itemsContainer}>
                        {section.items.map((item, i) => (
                          <View key={i} style={styles.itemRow}>
                            <View style={styles.bullet} />
                            <View style={{ flex: 1 }}>
                              <Text style={styles.itemName}>
                                {item?.name || "--"}
                              </Text>
                              {item?.day ? (
                                <Text style={styles.itemDay}>{item.day}</Text>
                              ) : null}
                            </View>
                          </View>
                        ))}
                      </View>
                    ) : null}
                  </View>
                );
              })
            ) : (
              <View style={styles.emptyMenuState}>
                <Ionicons name="restaurant-outline" size={28} color="#9ca3af" />
                <Text style={styles.emptyMenuText}>No menu available</Text>
              </View>
            )}
          </ScrollView>

          <Pressable style={styles.okButton} onPress={onClose}>
            <Text style={styles.okText}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginVertical: 10,
    marginHorizontal: 2,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  pausedCard: {
    borderWidth: 1,
    borderColor: "#f3e8c7",
  },
  cardDisabled: {
    opacity: 0.72,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  leftTopRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    flex: 1,
    paddingRight: 8,
  },
  daysBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#fef3c7",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  daysText: {
    fontSize: 11,
    color: "#8a5a00",
    fontFamily: fontStyle.semiBold,
  },
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontFamily: fontStyle.semiBold,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#fef2f2",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
  },
  resumeBtn: {
    backgroundColor: "#f0fdf4",
  },
  pauseActionText: {
    color: Colors.brandRed || "#ef4444",
    fontSize: 13,
    fontFamily: fontStyle.semiBold,
  },
  resumeActionText: {
    color: "#16a34a",
    fontSize: 13,
    fontFamily: fontStyle.semiBold,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    color: "#111827",
    fontFamily: fontStyle.bold,
    marginBottom: 4,
  },
  orderId: {
    fontSize: 12,
    color: Colors.textDark,
    fontFamily: fontStyle.medium,
  },
  typeChip: {
    backgroundColor: Colors.green300,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  typeText: {
    color: Colors.darkGreen,
    fontSize: 11,
    fontFamily: fontStyle.semiBold,
  },
  infoCard: {
    backgroundColor: "#f9fafb",
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: "#6b7280",
    fontFamily: fontStyle.regular,
  },
  actionsRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  menuLinkWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 4,
  },
  viewMenu: {
    color: Colors.darkGreen,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.semiBold,
    textDecorationLine: "underline",
  },
  price: {
    fontSize: 15,
    color: "#111827",
    fontFamily: fontStyle.bold,
  },
  smallText: {
    fontSize: 11,
    color: "#6b7280",
    fontFamily: fontStyle.regular,
  },
  divider: {
    height: 1,
    marginVertical: 14,
    backgroundColor: "#eef0f2",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerLabel: {
    fontSize: 11,
    color: "#9ca3af",
    fontFamily: fontStyle.medium,
    marginBottom: 3,
  },
  customerNameText: {
    fontSize: Typography.small,
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
    textTransform: "capitalize",
  },
  totalBlock: {
    alignItems: "flex-end",
  },
  total: {
    fontSize: 16,
    color: "#111827",
    fontFamily: fontStyle.bold,
  },
  disabledNote: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#f9fafb",
    borderRadius: 10,
    padding: 10,
  },
  disabledNoteText: {
    flex: 1,
    fontSize: 11,
    color: "#9ca3af",
    fontFamily: fontStyle.medium,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(17, 24, 39, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  modal: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "82%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    color: "#111827",
    fontFamily: fontStyle.bold,
  },
  modalSubtitle: {
    marginTop: 4,
    fontSize: 12,
    color: "#6b7280",
    fontFamily: fontStyle.regular,
  },
  sectionCard: {
    backgroundColor: "#f9fafb",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    paddingRight: 8,
  },
  itemsContainer: {
    marginTop: 10,
    gap: 10,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  bullet: {
    width: 7,
    height: 7,
    borderRadius: 10,
    marginTop: 6,
    backgroundColor: Colors.primary,
  },
  itemName: {
    fontSize: 13,
    color: "#111827",
    fontFamily: fontStyle.medium,
  },
  itemDay: {
    marginTop: 2,
    fontSize: 11,
    color: "#6b7280",
    fontFamily: fontStyle.regular,
    textTransform: "capitalize",
  },
  emptyMenuState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 22,
    gap: 8,
  },
  emptyMenuText: {
    fontSize: 13,
    color: "#6b7280",
    fontFamily: fontStyle.medium,
  },
  okButton: {
    marginTop: 10,
    backgroundColor: Colors.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
  },
  okText: {
    color: "#fff",
    fontFamily: fontStyle.semiBold,
    fontSize: 14,
  },
  pauseModal: {
    width: "100%",
    maxWidth: 430,
    maxHeight: "86%",
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 20,
  },
  modalTopIcon: {
    alignItems: "center",
    marginBottom: 8,
  },
  pauseTitle: {
    fontSize: 17,
    textAlign: "center",
    marginBottom: 8,
    color: "#111827",
    fontFamily: fontStyle.semiBold,
  },
  customerAccent: {
    color: Colors.primary,
    fontFamily: fontStyle.bold,
  },
  pauseHint: {
    textAlign: "center",
    fontSize: 12,
    lineHeight: 18,
    color: "#6b7280",
    marginBottom: 14,
    fontFamily: fontStyle.regular,
  },
  label: {
    fontSize: 13,
    color: "#4b5563",
    marginBottom: 6,
    marginTop: 10,
    fontFamily: fontStyle.semiBold,
  },
  inputBox: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 14,
    padding: 12,
    backgroundColor: "#f9fafb",
    color: "#111827",
    fontFamily: fontStyle.regular,
  },
  textArea: {
    minHeight: 96,
  },
  dateInput: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 14,
    backgroundColor: "#f9fafb",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateValue: {
    fontSize: 14,
    color: "#111827",
    fontFamily: fontStyle.medium,
  },
  datePlaceholder: {
    color: "#9ca3af",
    fontFamily: fontStyle.regular,
  },
  inputError: {
    borderColor: Colors.brandRed || "#ef4444",
  },
  buttonRow: {
    flexDirection: "row",
    marginTop: 22,
    justifyContent: "space-between",
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: "#eef0f2",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  pauseBtn: {
    flex: 1,
    backgroundColor: Colors.brandRed || "#ef4444",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  disabledBtn: {
    opacity: 0.7,
  },
  cancelText: {
    color: "#111827",
    fontSize: 14,
    fontFamily: fontStyle.semiBold,
  },
  pauseTextBtn: {
    color: "#fff",
    fontSize: 14,
    fontFamily: fontStyle.semiBold,
  },
  errorText: {
    marginTop: 6,
    fontSize: 12,
    color: Colors.brandRed || "#ef4444",
    fontFamily: fontStyle.medium,
  },
});
