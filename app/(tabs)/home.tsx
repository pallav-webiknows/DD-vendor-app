import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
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

const CARD_RADIUS = 20;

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
  const [menuVisible, setMenuVisible] = useState(false);

  return (
    <GradientScreen>
      <View style={styles.screen}>
        <CommonHeader menuItems={menuItems as any} />
        {/* CONTENT */}
        <View style={styles.content}>
          {/* INSIGHTS CARD */}
          <View style={styles.insightsCard}>
            <Text style={styles.title}>Your menu score</Text>
            <Text style={styles.subtitle}>
              Top restaurants in your area score around 90%
            </Text>
            <Text style={styles.meta}>Last edited on 01/10/2004</Text>

            <View style={styles.divider} />

            <View style={styles.scoreRow}>
              <AnimatedCircularProgress
                size={140}
                width={14}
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

          {/* ACTION GRID */}
          <View style={styles.actionGrid}>
            <ActionCard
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

        {/* POPOVER MENU */}
        <Modal
          visible={menuVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setMenuVisible(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setMenuVisible(false)}
          >
            <View style={styles.menuPopover}>
              <MenuItem
                icon="cube-outline"
                label="Track Inventory"
                onPress={() => {
                  setMenuVisible(false);
                  router.push("/(stack)/inventory");
                }}
              />

              <MenuItem
                icon="pricetag-outline"
                label="Pricing & Discount"
                onPress={() => {
                  setMenuVisible(false);
                  router.push("/(stack)/price");
                }}
              />

              <MenuItem
                icon="restaurant-outline"
                label="View Menu"
                onPress={() => {
                  setMenuVisible(false);
                  router.push("/(stack)/view-menu");
                }}
              />

              <MenuItem
                icon="calendar-outline"
                label="Dining Request"
                onPress={() => {
                  setMenuVisible(false);
                  router.push("/(stack)/dining-request");
                }}
              />
            </View>
          </Pressable>
        </Modal>
      </View>
    </GradientScreen>
  );
}

/* ===== COMPONENTS ===== */

function ActionCard({
  icon,
  label,
  onPressButton = () => {},
}: {
  icon: React.ReactNode;
  label: string;
  onPressButton?: () => void;
}) {
  return (
    <Pressable onPress={onPressButton} style={styles.actionCard}>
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

function MenuItem({
  icon,
  label,
  onPress,
}: {
  icon: any;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.menuItem} onPress={onPress}>
      <Ionicons name={icon} size={18} color={Colors.textDark} />
      <Text style={styles.menuItemText}>{label}</Text>
    </Pressable>
  );
}

/* ===== STYLES ===== */

const styles = StyleSheet.create({
  screen: { flex: 1 },

  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },

  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },

  insightsCard: {
    backgroundColor: Colors.textLight,
    padding: 24,
    borderRadius: CARD_RADIUS,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 8,
    marginBottom: 28,
  },

  title: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.h1,
    color: Colors.textDark,
  },

  subtitle: {
    fontSize: Typography.body,
    color: Colors.gray600,
    marginTop: 4,
  },

  meta: {
    fontSize: Typography.tiny,
    color: Colors.gray600,
    marginTop: 6,
  },

  divider: {
    height: 1,
    backgroundColor: Colors.gray300 + "40",
    marginVertical: 20,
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

  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  actionCard: {
    width: "48%",
    backgroundColor: Colors.textLight,
    borderRadius: CARD_RADIUS,
    paddingVertical: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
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

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
  },

  menuPopover: {
    position: "absolute",
    top: 130,
    right: 16,
    backgroundColor: Colors.textLight,
    borderRadius: 14,
    padding: 12,
    minWidth: 180,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 10,
  },

  menuTitle: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.small,
    color: Colors.gray600,
    marginBottom: 8,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },

  menuItemText: {
    marginLeft: 10,
    fontFamily: fontStyle.regular,
    fontSize: Typography.body,
    color: Colors.textDark,
  },
});
