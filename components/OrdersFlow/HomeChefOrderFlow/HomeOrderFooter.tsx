import React from "react";

import { View, Text, StyleSheet } from "react-native";

import { fontStyle } from "@/theme";

import HomeOrderDecision from "./HomeOrderDecision";
import MarkOrderReady from "./MarkOrderReady";
import { fs } from "@/utils/scale";

type Props = {
  status?: string;

  orderId?: number;
  branchId?: number;

  orderData?: any;
};

/* ================= STATUS LABELS ================= */

const STATUS_LABELS: Record<string, string> = {
  pending: "New Order",

  preparing: "Preparing",

  ready: "Ready",

  picked_up: "Out for Delivery",

  delivered: "Delivered",

  cancelled: "Cancelled",
};

/* ================= STATUS COLORS ================= */

const STATUS_COLORS: Record<
  string,
  {
    bg: string;
    text: string;
  }
> = {
  pending: {
    bg: "#FFF4E5",
    text: "#E65100",
  },

  preparing: {
    bg: "#FEF3C7",
    text: "#D97706",
  },

  ready: {
    bg: "#E0F2FE",
    text: "#0284C7",
  },

  picked_up: {
    bg: "#F3E8FF",
    text: "#7C3AED",
  },

  delivered: {
    bg: "#ECFDF5",
    text: "#16A34A",
  },

  cancelled: {
    bg: "#FEE2E2",
    text: "#DC2626",
  },
};

export default function HomeChefOrderFooter({
  status,
  orderId,
  branchId,
  orderData,
}: Props) {
  const TODAY = new Date().toISOString().split("T")[0];

  const isToday = orderData?.delivery_date === TODAY;

  const statusConfig = STATUS_COLORS[status || "pending"];

  /* ================= RENDER ACTION ================= */

  const renderAction = () => {
    switch (status) {
      /* ================= PENDING ================= */

      case "pending":
        return (
          <HomeOrderDecision
            orderId={orderId}
            branchId={branchId}
            orderData={orderData}
          />
        );

      /* ================= PREPARING ================= */

      case "preparing":
        return (
          <MarkOrderReady
            orderId={orderId}
            branchId={branchId}
            orderData={orderData}
            buttonText="Mark Ready"
            nextStatus="ready"
          />
        );

      /* ================= READY ================= */

      case "ready":
        return (
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Waiting for Delivery Partner</Text>

            <Text style={styles.infoSub}>
              Delivery agent will pick up this order soon
            </Text>
          </View>
        );

      /* ================= PICKED UP ================= */

      case "picked_up":
        return (
          <View
            style={[
              styles.infoBox,

              {
                backgroundColor: "#F5F3FF",
              },
            ]}
          >
            <Text
              style={[
                styles.infoTitle,

                {
                  color: "#7C3AED",
                },
              ]}
            >
              Out for Delivery
            </Text>

            <Text style={styles.infoSub}>
              Delivery partner picked up the order
            </Text>
          </View>
        );

      /* ================= DELIVERED ================= */

      case "delivered":
        return (
          <View
            style={[
              styles.finalBox,

              {
                backgroundColor: "#ECFDF5",
              },
            ]}
          >
            <Text
              style={[
                styles.finalText,

                {
                  color: "#15803D",
                },
              ]}
            >
              Order Completed
            </Text>
          </View>
        );

      /* ================= CANCELLED ================= */

      case "cancelled":
        return (
          <View
            style={[
              styles.finalBox,

              {
                backgroundColor: "#FEF2F2",
              },
            ]}
          >
            <Text
              style={[
                styles.finalText,

                {
                  color: "#DC2626",
                },
              ]}
            >
              Order Cancelled
            </Text>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* ================= HEADER ================= */}

      {/* <View style={styles.header}>
      
        <View
          style={[
            styles.statusBadge,

            {
              backgroundColor: statusConfig?.bg,
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,

              {
                color: statusConfig?.text,
              },
            ]}
          >
            {STATUS_LABELS[status || "pending"]}
          </Text>
        </View>
      </View> */}

      {/* ================= FUTURE ORDER ================= */}

      {status === "pending" && !isToday && (
        <View style={styles.scheduleBox}>
          <Text style={styles.scheduleTitle}>Scheduled Order</Text>

          <Text style={styles.scheduleSub}>
            Delivery on {orderData?.delivery_date}
          </Text>
        </View>
      )}

      {/* ================= ACTION ================= */}

      {renderAction()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 18,
  },

  /* ================= HEADER ================= */

  header: {
    flexDirection: "row",

    alignItems: "center",
    justifyContent: "space-between",

    marginBottom: 14,
  },

  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,

    borderRadius: 30,
  },

  statusText: {
    fontSize: fs(11),

    fontFamily: fontStyle.semiBold,
  },

  orderId: {
    fontSize: fs(12),
    color: "#6B7280",

    fontFamily: fontStyle.medium,
  },

  /* ================= INFO BOX ================= */

  infoBox: {
    backgroundColor: "#EFF6FF",

    borderRadius: 14,

    padding: 14,
  },

  infoTitle: {
    fontSize: fs(13),
    color: "#1D4ED8",

    fontFamily: fontStyle.semiBold,
  },

  infoSub: {
    marginTop: 4,

    fontSize: fs(12),
    color: "#6B7280",

    fontFamily: fontStyle.medium,
  },

  /* ================= FINAL BOX ================= */

  finalBox: {
    borderRadius: 14,

    paddingVertical: 14,

    alignItems: "center",
  },

  finalText: {
    fontSize: fs(13),

    fontFamily: fontStyle.semiBold,
  },

  /* ================= SCHEDULE ================= */

  scheduleBox: {
    backgroundColor: "#FFF7ED",

    borderRadius: 14,

    padding: 14,

    marginBottom: 14,
  },

  scheduleTitle: {
    fontSize: fs(13),
    color: "#EA580C",

    fontFamily: fontStyle.semiBold,
  },

  scheduleSub: {
    marginTop: 4,

    fontSize: fs(12),
    color: "#6B7280",

    fontFamily: fontStyle.medium,
  },
});
