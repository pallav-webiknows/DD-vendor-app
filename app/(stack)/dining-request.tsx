import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  Modal,
  TextInput,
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

const BASE_URL = process.env.EXPO_PUBLIC_IMAGE_API_URL;

export default function DiningRequest() {
  const [activeTab, setActiveTab] = useState("setup");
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
    if (activeTab === "setup") {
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
  const formatDiscount = (value) => {
    return Number(value) % 1 === 0 ? Number(value) : Number(value).toFixed(1);
  };

  const formatTime = (time) => {
    const [hours, minutes] = time.split(":");
    const date = new Date();
    date.setHours(hours, minutes);

    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  };
  /* ---------------- FILTERS ---------------- */
  const closeModal = () => {
    setIsCompleteModalVisible(false);
    setCompleteBooking(null);
    setAmount("");
    setPaymentMethod("upi");
    setBillImage(null);
  };

  const handleSubmit = async (bookingId) => {
    if (!bookingId) return;
    if (!amount) {
      Toast.show({
        type: "error",
        text1: "Enter amount",
      });
      return;
    }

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
  };

  const filteredSetups =
    setupFilter === "all"
      ? setups
      : setups.filter((s) => s.type === setupFilter);

  const filteredBookings = bookings.filter(
    (b) => b.booking_status === requestFilter,
  );
  const capitalize = (text) => {
    if (!text) return "";
    return text.charAt(0).toUpperCase() + text.slice(1);
  };
  /* ---------------- SETUP CARD ---------------- */

  const SetupCard = ({ item }) => {
    const image =
      item.images?.length > 0
        ? `${BASE_URL}${item.images[0].url}`
        : "https://via.placeholder.com/400";

    return (
      <View style={styles.setupCard}>
        <Image source={{ uri: image }} style={styles.setupImage} />

        <View style={styles.discountBadge}>
          <Text style={styles.discountText}>
            {formatDiscount(item.discount_percentage)}% OFF
          </Text>
        </View>

        <View style={styles.setupContentRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.setupTitle}>
              {item.type === "weekday" ? "Weekday Dining" : "Weekend Dining"}
            </Text>

            <Text style={styles.daysText}>{item.days?.join(" • ")}</Text>

            <Text style={styles.timeText}>
              {formatTime(item.start_time)} - {formatTime(item.end_time)}
            </Text>
          </View>

          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.guestText}>
              Max Guests: {item.maximun_guest_count}
            </Text>

            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => setDeleteId(item.id)}
            >
              <Ionicons name="trash-outline" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  /* ---------------- BOOKING CARD ---------------- */

  const BookingCard = ({ item }) => {
    return (
      <View style={styles.bookingCard}>
        <View style={styles.bookingHeader}>
          <Text style={styles.dateText}>{formatDate(item.date)}</Text>
          <Text style={styles.bookingId}>#{item.booking_id}</Text>
        </View>

        <View style={styles.userRow}>
          <Image
            source={{
              uri: item.image_url
                ? `${BASE_URL}${item.image_url}`
                : "https://via.placeholder.com/100",
            }}
            style={styles.avatar}
          />

          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{item.user_name}</Text>

            <Text style={styles.metaText}>
              {item.guests} guests • {item.time_slot}
            </Text>
          </View>

          <Text style={styles.price}>₹{item.cover_charge}</Text>
        </View>

        {/* booked actions */}

        {item.booking_status === "booked" && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.rejectBtn}
              onPress={() =>
                setBookingActionData({
                  id: item.booking_id,
                  action: "rejected",
                })
              }
            >
              <Text style={styles.btnText}>Reject</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.acceptBtn}
              onPress={() =>
                setBookingActionData({
                  id: item.booking_id,
                  action: "accepted",
                })
              }
            >
              <Text style={styles.btnText}>Accept</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Accepted action */}

        {item.booking_status === "accepted" && (
          <TouchableOpacity
            style={styles.completeBtn}
            onPress={() => {
              setCompleteBooking(item);
              setIsCompleteModalVisible(true);
            }}
          >
            <Text style={styles.btnText}>Mark Complete</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  /* ---------------- UI ---------------- */

  return (
    <GradientScreen>
      <CommonHeader title="Dining Management" />

      {/* Tabs */}

      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === "setup" && styles.activeTab]}
          onPress={() => setActiveTab("setup")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "setup" && styles.activeTabText,
            ]}
          >
            Your Setups
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === "requests" && styles.activeTab]}
          onPress={() => setActiveTab("requests")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "requests" && styles.activeTabText,
            ]}
          >
            Requests
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}

      {activeTab === "setup" && (
        <View style={styles.segmentContainer}>
          {["all", "weekday", "weekend"].map((f) => (
            <TouchableOpacity
              key={f}
              style={[
                styles.segmentBtn,
                setupFilter === f && styles.segmentActive,
              ]}
              onPress={() => setSetupFilter(f)}
            >
              <Text
                style={[
                  styles.segmentText,
                  setupFilter === f && styles.segmentActiveText,
                ]}
              >
                {capitalize(f)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {activeTab === "requests" && (
        <View style={styles.segmentContainer}>
          {["booked", "accepted", "completed"].map((f) => (
            <TouchableOpacity
              key={f}
              style={[
                styles.segmentBtn,
                requestFilter === f && styles.segmentActive,
              ]}
              onPress={() => setRequestFilter(f)}
            >
              <Text
                style={[
                  styles.segmentText,
                  requestFilter === f && styles.segmentActiveText,
                ]}
              >
                {capitalize(f)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {refreshLoading && !refreshing && (
        <ActivityIndicator
          size="large"
          color={Colors.primary}
          style={{ marginTop: 40 }}
        />
      )}

      <FlatList
        data={activeTab === "setup" ? filteredSetups : filteredBookings}
        keyExtractor={(item) =>
          item.id?.toString() || item.booking_id.toString()
        }
        renderItem={({ item }) =>
          activeTab === "setup" ? (
            <SetupCard item={item} />
          ) : (
            <BookingCard item={item} />
          )
        }
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={() => (
          <Text style={{ textAlign: "center", marginTop: 40 }}>
            No data available
          </Text>
        )}
      />

      {/* DELETE SETUP */}

      <ConfirmModal
        visible={deleteId !== null}
        title="Delete Setup?"
        description="This action cannot be undone."
        image={require("@/assets/png/remove.png")}
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor="#dc2626"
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

      {/* BOOKING ACTION */}

      <ConfirmModal
        visible={bookingActionData !== null}
        title="Update Booking?"
        description="Are you sure?"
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

      {/* COMPLETE DINE IN MODAL */}

      <Modal
        visible={isCompleteModalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Complete Dine-In</Text>
              <TouchableOpacity onPress={closeModal}>
                <Ionicons name="close" size={22} color="#000" />
              </TouchableOpacity>
            </View>

            {/* Booking Info */}
            {completeBooking && (
              <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                  Booking ID: #{completeBooking?.booking_id}
                </Text>
                <Text style={styles.infoSubText}>
                  {completeBooking?.user_name} • {completeBooking?.guests}{" "}
                  guests
                </Text>
              </View>
            )}

            {/* Amount */}
            <Text style={styles.label}>Amount</Text>
            <FloatingInput
              value={amount}
              onChange={setAmount}
              label="Enter Amount"
              keyboardType="numeric"
            />
            {/* Payment */}
            <Text style={styles.label}>Payment Method</Text>
            <View style={styles.paymentRow}>
              {["upi", "cash", "card"].map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.paymentBtn,
                    paymentMethod === p && styles.paymentActive,
                  ]}
                  onPress={() => setPaymentMethod(p)}
                >
                  <Text
                    style={[
                      styles.paymentText,
                      paymentMethod === p && { color: "#fff" },
                    ]}
                  >
                    {p.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Divider />
            <View style={{ marginTop: 10 }}>
              <Text style={styles.label}>Bill Details</Text>
              <View
                style={{
                  width: 100,
                  height: 100,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ImageUploadButton
                  label="Upload Bill"
                  value={billImage}
                  onChange={(file) => setBillImage(file)}
                />
              </View>
            </View>
            {billImage ? (
              <TouchableOpacity onPress={() => setBillImage(null)}>
                <Text style={{ color: Colors.primary }}>Change Image</Text>
              </TouchableOpacity>
            ) : null}
            {/* Buttons */}
            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={closeModal}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.submitBtn,
                  (!amount || loading) && { opacity: 0.5 },
                ]}
                disabled={!amount || loading}
                onPress={() => handleSubmit(completeBooking?.booking_id)}
              >
                <Text style={{ color: "#fff" }}>
                  {loading ? "Submitting..." : "Submit"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </GradientScreen>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  tabRow: {
    flexDirection: "row",
    padding: 12,
  },

  tabBtn: {
    flex: 1,
    padding: 12,
    alignItems: "center",
    borderRadius: 10,
    backgroundColor: "#eee",
    marginHorizontal: 4,
  },

  activeTab: {
    backgroundColor: Colors.primary,
  },

  tabText: {
    fontFamily: fontStyle.medium,
  },

  activeTabText: {
    color: "#fff",
  },

  segmentContainer: {
    flexDirection: "row",
    backgroundColor: "#E7EFE3",
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
  },

  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  segmentActive: {
    backgroundColor: Colors.primary,
  },

  segmentText: {
    fontSize: 14,
    color: "#444",
    fontFamily: fontStyle.medium,
  },

  segmentActiveText: {
    color: "#fff",
  },

  setupCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 2,
  },

  setupImage: {
    height: 150,
    width: "100%",
  },

  discountBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },

  discountText: {
    color: "#166534",
    fontSize: 12,
  },

  setupContentRow: {
    flexDirection: "row",
    padding: 16,
  },

  setupTitle: {
    fontSize: 16,
    fontFamily: fontStyle.bold,
  },

  daysText: {
    color: "#666",
    marginTop: 4,
  },

  timeText: {
    color: "#777",
    marginTop: 2,
  },

  guestText: {
    color: Colors.primary,
    fontSize: 13,
  },

  deleteBtn: {
    backgroundColor: "#EF4444",
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
  },

  bookingCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },

  bookingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  dateText: {
    fontFamily: fontStyle.semiBold,
  },

  bookingId: {
    color: "#777",
  },

  userRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 10,
  },

  userName: {
    fontSize: 15,
    fontFamily: fontStyle.semiBold,
  },

  metaText: {
    color: "#777",
    fontSize: 13,
  },

  price: {
    color: Colors.primary,
    fontWeight: "bold",
  },

  actionButtons: {
    flexDirection: "row",
    marginTop: 14,
  },

  rejectBtn: {
    flex: 1,
    backgroundColor: "#EF4444",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginRight: 6,
  },

  acceptBtn: {
    flex: 1,
    backgroundColor: "#16A34A",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginLeft: 6,
  },

  completeBtn: {
    backgroundColor: Colors.green800,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 14,
  },

  btnText: {
    color: "#fff",
    fontWeight: "600",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 20,
  },

  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
  },

  modalTitle: {
    fontSize: 18,
    fontFamily: fontStyle.bold,
    marginBottom: 16,
  },

  label: {
    fontSize: 14,
    fontFamily: fontStyle.regular,
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
  },

  paymentRow: {
    flexDirection: "row",
    marginBottom: 20,
  },

  paymentBtn: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    marginHorizontal: 4,
    alignItems: "center",
  },

  paymentActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  paymentText: {
    fontSize: 13,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  infoBox: {
    backgroundColor: Colors.lightBackground,
    padding: 10,
    borderRadius: 10,
    marginBottom: 16,
  },

  infoText: {
    fontFamily: fontStyle.semiBold,
    fontSize: 14,
  },

  infoSubText: {
    color: "#666",
    fontSize: 12,
    marginTop: 2,
  },

  buttonRow: {
    flexDirection: "row",
    marginTop: 20,
  },

  cancelBtn: {
    flex: 1,
    backgroundColor: "#E5E7EB",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginRight: 6,
  },

  cancelText: {
    color: "#111",
    fontWeight: "500",
  },

  submitBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginLeft: 6,
  },
});
