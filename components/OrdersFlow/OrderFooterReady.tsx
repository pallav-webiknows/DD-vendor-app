import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Colors, Spacing, Typography, fontStyle } from "@/theme";
import { useOrderStore } from "@/store/orderStore";
import { vendorOrderApi } from "@/api/orderFlow";
import { fs } from "@/utils/scale";

type Props = {
  preparationTime?: number;
  orderId: string;
  branchId: number;
  decisionAt?: string | null;
  createdAt?: string | null; // ✅ fallback support
};

export default function OrderFooterReady({
  preparationTime = 0,
  orderId,
  branchId,
  decisionAt,
  createdAt,
}: Props) {
  const totalSeconds = preparationTime * 60;

  // One ticking clock per card (safe)
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setNow(Date.now());
  }, [orderId, decisionAt, createdAt]);
  const startTime = useMemo(() => {
    const source = decisionAt || createdAt;

    if (!source) return null;

    return new Date(source).getTime();
  }, [decisionAt, createdAt]);

  if (!startTime) return null;

  const secondsPassed = Math.floor((now - startTime) / 1000);
  const secondsLeft = totalSeconds - secondsPassed;
  const isExceeded = secondsLeft <= 0;

  const progress = useMemo(() => {
    if (totalSeconds === 0) return 1;
    return Math.min(secondsPassed / totalSeconds, 1);
  }, [secondsPassed, totalSeconds]);

  const formatTime = (sec: number) => {
    const minutes = Math.floor(Math.abs(sec) / 60);
    const seconds = Math.abs(sec) % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const getProgressColor = () => {
    if (isExceeded) return "#ef4444";
    if (progress > 0.8) return "#f59e0b";
    return "#16a34a";
  };

  const handleMarkReady = async () => {
    try {
      useOrderStore.getState().updateStatus(orderId, "ready");
      const res = await vendorOrderApi.markVendorReady(Number(orderId));
    } catch (error) {
      console.log("Mark ready failed", error);
    }
  };

  return (
    <View style={styles.container}>
      {/* TIMER */}
      <View style={styles.timerRow}>
        <Text style={styles.label}>
          {isExceeded ? "Preparation time exceeded" : "Preparing order"}
        </Text>

        <Text style={[styles.time, isExceeded && styles.exceededTime]}>
          {isExceeded
            ? `+${formatTime(secondsPassed - totalSeconds)}`
            : formatTime(secondsLeft)}
        </Text>
      </View>

      {/* PROGRESS BAR */}
      <View style={styles.progressBackground}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${progress * 100}%`,
              backgroundColor: getProgressColor(),
            },
          ]}
        />
      </View>

      {/* BUTTON */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleMarkReady}
        style={[
          styles.button,
          isExceeded ? styles.lateButton : styles.normalButton,
        ]}
      >
        <Text style={styles.buttonText}>
          {isExceeded ? "Mark Ready (Late)" : "Mark as Ready"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },

  timerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  label: {
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },

  time: {
    fontSize: fs(18),
    fontFamily: fontStyle.semiBold,
    color: "#16a34a",
  },

  exceededTime: {
    color: "#ef4444",
  },

  progressBackground: {
    height: 6,
    backgroundColor: "#eee",
    borderRadius: 6,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 6,
  },

  button: {
    marginTop: Spacing.sm,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },

  normalButton: {
    backgroundColor: Colors.primary,
  },

  lateButton: {
    backgroundColor: "#ef4444",
  },

  buttonText: {
    color: "#fff",
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.body,
  },
});
