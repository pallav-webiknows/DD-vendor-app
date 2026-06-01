import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { router } from "expo-router";
import { PrimaryButton } from "@/components/common/primaryButton";
import CommonDropdown from "@/components/common/TimeDropDown";
import { Spacing } from "@/theme";
type Option = {
  label: string;
  value: string;
};
export const TIME_RANGES: Option[] = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Fortnight", value: "fortnight" },
  { label: "Monthly", value: "monthly" },
  { label: "Quarterly", value: "quarterly" },
  { label: "6 Months", value: "6months" },
  { label: "Yearly", value: "yearly" },
];

const MyPayments = () => {
  const [selected, setSelected] = useState("Daily");
  const [open, setOpen] = useState(false);
  const [timeline, setTimeline] = useState<Option | null>(null);
  const paymentDetails = [
    { label: "Management charge", value: "₹200" },
    { label: "Government charges", value: "₹56" },
    { label: "Delivery charges", value: "₹200" },
    { label: "Packaging fees", value: "₹30" },
    { label: "Service fees", value: "₹150" },
    { label: "Sales tax", value: "₹40" },
    { label: "Discount applied", value: "-₹30" },
    { label: "Payment method", value: "Credit Card" },
  ];

  return (
    <GradientScreen>
      <CommonHeader
        title="My payments"
        onBackPress={() => router.push("/(tabs)/profile")}
      />
      <View style={styles.topControlsRow}>
        <View style={{ flex: 1 }}>
          <CommonDropdown
            label="Timeline"
            value={timeline}
            options={TIME_RANGES}
            onSelect={(item) => {
              setTimeline(item);
            }}
          />
        </View>
      </View>

      {/* PAYMENT CARD */}
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Today's Payment</Text>
          </View>

          <View style={styles.rowBetween}>
            <Text style={styles.time}>11:59 AM</Text>
            <Text style={styles.date}>19 Feb 2025</Text>
          </View>

          <Text style={styles.subtitle}>Payment Including All The Taxes</Text>

          <Text style={styles.totalOrders}>
            Total Order Placed :{" "}
            <Text style={{ fontWeight: "700" }}>6,500</Text>
          </Text>

          <View style={styles.divider} />

          {/* TOTAL */}
          <View style={styles.rowBetween}>
            <Text style={styles.payable}>Customer Payable</Text>
            <Text style={styles.amount}>₹7,500</Text>
          </View>

          <View style={styles.rowBetween}>
            <Text style={styles.subtotal}>Sub Total</Text>
            <Text style={styles.subtotal}>₹6,020</Text>
          </View>

          {/* DETAILS */}
          {paymentDetails.map((item, index) => (
            <View key={index} style={styles.detailRow}>
              <Text style={styles.detailLabel}>• {item.label}</Text>
              <Text style={styles.detailValue}>{item.value}</Text>
            </View>
          ))}

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>• Customer support</Text>
            <Text style={styles.detailValue}>support@example.com</Text>
          </View>

          <TouchableOpacity>
            <Text style={styles.switchText}>Switch Payment Duration</Text>
          </TouchableOpacity>

          <PrimaryButton
            fullWidth
            onPress={() => ""}
            title="Download Invoice"
          />
        </View>
      </ScrollView>
    </GradientScreen>
  );
};

export default MyPayments;

const styles = StyleSheet.create({
  timelineWrapper: {
    paddingHorizontal: 20,
    marginTop: -15,
  },
  topControlsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: Spacing.sm,
  },

  card: {
    backgroundColor: "white",
    margin: 20,
    borderRadius: 8,
    padding: 16,
    elevation: 3,
  },

  badge: {
    backgroundColor: "#e6f4ea",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 10,
  },

  badgeText: {
    color: "#2f855a",
    fontWeight: "600",
    fontSize: 12,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  time: {
    fontSize: 16,
    fontWeight: "600",
  },

  date: {
    fontSize: 16,
    fontWeight: "600",
  },

  subtitle: {
    color: "#666",
    marginBottom: 6,
  },

  totalOrders: {
    marginBottom: 10,
    color: "#444",
  },

  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 10,
  },

  payable: {
    fontSize: 18,
    fontWeight: "600",
  },

  amount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2f855a",
  },

  subtotal: {
    fontSize: 16,
    marginBottom: 10,
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 4,
  },

  detailLabel: {
    color: "#555",
  },

  detailValue: {
    color: "#333",
    fontWeight: "500",
  },

  switchText: {
    color: "#2f855a",
    textAlign: "center",
    marginTop: 15,
    marginBottom: 20,
  },

  downloadBtn: {
    backgroundColor: "#4CAF50",
    paddingVertical: 14,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },

  downloadText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});
