import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { AnimatedCircularProgress } from "react-native-circular-progress";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors, fontStyle, Typography } from "@/theme";
import {
  FontAwesome6,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import { router } from "expo-router";
import CommonHeader from "@/components/common/stackHeader";
import { clearBranch } from "@/utils/storage";
import RatingBreakdownCard from "@/components/Reviews/RatingBreakdownCard";
import { triggerOrderAlert } from "@/service/orderEffects";

const CARD_RADIUS = 20;
const H_PADDING = 20 * 2;
const GAP = 14;

const menuItems = [
  {
    label: "Track Inventory",
    icon: "cube-outline",
    onPress: () => router.push("/(stack)/inventory"),
  },
  {
    label: "Pricing & Discount",
    icon: "pricetag-outline",
    onPress: () => router.push("/(stack)/price"),
  },
];

export default function MenuInsightsScreen() {
  const { width } = useWindowDimensions();

  const isSmallScreen = width < 360;

  /* ✅ PERFECT 2-COLUMN WIDTH */
  const cardWidth = (width - H_PADDING - GAP - 6) / 2;
  return (
    <GradientScreen>
      <View style={styles.screen}>
        <CommonHeader
          onBackPress={() => {
            clearBranch();

            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace("/home");
            }
          }}
          menuItems={menuItems as any}
        />

        <RatingBreakdownCard
          title="Your Menu Score Is Good!"
          subtitle="Top restaurants in your area have a menu score of 90%"
          date="Last updated on 01/10/2004"
          data={[
            { label: "Cover Photo", value: 95, color: "#8EC6E8" },
            { label: "Items Description", value: 85, color: "#F28C8C" },
            { label: "Menu Structure", value: 75, color: "#F2B35D" },
          ]}
        />
        <View style={styles.content}>
          {/* ================= INSIGHTS CARD ================= */}

          {/* ================= ACTION GRID ================= */}
          <View style={styles.actionGrid}>
            <ActionCard
              style={{ width: cardWidth }}
              icon={
                <MaterialIcons
                  name="menu-book"
                  size={22}
                  color={Colors.primary}
                />
              }
              label="Add Item"
              onPressButton={() => router.push("/(stack)/addNewItem")}
            />

            <ActionCard
              style={{ width: cardWidth }}
              icon={
                <Ionicons name="fast-food" size={20} color={Colors.primary} />
              }
              label="Edit Items"
              onPressButton={() => router.push("/(stack)/edit-item")}
            />

            <ActionCard
              style={{ width: cardWidth }}
              icon={
                <MaterialCommunityIcons
                  name="shape-outline"
                  size={22}
                  color={Colors.primary}
                />
              }
              label="Manage Categories"
              onPressButton={() => router.push("/(stack)/edit-category")}
            />

            <ActionCard
              style={{ width: cardWidth }}
              icon={
                <FontAwesome6
                  name="ranking-star"
                  size={20}
                  color={Colors.primary}
                />
              }
              label="Highlight Items"
              onPressButton={() => router.push("/(stack)/highligh-items")}
            />

            {/* ✅ NEW CARD 1 */}
            <ActionCard
              style={{ width: cardWidth }}
              icon={
                <MaterialCommunityIcons
                  name="silverware-fork-knife"
                  size={20}
                  color={Colors.primary}
                />
              }
              label="Dine-in Setup"
              onPressButton={() => router.push("/(stack)/dine-in-setup")}
            />

            {/* ✅ NEW CARD 2 */}
            <ActionCard
              style={{ width: cardWidth }}
              icon={
                <MaterialCommunityIcons
                  name="table-chair"
                  size={20}
                  color={Colors.primary}
                />
              }
              label="Manage Dine-in"
              onPressButton={() => router.push("/(stack)/dining-request")}
            />
          </View>
        </View>
      </View>
    </GradientScreen>
  );
}

/* ================= COMPONENTS ================= */

function ActionCard({
  icon,
  label,
  onPressButton = () => {},
  style,
}: {
  icon: React.ReactNode;
  label: string;
  onPressButton?: () => void;
  style?: any;
}) {
  return (
    <Pressable
      onPress={onPressButton}
      style={({ pressed }) => [
        styles.actionCard,
        style,
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={styles.iconWrap}>{icon}</View>
      <Text style={styles.actionTitle}>{label}</Text>
    </Pressable>
  );
}

function Legend({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
      <Text style={styles.legendValue}>{value}</Text>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  screen: { flex: 1 },

  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
  },

  insightsCard: {
    backgroundColor: Colors.textLight,
    padding: 24,
    borderRadius: CARD_RADIUS,
    marginBottom: 28,
  },

  title: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.h2,
    color: Colors.textDark,
    marginBottom: 6,
  },

  subtitle: {
    fontSize: Typography.small,
    color: Colors.gray600,
    marginBottom: 6,
  },

  meta: {
    fontSize: Typography.tiny,
    color: Colors.gray600,
  },

  divider: {
    height: 1,
    backgroundColor: Colors.gray300,
    marginVertical: 16,
  },

  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },

  centerLabel: { alignItems: "center" },

  scoreText: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.h2,
    color: Colors.textDark,
  },

  scoreLabel: {
    fontSize: Typography.tiny,
    color: Colors.gray600,
  },

  legend: { flex: 1 },

  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },

  legendText: {
    flex: 1,
    fontSize: Typography.small,
    color: Colors.textDark,
  },

  legendValue: {
    fontSize: Typography.small,
    color: Colors.textDark,
  },

  /* ✅ FIXED GRID */
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  actionCard: {
    backgroundColor: Colors.textLight,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: GAP,
    borderWidth: 1,
    borderColor: Colors.gray300 + "40",
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: Colors.lightBackground,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  actionTitle: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.tiny,
    color: Colors.textDark,
    textAlign: "center",
  },
});
