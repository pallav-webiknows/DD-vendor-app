import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { AnimatedCircularProgress } from "react-native-circular-progress";
import GradientScreen from "@/components/layout/ScreenLayout";
import { Colors, fontStyle, Typography } from "@/theme";
import {
  FontAwesome6,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import { router } from "expo-router";
import CommonHeader from "@/components/common/stackHeader";
import { clearBranch } from "@/utils/storage";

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
  },{
    label:"Dine-in Setup",
    icon:"cafe-outline",
     onPress: () => router.push("/(stack)/dine-in-setup"),
   
  },

  {
    icon: "calendar-outline",
    label: "Dining Request",
    onPress: () => router.push("/(stack)/dining-request"),
  },
];

export default function MenuInsightsScreen() {
  const { width } = useWindowDimensions();

  const isSmallScreen = width < 360;

  /* ✅ PERFECT 2-COLUMN WIDTH */
  const cardWidth = (width - H_PADDING - GAP) / 2;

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

        <View style={styles.content}>
          {/* ================= INSIGHTS CARD ================= */}
          <View style={styles.insightsCard}>
            <Text style={styles.title}>Your menu score</Text>

            <Text style={styles.subtitle}>
              Top restaurants in your area score around 90%
            </Text>

            <Text style={styles.meta}>Last edited on 01/10/2004</Text>

            <View style={styles.divider} />

            <View style={styles.scoreRow}>
              <AnimatedCircularProgress
                size={isSmallScreen ? 110 : 140}
                width={isSmallScreen ? 10 : 14}
                fill={80}
                tintColor={Colors.primary}
                backgroundColor={Colors.gray300}
                rotation={0}
                lineCap="round"
              >
                {() => (
                  <View style={styles.centerLabel}>
                    <Text style={styles.scoreText}>80%</Text>
                    <Text style={styles.scoreLabel}>Score</Text>
                  </View>
                )}
              </AnimatedCircularProgress>

              <View style={styles.legend}>
                <Legend color="#7DD3FC" label="Cover photos" value="75%" />
                <Legend color="#FCA5A5" label="Descriptions" value="75%" />
                <Legend color="#FCD34D" label="Structure" value="80%" />
              </View>
            </View>
          </View>

          {/* ================= ACTION GRID ================= */}
          <View style={styles.actionGrid}>
            <ActionCard
              style={{ width: cardWidth }}
              icon={
                <MaterialIcons
                  name="assignment-add"
                  size={26}
                  color={Colors.primary}
                />
              }
              label="Add new item"
              onPressButton={() => router.push("/(stack)/addNewItem")}
            />

            <ActionCard
              style={{ width: cardWidth }}
              icon={
                <MaterialCommunityIcons
                  name="note-edit"
                  size={26}
                  color={Colors.primary}
                />
              }
              label="Edit items"
              onPressButton={() => router.push("/(stack)/edit-item")}
            />

            <ActionCard
              style={{ width: cardWidth }}
              icon={
                <MaterialCommunityIcons
                  name="shape"
                  size={26}
                  color={Colors.primary}
                />
              }
              label="Edit category"
              onPressButton={() => router.push("/(stack)/edit-category")}
            />

            <ActionCard
              style={{ width: cardWidth }}
              icon={
                <FontAwesome6
                  name="ranking-star"
                  size={26}
                  color={Colors.primary}
                />
              }
              label="Highlight items"
              onPressButton={() => router.push("/(stack)/highligh-items")}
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
    paddingTop: 20,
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
    borderRadius: CARD_RADIUS,
    paddingVertical: 20,
    alignItems: "center",
    marginBottom: GAP,
    elevation: 5,
  },

  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: Colors.primary + "15",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  actionTitle: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.body,
    color: Colors.textDark,
    textAlign: "center",
  },
});
