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
      console.log("Action failed", e);
      alert("Something went wrong");
    } finally {
      setLoading(false);
      resetState();
    }
  };

  return (
    <View style={styles.card}>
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
              setSelectedOrderId(order.id);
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
              setSelectedOrderId(order.id);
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
        /* PAUSE MODAL */
        <Modal transparent animationType="fade">
          <View style={styles.overlay}>
            <View style={styles.modal}>
              <Text style={styles.modalTitle}>Pause Order</Text>

              <TextInput
                placeholder="Enter reason"
                value={pauseReason}
                onChangeText={setPauseReason}
                style={styles.input}
              />

              <Pressable onPress={() => setShowDatePicker(true)}>
                <TextInput
                  placeholder="Pause till date"
                  value={displayDate}
                  editable={false}
                  style={styles.input}
                />
              </Pressable>
              <View style={styles.rowBetween}>
                <TouchableOpacity onPress={resetState}>
                  <Text>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleConfirm}>
                  {loading ? (
                    <ActivityIndicator color={Colors.brandRed} />
                  ) : (
                    <Text style={{ color: Colors.brandRed }}>Pause</Text>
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
    </View>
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
    fontSize: 12,
    color: "#6b7280",
  },
  subText: {
    fontSize: 12,
    color: "#6b7280",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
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
    backgroundColor: "#16a34a",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 10,
  },
  typeText: {
    color: "#fff",
    fontSize: 11,
  },
  price: {
    fontSize: 14,
    fontWeight: "600",
  },
  small: {
    fontSize: 11,
    color: "#6b7280",
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 12,
  },
  footerText: {
    fontSize: 12,
    color: "#6b7280",
  },
  highlight: {
    color: "#16a34a",
    fontWeight: "600",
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
});
