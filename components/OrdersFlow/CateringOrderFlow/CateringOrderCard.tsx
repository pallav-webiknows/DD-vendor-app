import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Modal, TouchableOpacity, Linking } from "react-native";
import VegIcon from "@/assets/svg/veg.svg";
import NonVegIcon from "@/assets/svg/non-veg.svg";
import CateringOrderStatusFooter from "./CateringOrderFooter";
import { Colors, fontStyle, Typography } from "@/theme";
import { fs, lh } from "@/utils/scale";

const STATUS_STYLES = {
  pending: { bg: "#fff7ed", text: "#f97316" },
  preparing: { bg: "#fef3c7", text: "#d97706" },
  ready: { bg: "#ecfeff", text: "#0891b2" },
  picked_up: { bg: "#f3e8ff", text: "#7c3aed" },
  delivered: { bg: "#ecfdf5", text: "#16a34a" },
};
const CateringOrderCard = ({ order, branchDetails }) => {
  const [selectedDish, setSelectedDish] = useState(null);
  const customerNumber = order.contactNo || "+91 9876543210";

  return (
    <View style={styles.card}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.time}>{order.time}</Text>
          <Text style={styles.customer}>
            By <Text style={styles.highlight}>{order.customer}</Text> for{" "}
            <Text style={styles.highlight}>{order.eventName}</Text>
          </Text>
        </View>

        {/* RIGHT SIDE */}
        <View style={{ alignItems: "flex-end" }}>
          <View
            style={[
              styles.statusChip,
              {
                backgroundColor: STATUS_STYLES[order.status]?.bg || "#f3f4f6",
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: STATUS_STYLES[order.status]?.text || "#6b7280" },
              ]}
            >
              {order.status.replace("_", " ")}
            </Text>
          </View>

          <Text style={styles.orderId}>ID #{order.orderId}</Text>
        </View>
      </View>
      <View style={styles.divider} />

      {/* DISHES */}
      {order.dishes.map((dish: any) => (
        <View key={dish.id} style={styles.dishBlock}>
          <View style={styles.foodType}>
            {dish.type === "veg" ? <VegIcon /> : <NonVegIcon />}
            <Text style={styles.foodLabel}>
              {dish.type === "veg" ? "Veg" : "Non-Veg"}
            </Text>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.dishText}>{dish.name}</Text>
              <Text style={styles.dishSub}>
                {dish.qty} plates • ₹{dish.pricePerPlate}/plate
              </Text>
            </View>

            <Text style={styles.price}>₹{dish.price}</Text>
          </View>
          <Pressable onPress={() => setSelectedDish(dish)}>
            <Text style={styles.viewMenu}>View menu</Text>
          </Pressable>


          {dish.wantSample && (
            <View style={styles.sampleRow}>
              <Text style={styles.sampleText}>
                Food Sample Requested
              </Text>

              <TouchableOpacity
                onPress={() => Linking.openURL(`tel:${customerNumber}`)}
              >
                <Text style={styles.callNow}>
                  Call Now
                </Text>
              </TouchableOpacity>

              <Text style={styles.sampleAmount}>
                ₹{dish?.pricePerPlate}
              </Text>
            </View>
          )}

        </View>


      ))}



      {/* Food Instruction */}
      <View style={styles.deliveryBox}>
        <View style={styles.deliveryRow}>
          <Text style={styles.deliveryLabel}>Delivery Date</Text>
          <Text style={styles.deliveryValue}>{order.deliveryDate}</Text>
        </View>

        <View style={styles.deliveryRow}>
          <Text style={styles.deliveryLabel}>Delivery Time</Text>
          <Text style={styles.deliveryValue}>{order.deliveryTime}</Text>
        </View>
        <View >
          <Text style={styles.deliveryLabel}>Delivery Address:</Text>
          <Text style={styles.deliveryValue}>{order.eventFullAddress}</Text>
        </View>
      </View>

      {order?.instruction && (
        <View style={styles.deliveryBox}>
          <View style={styles.deliveryRow}>
            <Text style={styles.deliveryLabel}>Food Instruction</Text>
            <Text style={styles.deliveryValue}>{order.instruction}</Text>
          </View>
        </View>
      )}
      <View style={styles.paymentBox}>
        {order.afterDelivery === 0 ? (
          /* ================= FULL PAID ================= */
          <View style={styles.fullPaidRow}>
            <Text style={styles.fullPaidText}>Paid in Full</Text>
            <Text style={styles.totalPaid}>₹{order.advance.amount}</Text>
          </View>
        ) : (
          /* ================= PARTIAL ================= */
          <>
            <View style={styles.paymentRow}>
              <Text style={styles.label}>Advance</Text>

              <View style={styles.paidBadge}>
                <Text style={styles.paidText}>
                  {order.advance.paid ? "Paid" : "Pending"}
                </Text>
              </View>

              <Text style={styles.bold}>₹{order.advance.amount}</Text>
            </View>

            <View style={styles.paymentRow}>
              <Text style={styles.label}>After Delivery</Text>
              <Text style={styles.remainingAmount}>₹{order.afterDelivery}</Text>
            </View>
          </>
        )}
      </View>
      <View style={styles.totalRowCard}>
        <Text style={styles.totalLabelCard}>Total</Text>
        <Text style={styles.totalValueCard}>₹{order.totalAmount}</Text>
      </View>
      {/* FOOTER */}
      <CateringOrderStatusFooter
        branchId={branchDetails?.id}
        status={order.status}
        orderId={order.orderId}
        eventId={order.eventId}
        orderData={order}
      />
      {/* MODAL */}
      <ViewMenuModal
        visible={!!selectedDish}
        onClose={() => setSelectedDish(null)}
        dish={selectedDish}
      />
    </View>
  );
};

export default CateringOrderCard;

const ViewMenuModal = ({ visible, onClose, dish }) => {
  if (!dish) return null;

  const total = dish.items?.reduce((sum, i) => sum + i.total, 0) || 0;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* CLOSE */}
          <Pressable onPress={onClose} style={styles.close}>
            <Text style={{ fontSize: fs(16) }}>✕</Text>
          </Pressable>

          {/* HEADER */}
          <View style={styles.headerBlock}>
            <Text style={styles.title}>{dish.name}</Text>
            <Text style={styles.subtitle}>
              {dish.qty} plates • ₹{dish.pricePerPlate}/plate
            </Text>
          </View>

          {/* TABLE HEADER */}
          <View style={styles.tableHeader}>
            <Text style={styles.colName}>Item</Text>
            <Text style={styles.colQty}>Qty</Text>
            <Text style={styles.colPrice}>Total</Text>
          </View>

          {/* ITEMS */}
          {dish.items?.map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <View style={styles.itemLeft}>
                <Text style={styles.itemName}>{item.name}</Text>

                {item.isExtra && <Text style={styles.extraTag}>Extra</Text>}
              </View>

              <Text style={styles.colQty}>
                {item.qty} × ₹{item.price}
              </Text>

              <Text style={styles.colPrice}>₹{item.total}</Text>
            </View>
          ))}
          {/* TOTAL */}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{total}</Text>
          </View>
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

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  time: {
    fontSize: fs(13),
    fontWeight: "600",
  },

  customer: {
    fontSize: fs(12),
    color: "#6b7280",
    marginTop: 2,
  },

  orderId: {
    fontWeight: "600",
  },

  dishBlock: {
    marginBottom: 10,
  },

  foodType: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },

  foodLabel: {
    marginLeft: 6,
    fontSize: fs(12),
    color: "#374151",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  dishText: {
    fontSize: fs(14),
    fontWeight: "600",
  },

  price: {
    fontSize: fs(14),
  },

  viewMenu: {
    color: Colors.darkGreen,
    fontSize: Typography.tiny,
    marginTop: 6,
    textDecorationLine: "underline",
  },

  info: {
    fontSize: fs(12),
    marginTop: 4,
    color: "#6b7280",
  },

  bold: {
    fontWeight: "600",
    color: "#111827",
  },

  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    alignItems: "center",
  },

  label: {
    fontSize: fs(12),
    color: Colors.textDark,
    fontFamily: fontStyle.regular,
  },

  paidBadge: {
    backgroundColor: "#ecfff2",
    paddingHorizontal: 8,
    paddingVertical: 1,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: Colors.primary,
  },

  paidText: {
    color: Colors.darkGreen,
    fontFamily: fontStyle.regular,
    fontSize: Typography.tiny,
  },

  actions: {
    flexDirection: "row",
    marginTop: 12,
  },

  reject: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginRight: 8,
  },

  accept: {
    flex: 1,
    backgroundColor: "#d1fae5",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  /* MODAL */
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  modal: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
  },

  close: {
    alignSelf: "flex-end",
  },

  item: {
    fontSize: fs(14),
    marginVertical: 2,
  },

  itemQty: {
    fontSize: fs(12),
    color: "#6b7280",
  },

  itemTotal: {
    fontSize: fs(14),
    fontWeight: "600",
  },
  headerBlock: {
    marginBottom: 14,
  },

  title: {
    fontSize: fs(16),
    fontWeight: "700",
    color: "#111827",
  },

  subtitle: {
    fontSize: fs(12),
    color: "#6b7280",
    marginTop: 2,
  },

  /* TABLE */
  tableHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 8,
  },

  colName: {
    flex: 1,
    fontSize: fs(12),
    color: "#6b7280",
  },

  colQty: {
    width: 90,
    fontSize: fs(12),
    color: "#6b7280",
    textAlign: "right",
  },

  colPrice: {
    width: 70,
    fontSize: fs(12),
    color: "#6b7280",
    textAlign: "right",
  },

  /* ITEM */
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 12,
  },

  itemLeft: {
    flex: 1,
  },

  itemName: {
    fontSize: fs(14),
    color: "#111827",
  },

  extraTag: {
    fontSize: fs(10),
    color: "#22c55e",
    marginTop: 2,
  },

  /* DIVIDER */
  divider: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 12,
  },

  /* TOTAL */
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderStyle: "dashed",
    borderTopWidth: 1,
    paddingTop: 10,
    borderColor: Colors.gray200,
  },

  totalLabel: {
    fontSize: fs(14),
    fontWeight: "600",
  },

  totalValue: {
    fontSize: fs(15),
    fontWeight: "700",
    color: "#111827",
  },
  totalRowCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 10,
    borderStyle: "dashed",
    borderTopWidth: 1,
    borderColor: Colors.gray200,
  },

  totalLabelCard: {
    fontSize: fs(13),
    color: "#6b7280",
  },

  totalValueCard: {
    fontSize: fs(16),
    fontWeight: "700",
  },
  paymentBox: {
    marginTop: 10,
    padding: 10,
    backgroundColor: "#f9fafb",
    borderRadius: 10,
  },
  deliveryBox: {
    marginTop: 10,
    padding: 12,
    backgroundColor: "#f9fafb",
    borderRadius: 12,
  },

  deliveryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  deliveryLabel: {
    fontSize: fs(12),
    color: "#6b7280",
  },

  deliveryValue: {
    fontSize: fs(13),
    fontWeight: "600",
    color: "#111827",
  },
  dishSub: {
    fontSize: fs(11),
    color: "#6b7280",
    marginTop: 2,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 4,
  },

  statusText: {
    fontSize: fs(11),
    fontWeight: "600",
    textTransform: "capitalize",
  },

  highlight: {
    color: "#16a34a",
    fontWeight: "600",
  },
  fullPaidRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  fullPaidText: {
    fontSize: fs(13),
    color: "#16a34a",
    fontWeight: "600",
  },

  totalPaid: {
    fontSize: fs(15),
    fontWeight: "700",
    color: "#16a34a",
  },

  remainingAmount: {
    fontSize: fs(14),
    fontWeight: "600",
    color: "#f97316",
  },
  sampleRow: {
    marginTop: 14,
    paddingVertical: 10,
    borderBottomWidth:0.5,
    borderColor:Colors.gray200,
    flexDirection: "row",
    alignItems: "center",
  },

  sampleText: {
    fontSize: fs(13),
    color: "#4B5563",
    fontWeight: "500",
  },

  callNow: {
    marginLeft: 8,
    fontSize: fs(13),
    color: "#65A30D",
    fontWeight: "700",
    textDecorationLine: "underline",
  },

  sampleAmount: {
    marginLeft: "auto",
    fontSize: fs(14),
    color:Colors.textDark,
    textDecorationLine:"underline"
  },


  value: {
    fontSize: fs(15),
    color: "#111827",
    fontWeight: "500",
    lineHeight: lh(22),
  },
});
