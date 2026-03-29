import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  TouchableOpacity,
} from "react-native";
import { Colors, fontStyle, Typography } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import ConfirmModal from "@/components/ui/ConfirmModel";

/* ================= CARD ================= */

const TiffinOrderCard = ({ order, branchDetails }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const handleDelete = () => {
    // Call API to delete dish using deleteId
    console.log("Deleting dish with ID:", deleteId);
    setDeleteId(null); // Close the modal after confirming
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

        {order.status === "active" && (
          <TouchableOpacity onPress={() => setDeleteId(order.id)}>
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
          <TouchableOpacity onPress={() => setDeleteId(order.id)}>
            <Text style={styles.pauseText}>Paused At {order.startDate}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* TITLE */}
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

      {/* MODAL */}
      <TiffinMenuModal
        visible={showMenu}
        onClose={() => setShowMenu(false)}
        menu={order.menu}
        title={order.name}
        mealType={order.mealType}
      />
      <ConfirmModal
        visible={deleteId !== null}
        title="Pause Order"
        image={require("@/assets/png/delete_popup.png")}
        description="Are you sure you want to pause this order?"
        confirmText="Pause"
        cancelText="Cancel"
        confirmColor="#dc2626"
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </View>
  );
};

export default TiffinOrderCard;

const TiffinMenuModal = ({ visible, onClose, menu, title, mealType }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (!menu) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* HEADER */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>

            <View style={styles.typeChip}>
              <Text style={styles.typeText}>{mealType}</Text>
            </View>
          </View>

          {/* MENU */}
          {menu.map((section, index) => (
            <View key={index} style={styles.section}>
              <Pressable
                style={styles.sectionHeader}
                onPress={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <Text style={styles.sectionTitle}>• {section.title}</Text>

                {section.items && (
                  <Text style={styles.arrow}>
                    {openIndex === index ? "▲" : "▼"}
                  </Text>
                )}
              </Pressable>

              {openIndex === index && section.items && (
                <View style={styles.itemsContainer}>
                  {section.items.map((item, i) => (
                    <View key={i} style={styles.itemRow}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={styles.itemDay}>{item.day}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))}

          {/* BUTTON */}
          <Pressable style={styles.okButton} onPress={onClose}>
            <Text style={styles.okText}>Okay</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};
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
    textAlign: "center",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: fontStyle.regular,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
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
    alignItems: "center",
    marginTop: 6,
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
    fontWeight: "600",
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

  /* MODAL */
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
    color: "#374151",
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
});
