import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { Colors, fontStyle, Typography } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import ConfirmModal from "@/components/ui/ConfirmModel";
import { vendorOrderApi } from "@/api/orderFlow";
import { tiffinApi } from "@/api/tiffin.api";
import Toast from "react-native-toast-message";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
const TiffinOrderCard = ({ order, onRefresh }) => {
  const [showMenu, setShowMenu] = useState(false);

  const [actionType, setActionType] = useState<"pause" | "resume" | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const [pauseReason, setPauseReason] = useState("");
  const [pauseTillDate, setPauseTillDate] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const resetState = () => {
    setActionType(null);
    setSelectedOrderId(null);
    setPauseReason("");
    setPauseTillDate("");
    setSelectedDate(null);
  };
  const displayDate = selectedDate
    ? selectedDate.toLocaleDateString("en-IN")
    : "";
  console.log(order);
  const today = new Date();
  const selected = new Date(pauseTillDate);

  if (selected < today) {
    Toast.show({
      type: "error",
      text1: "Please select a date in the future",
    });
    return;
  }
  const handleConfirm = async () => {
    if (!selectedOrderId) return;

    try {
      if (actionType === "pause") {
        if (!pauseReason.trim()) {
          alert("Please enter reason");
          return;
        }

        if (!pauseTillDate.trim()) {
          alert("Please enter pause till date");
          return;
        }

        setLoading(true);

        const res = await tiffinApi.pauseSubscription({
          tiffin_order_id: selectedOrderId,
          pause_reason: pauseReason,
          pause_end_date: pauseTillDate,
        });
        Toast.show({
          type: "success",
          text1: `${res?.data.message}`,
        });
      }

      if (actionType === "resume") {
        setLoading(true);

        const res = await tiffinApi.resumeSubscription({
          tiffin_order_id: selectedOrderId,
        });
        Toast.show({
          type: "success",
          text1: `${res?.data.message}`,
        });
      }
      onRefresh?.();
    } catch (e) {
      console.log("Action failed", e.message);
      alert("Something went wrong");
    } finally {
      setLoading(false);
      resetState();
    }
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() =>
        router.push({
          pathname: "/(tiffinOrders)/tiffin-details-screen",
          params: {
            orderId: order.orderId,
          },
        })
      }
    >
      {/* TOP */}
      <View style={styles.topRow}>
        {order.days && (
          <View style={styles.daysBadge}>
            <Text style={styles.daysText}>{order.days} DAYS</Text>
          </View>
        )}

        {/* STATUS ACTION */}
        {order.status === "active" && (
          <TouchableOpacity
            onPress={() => {
              setSelectedOrderId(order?.orderId);
              setActionType("pause");
            }}
          >
            <Text style={styles.pauseText}>
              <Ionicons
                name="pause-circle-outline"
                size={16}
                color={Colors.brandRed}
              />{" "}
              Pause Order
            </Text>
          </TouchableOpacity>
        )}

        {order.status === "paused" && (
          <TouchableOpacity
            onPress={() => {
              setSelectedOrderId(order?.orderId);
              setActionType("resume");
            }}
          >
            <Text style={[styles.pauseText, { color: "#16a34a" }]}>
              ▶ Restart Order
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>{order.name}</Text>
        <Text style={styles.orderId}>ID: {order.orderId}</Text>
      </View>

      {/* DATE */}
      <View style={styles.rowBetween}>
        <Text style={styles.subText}>
          {order.startDate} • {order.endDate}
        </Text>
        <Text style={styles.subText}>{order.time}</Text>
      </View>

      {/* ACTION */}
      <View style={styles.rowBetween}>
        <View style={styles.row}>
          <Pressable onPress={() => setShowMenu(true)}>
            <Text style={styles.viewMenu}>View Menu</Text>
          </Pressable>

          <View style={styles.typeChip}>
            <Text style={styles.typeText}>{order.mealType}</Text>
          </View>
        </View>

        <Text style={styles.price}>
          ₹{order.price} <Text style={styles.small}>for {order.people}</Text>
        </Text>
      </View>

      {/* DIVIDER */}
      <View style={styles.divider} />

      {/* FOOTER */}
      <View style={styles.rowBetween}>
        <Text style={styles.footerText}>
          Ordered By <Text style={styles.highlight}>{order.customer}</Text>
        </Text>

        <Text style={styles.total}>₹{order.totalAmount}</Text>
      </View>

      {/* MENU MODAL */}
      <TiffinMenuModal
        visible={showMenu}
        onClose={() => setShowMenu(false)}
        menu={order.menu}
        title={order.name}
        mealType={order.mealType}
      />

      {/* RESUME MODAL */}
      {actionType === "resume" ? (
        <ConfirmModal
          visible={true}
          title="Restart Order"
          description="Do you want to resume this order?"
          confirmText={loading ? "Processing..." : "Restart"}
          cancelText="Cancel"
          confirmColor="#16a34a"
          onCancel={resetState}
          onConfirm={handleConfirm}
        />
      ) : actionType === "pause" ? (
        <Modal transparent animationType="fade">
          <View style={styles.overlay}>
            <View style={styles.pauseModal}>
              {/* TITLE */}
              <Text style={styles.pauseTitle}>
                Pause Order for{" "}
                <Text style={styles.customerName}>{order?.customer}</Text>
              </Text>

              {/* REASON */}
              <Text style={styles.label}>Reason for Pausing the Order</Text>
              <TextInput
                placeholder="Enter reason"
                value={pauseReason}
                onChangeText={setPauseReason}
                style={styles.inputBox}
              />

              {/* DATE */}
              <Text style={styles.label}>Pause till Date</Text>
              <Pressable
                style={styles.dateInput}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={{ color: displayDate ? "#111" : "#9ca3af" }}>
                  {displayDate || "Select date"}
                </Text>

                <Ionicons name="calendar-outline" size={18} color="#6b7280" />
              </Pressable>

              {/* ACTION BUTTONS */}
              <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.cancelBtn} onPress={resetState}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.pauseBtn}
                  onPress={handleConfirm}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.pauseTextBtn}>Pause</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate || new Date()}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={(event, date) => {
            setShowDatePicker(false);

            if (date) {
              setSelectedDate(date);

              // ✅ API format
              const apiDate = date.toISOString().split("T")[0];
              setPauseTillDate(apiDate);
            }
          }}
        />
      )}
    </TouchableOpacity>
  );
};

export default TiffinOrderCard;

/* ================= MENU MODAL ================= */

const TiffinMenuModal = ({ visible, onClose, menu, title, mealType }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (!menu) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>

            <View style={styles.typeChip}>
              <Text style={styles.typeText}>{mealType}</Text>
            </View>
          </View>

          {menu.map((section, index) => (
            <View key={index} style={styles.section}>
              <Pressable
                style={styles.sectionHeader}
                onPress={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <Text style={styles.sectionTitle}>• {section.title}</Text>

                {section.items?.length > 0 && (
                  <Text style={styles.arrow}>
                    {openIndex === index ? "▲" : "▼"}
                  </Text>
                )}
              </Pressable>

              {openIndex === index && section.items?.length > 0 && (
                <View style={styles.itemsContainer}>
                  {section.items.map((item, i) => (
                    <View key={i} style={styles.itemRow}>
                      <Text style={styles.itemName}>{item.name}</Text>

                      {item.day && (
                        <Text style={styles.itemDay}>{item.day}</Text>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))}

          <Pressable style={styles.okButton} onPress={onClose}>
            <Text style={styles.okText}>Okay</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginVertical: 10,
    elevation: 4,
    gap: 10,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  daysBadge: {
    backgroundColor: "#fde68a",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  daysText: {
    fontSize: 11,
    fontWeight: "600",
  },
  pauseText: {
    color: "#ef4444",
    fontSize: 14,
    fontFamily: fontStyle.regular,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
  },
  orderId: {
    fontSize: Typography.small,
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
    textDecorationLine: "underline",
  },
  subText: {
    fontSize: 12,
    color: "#6b7280",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  viewMenu: {
    color: Colors.darkGreen,
    fontSize: Typography.tiny,
    textDecorationLine: "underline",
  },
  typeChip: {
    backgroundColor: Colors.green300,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 10,
  },
  typeText: {
    color: Colors.darkGreen,
    fontSize: 11,
  },
  price: {
    fontSize: 14,
    fontWeight: "600",
  },
  small: {
    fontSize: 11,
    color: "#6b7280",
    fontFamily: fontStyle.regular,
  },
  divider: {
    height: 1,
    marginVertical: 8,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#dfdfdf",
  },
  footerText: {
    fontSize: Typography.small,
    color: "#6b7280",
  },
  highlight: {
    color: Colors.primary,
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    textTransform: "capitalize",
  },
  total: {
    fontSize: 14,
    fontWeight: "700",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: "88%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  section: {
    marginVertical: 6,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 14,
  },
  arrow: {
    fontSize: 12,
    color: "#6b7280",
  },
  itemsContainer: {
    marginTop: 6,
    paddingLeft: 10,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 4,
  },
  itemName: {
    fontSize: 13,
  },
  itemDay: {
    fontSize: 12,
    color: "#6b7280",
  },
  okButton: {
    marginTop: 16,
    backgroundColor: "#22c55e",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  okText: {
    color: "#fff",
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    padding: 10,
    marginVertical: 8,
  },

  pauseModal: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
  },

  pauseTitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 8,
    fontFamily: fontStyle.regular,
  },

  customerName: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  label: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 6,
    marginTop: 10,
  },

  inputBox: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#f9fafb",
  },

  dateInput: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#f9fafb",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  buttonRow: {
    flexDirection: "row",
    marginTop: 20,
    justifyContent: "space-between",
  },

  cancelBtn: {
    flex: 1,
    backgroundColor: "#e5e7eb",
    padding: 14,
    borderRadius: 12,
    marginRight: 10,
    alignItems: "center",
  },

  pauseBtn: {
    flex: 1,
    backgroundColor: "#ef4444",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  cancelText: {
    fontWeight: "600",
    color: "#111",
  },

  pauseTextBtn: {
    fontWeight: "600",
    color: "#fff",
  },
});
