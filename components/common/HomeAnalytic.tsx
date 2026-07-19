import React, { useEffect, useMemo, useRef } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

type VendorType = "restaurant" | "catering" | "tiffin" | "homeChef";

type VendorCompactLiveCardProps = {
  vendorType?: VendorType;
  restaurantName?: string;
  branchId?: string;
  branchName?: string;
  isOpen?: boolean;
  onPress?: () => void;
};

type VendorCardData = {
  badge: string;
  liveOrders: string;
  todaySales: string;
  insightLabel: string;
  insightValue: string;
  insightTone: "success" | "warning" | "danger";
};

const C = {
  white: "#FFFFFF",
  text: "#0F172A",
  textSoft: "#64748B",
  textMute: "#94A3B8",
  border: "#EAEFF5",
  surface: "#F8FAFC",

  primary: "#F97316",
  primarySoft: "#FFF4ED",

  success: "#16A34A",
  successSoft: "#F0FDF4",

  warning: "#D97706",
  warningSoft: "#FFF7ED",

  danger: "#DC2626",
  dangerSoft: "#FEF2F2",
  dark: "#111827",
};

const vendorMap: Record<VendorType, VendorCardData> = {
  restaurant: {
    badge: "Restaurant",
    liveOrders: "23",
    todaySales: "₹18.4K",
    insightLabel: "Avg prep time",
    insightValue: "18 min",
    insightTone: "warning",
  },
  catering: {
    badge: "Catering",
    liveOrders: "05",
    todaySales: "₹48K",
    insightLabel: "Pending confirm",
    insightValue: "2 events",
    insightTone: "warning",
  },
  tiffin: {
    badge: "Tiffin",
    liveOrders: "198",
    todaySales: "₹92K",
    insightLabel: "On-time delivery",
    insightValue: "96%",
    insightTone: "success",
  },
  homeChef: {
    badge: "Home Chef",
    liveOrders: "37",
    todaySales: "₹11.2K",
    insightLabel: "Slots left",
    insightValue: "6 today",
    insightTone: "danger",
  },
};

export default function VendorCompactLiveCard({
  vendorType = "restaurant",
  restaurantName = "Spice Garden",
  branchId = "BR-28471",
  branchName = "Kalyan West",
  isOpen = true,
  onPress,
}: VendorCompactLiveCardProps) {
  const data = useMemo(() => vendorMap[vendorType], [vendorType]);

  const enterOpacity = useRef(new Animated.Value(0)).current;
  const enterTranslate = useRef(new Animated.Value(16)).current;
  const cardScale = useRef(new Animated.Value(1)).current;
  const pulse = useRef(new Animated.Value(0.7)).current;
  const sheen = useRef(new Animated.Value(-140)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(enterOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(enterTranslate, {
        toValue: 0,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [enterOpacity, enterTranslate]);

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.72,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [pulse]);

  useEffect(() => {
    const sheenLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(1000),
        Animated.timing(sheen, {
          toValue: 320,
          duration: 1800,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(sheen, {
          toValue: -140,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );

    sheenLoop.start();
    return () => sheenLoop.stop();
  }, [sheen]);

  const handlePressIn = () => {
    Animated.spring(cardScale, {
      toValue: 0.985,
      speed: 40,
      bounciness: 3,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(cardScale, {
      toValue: 1,
      speed: 40,
      bounciness: 3,
      useNativeDriver: true,
    }).start();
  };

  const insightBg = getInsightBg(data.insightTone);
  const insightColor = getInsightColor(data.insightTone);

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          opacity: enterOpacity,
          transform: [{ translateY: enterTranslate }, { scale: cardScale }],
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.card}
      >
        <View style={styles.glowOne} />
        <View style={styles.glowTwo} />

        <Animated.View
          pointerEvents="none"
          style={[
            styles.sheen,
            {
              transform: [{ translateX: sheen }, { rotate: "16deg" }],
            },
          ]}
        />

        <View style={styles.headerRow}>
          <View style={styles.leftHeader}>
            <View style={styles.vendorBadge}>
              <MaterialCommunityIcons
                name="silverware-fork-knife"
                size={12}
                color={C.primary}
              />
              <Text style={styles.vendorBadgeText}>{data.badge}</Text>
            </View>

            <Text style={styles.restaurantName} numberOfLines={1}>
              {restaurantName}
            </Text>

            <Text style={styles.branchText} numberOfLines={1}>
              {branchName} · {branchId}
            </Text>
          </View>

          <View
            style={[
              styles.statusChip,
              { backgroundColor: isOpen ? C.successSoft : C.dangerSoft },
            ]}
          >
            <Animated.View
              style={[
                styles.statusDot,
                {
                  backgroundColor: isOpen ? C.success : C.danger,
                  opacity: pulse,
                  transform: [{ scale: pulse }],
                },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                { color: isOpen ? C.success : C.danger },
              ]}
            >
              {isOpen ? "Live" : "Closed"}
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.primaryMetric}>
            <Text style={styles.metricValue}>{data.liveOrders}</Text>
            <Text style={styles.metricLabel}>Live orders</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.primaryMetric}>
            <Text style={[styles.metricValue, { color: C.success }]}>
              {data.todaySales}
            </Text>
            <Text style={styles.metricLabel}>Today sales</Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function getInsightBg(tone: "success" | "warning" | "danger") {
  switch (tone) {
    case "success":
      return C.successSoft;
    case "warning":
      return C.warningSoft;
    case "danger":
      return C.dangerSoft;
  }
}

function getInsightColor(tone: "success" | "warning" | "danger") {
  switch (tone) {
    case "success":
      return C.success;
    case "warning":
      return C.warning;
    case "danger":
      return C.danger;
  }
}

function getInsightIcon(
  tone: "success" | "warning" | "danger",
): keyof typeof Ionicons.glyphMap {
  switch (tone) {
    case "success":
      return "checkmark-circle";
    case "warning":
      return "time-outline";
    case "danger":
      return "warning";
  }
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 14,
  },

  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: C.successSoft,
    overflow: "hidden",
  },

  glowOne: {
    position: "absolute",
    top: -22,
    right: -10,
    width: 130,
    height: 130,
    borderRadius: 130,
    backgroundColor: "#e1ffcc",
    opacity: 0.95,
  },

  glowTwo: {
    position: "absolute",
    bottom: -45,
    left: -35,
    width: 110,
    height: 110,
    borderRadius: 110,
    backgroundColor: "#ddffc6",
    opacity: 0.9,
  },

  sheen: {
    position: "absolute",
    top: -20,
    width: 70,
    height: 220,
    backgroundColor: "rgba(255,255,255,0.18)",
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  leftHeader: {
    flex: 1,
    paddingRight: 12,
  },

  vendorBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: C.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 10,
  },

  vendorBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: C.primary,
  },

  restaurantName: {
    fontSize: 16,
    fontWeight: "900",
    color: C.text,
    marginBottom: 4,
  },

  branchText: {
    fontSize: 14,
    color: C.textSoft,
  },

  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 0.6,
    borderColor: "#c9c9c9",
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    marginRight: 6,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "800",
  },

  statsRow: {
    backgroundColor: "#f0ffdedb",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },

  primaryMetric: {
    flex: 1,
  },

  divider: {
    width: 1,
    height: 34,
    backgroundColor: C.border,
    marginHorizontal: 12,
  },

  metricValue: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: "900",
    color: C.text,
    marginBottom: 4,
    letterSpacing: -0.5,
  },

  metricLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: C.textSoft,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },

  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  insightChip: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginRight: 10,
  },

  insightValue: {
    fontSize: 13,
    fontWeight: "900",
    marginLeft: 7,
    marginRight: 6,
  },

  insightLabel: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: C.textSoft,
  },

  arrowWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
});
