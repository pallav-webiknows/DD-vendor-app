import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
  useWindowDimensions,
  Image,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import { Colors, fontStyle } from "@/theme";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import ConfirmModal from "@/components/ui/ConfirmModel";
import { fs, lh } from "@/utils/scale";

const RedeemPointsScreen = () => {
  const { width } = useWindowDimensions();
  const isSmallDevice = width < 360;
  const isTablet = width >= 768;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateAnim = useRef(new Animated.Value(24)).current;
  const coinScaleAnim = useRef(new Animated.Value(0.92)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const [showUpdateModal, setShowUpdateModal] = useState(false);

  const coins = 50;
  const deliveriesCompleted = 3;
  const requiredDeliveries = 3;
  const coinValue = 5;

  const isEligible = deliveriesCompleted >= requiredDeliveries;
  const remaining = Math.max(requiredDeliveries - deliveriesCompleted, 0);
  const amount = coins * coinValue;
  const progressRatio = Math.min(deliveriesCompleted / requiredDeliveries, 1);

  const dynamic = useMemo(
    () => ({
      screenPadding: isTablet ? 24 : 16,
      topGap: isTablet ? 18 : 12,
      heroRadius: isTablet ? 28 : 22,
      sectionRadius: isTablet ? 22 : 18,
      heroPadding: isTablet ? 22 : 18,
      sectionPadding: isTablet ? 18 : 16,
      coinSize: isTablet ? 140 : isSmallDevice ? 94 : 118,
      pointsSize: fs(isTablet ? 34 : isSmallDevice ? 24 : 30),
      valueSize: fs(isTablet ? 18 : 15),
      titleSize: fs(isTablet ? 19 : 16),
      bodySize: fs(isTablet ? 14 : 13),
      buttonHeight: isTablet ? 58 : 54,
      statNumber: fs(isTablet ? 18 : 16),
    }),
    [isSmallDevice, isTablet],
  );

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
      Animated.timing(translateAnim, {
        toValue: 0,
        duration: 420,
        useNativeDriver: true,
      }),
      Animated.spring(coinScaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.timing(progressAnim, {
        toValue: progressRatio,
        duration: 700,
        useNativeDriver: false,
      }),
    ]).start();
  }, [coinScaleAnim, fadeAnim, progressAnim, progressRatio, translateAnim]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  const handleRedeem = () => {
    setShowUpdateModal(true);
  };

  return (
    <GradientScreen>
      <View style={styles.container}>
        <CommonHeader
          title="Redeem Points"
          onBackPress={() => router.push("/(tabs)/profile")}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: dynamic.screenPadding,
              paddingBottom: 132,
              paddingTop: dynamic.topGap,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.heroCard,
              {
                borderRadius: dynamic.heroRadius,
                padding: dynamic.heroPadding,
                opacity: fadeAnim,
                transform: [{ translateY: translateAnim }],
              },
            ]}
          >
            <View style={styles.heroBgCircleOne} />
            <View style={styles.heroBgCircleTwo} />

            <Animated.View
              style={[
                styles.coinVisualWrap,
                {
                  transform: [{ scale: coinScaleAnim }],
                },
              ]}
            >
              <View style={styles.coinHalo} />
              <Image
                source={require("@/assets/png/dd-coin.png")}
                style={{
                  width: dynamic.coinSize,
                  height: dynamic.coinSize,
                }}
                resizeMode="contain"
              />
            </Animated.View>

            <Text style={[styles.points, { fontSize: dynamic.pointsSize }]}>
              {coins} Coins
            </Text>
            <Text style={[styles.value, { fontSize: dynamic.valueSize }]}>
              Your current redemption value is ₹{amount}
            </Text>

            <View style={styles.quickStatsRow}>
              <View style={styles.quickStatCard}>
                <Text style={styles.quickStatLabel}>Coin Rate</Text>
                <Text
                  style={[
                    styles.quickStatNumber,
                    { fontSize: dynamic.statNumber },
                  ]}
                >
                  ₹{coinValue}
                </Text>
                <Text style={styles.quickStatSub}>per coin</Text>
              </View>

              <View style={styles.quickStatCard}>
                <Text style={styles.quickStatLabel}>Deliveries</Text>
                <Text
                  style={[
                    styles.quickStatNumber,
                    { fontSize: dynamic.statNumber },
                  ]}
                >
                  {deliveriesCompleted}/{requiredDeliveries}
                </Text>
                <Text style={styles.quickStatSub}>completed</Text>
              </View>
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.sectionCard,
              {
                borderRadius: dynamic.sectionRadius,
                padding: dynamic.sectionPadding,
                opacity: fadeAnim,
                transform: [{ translateY: translateAnim }],
              },
            ]}
          >
            <View style={styles.sectionHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.sectionTitle, { fontSize: dynamic.titleSize }]}
                >
                  Redemption Progress
                </Text>
                <Text style={styles.sectionSubtitle}>
                  Track your eligibility and unlock reward redemption.
                </Text>
              </View>

              <View style={styles.progressSidePill}>
                <Text style={styles.progressSidePillText}>
                  {Math.round(progressRatio * 100)}%
                </Text>
              </View>
            </View>

            <View style={styles.progressTrack}>
              <Animated.View
                style={[styles.progressFill, { width: progressWidth }]}
              />
            </View>

            <View style={styles.progressFooter}>
              <Text style={styles.progressLabel}>Minimum required</Text>
              <Text style={styles.progressValue}>
                {requiredDeliveries} successful orders
              </Text>
            </View>

            {!isEligible ? (
              <View style={styles.infoBanner}>
                <View style={styles.infoIconWrap}>
                  <Ionicons
                    name="information-circle-outline"
                    size={18}
                    color="#B45309"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoBannerTitle}>Almost there</Text>
                  <Text style={styles.infoBannerText}>
                    Complete {remaining} more delivery
                    {remaining > 1 ? "ies" : ""} to unlock point redemption.
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.successBanner}>
                <View style={styles.successIconWrap}>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={18}
                    color="#15803D"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.successBannerTitle}>
                    Redemption unlocked
                  </Text>
                  <Text style={styles.successBannerText}>
                    You have completed the required deliveries and can proceed
                    when redemption goes live.
                  </Text>
                </View>
              </View>
            )}
          </Animated.View>

          <Animated.View
            style={[
              styles.sectionCard,
              {
                borderRadius: dynamic.sectionRadius,
                padding: dynamic.sectionPadding,
                opacity: fadeAnim,
                transform: [{ translateY: translateAnim }],
              },
            ]}
          >
            <Text
              style={[styles.sectionTitle, { fontSize: dynamic.titleSize }]}
            >
              How it works
            </Text>
            <Text style={styles.sectionSubtitle}>
              Clear rules, simple earnings, and secure reward settlement.
            </Text>

            <View style={styles.featureRow}>
              <View
                style={[styles.featureIconWrap, { backgroundColor: "#ECFDF5" }]}
              >
                <Ionicons
                  name="cash-outline"
                  size={18}
                  color={Colors.darkGreen}
                />
              </View>
              <View style={styles.featureTextWrap}>
                <Text style={styles.featureTitle}>Every coin has value</Text>
                <Text
                  style={[styles.featureDesc, { fontSize: dynamic.bodySize }]}
                >
                  Each reward coin contributes ₹5 to your redeemable balance.
                </Text>
              </View>
            </View>

            <View style={styles.featureRow}>
              <View
                style={[styles.featureIconWrap, { backgroundColor: "#EFF6FF" }]}
              >
                <Ionicons name="bicycle-outline" size={18} color="#2563EB" />
              </View>
              <View style={styles.featureTextWrap}>
                <Text style={styles.featureTitle}>
                  Earn on completed deliveries
                </Text>
                <Text
                  style={[styles.featureDesc, { fontSize: dynamic.bodySize }]}
                >
                  Rewards are added based on successful food delivery
                  completion.
                </Text>
              </View>
            </View>

            <View style={styles.featureRow}>
              <View
                style={[styles.featureIconWrap, { backgroundColor: "#FEF3C7" }]}
              >
                <Ionicons
                  name="shield-checkmark-outline"
                  size={18}
                  color="#B45309"
                />
              </View>
              <View style={styles.featureTextWrap}>
                <Text style={styles.featureTitle}>Eligibility first</Text>
                <Text
                  style={[styles.featureDesc, { fontSize: dynamic.bodySize }]}
                >
                  Redemption becomes available after {requiredDeliveries}{" "}
                  completed orders.
                </Text>
              </View>
            </View>

            <View style={styles.featureRow}>
              <View
                style={[styles.featureIconWrap, { backgroundColor: "#F5F3FF" }]}
              >
                <Ionicons name="time-outline" size={18} color="#7C3AED" />
              </View>
              <View style={styles.featureTextWrap}>
                <Text style={styles.featureTitle}>Fast settlement</Text>
                <Text
                  style={[styles.featureDesc, { fontSize: dynamic.bodySize }]}
                >
                  Approved redemptions are credited within 24 hours to your
                  account.
                </Text>
              </View>
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.tipCard,
              {
                borderRadius: dynamic.sectionRadius,
                opacity: fadeAnim,
              },
            ]}
          >
            <View style={styles.tipIconWrap}>
              <Ionicons
                name="sparkles-outline"
                size={18}
                color={Colors.darkGreen}
              />
            </View>
            <Text style={[styles.tipText, { fontSize: dynamic.bodySize }]}>
              Keep delivering consistently to grow your rewards balance faster
              and maximize future redemption value.
            </Text>
          </Animated.View>
        </ScrollView>

        <View
          style={[
            styles.buttonContainer,
            {
              paddingHorizontal: dynamic.screenPadding,
            },
          ]}
        >
          <View style={styles.buttonShadowWrap}>
            <TouchableOpacity
              style={[
                styles.redeemButton,
                { minHeight: dynamic.buttonHeight },
                !isEligible && styles.disabledButton,
              ]}
              activeOpacity={0.9}
              onPress={handleRedeem}
              accessibilityRole="button"
              accessibilityState={{ disabled: !isEligible }}
            >
              <View style={styles.ctaInnerRow}>
                <View>
                  <Text style={styles.ctaTopText}>
                    {isEligible ? "Available now" : "Coming soon"}
                  </Text>
                  <Text style={styles.redeemText}>
                    {isEligible ? `Redeem ₹${amount}` : "Not Eligible Yet"}
                  </Text>
                </View>

                <View style={styles.ctaIconWrap}>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </View>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <ConfirmModal
          visible={showUpdateModal}
          title="Redemption Coming Soon"
          description={`Point redemption will be available very soon in DearDabba Vendor. You currently have ${coins} coins worth ₹${amount}. Keep completing deliveries — your rewards are safe and will be ready to redeem once this feature goes live.`}
          image={require("@/assets/png/upload.png")}
          confirmText="Got it"
          onConfirm={() => setShowUpdateModal(false)}
        />
      </View>
    </GradientScreen>
  );
};

export default RedeemPointsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {},

  heroCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E7EDF4",
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#0F172A",
        shadowOpacity: 0.08,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 8 },
      },
      android: {
        elevation: 4,
      },
    }),
  },

  heroBgCircleOne: {
    position: "absolute",
    top: -30,
    right: -20,
    width: 150,
    height: 150,
    borderRadius: 999,
    backgroundColor: "rgba(115,210,74,0.10)",
  },

  heroBgCircleTwo: {
    position: "absolute",
    bottom: -40,
    left: -30,
    width: 130,
    height: 130,
    borderRadius: 999,
    backgroundColor: "rgba(115,210,74,0.06)",
  },

  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },

  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#ECFDF5",
    borderColor: "#BBF7D0",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },

  heroBadgeText: {
    fontSize: fs(11),
    color: "#166534",
    fontFamily: fontStyle.semiBold,
  },

  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },

  statusPillActive: {
    backgroundColor: "#ECFDF5",
    borderColor: "#BBF7D0",
  },

  statusPillLocked: {
    backgroundColor: "#FFF7ED",
    borderColor: "#FED7AA",
  },

  statusPillText: {
    fontSize: fs(11),
    fontFamily: fontStyle.semiBold,
  },

  coinVisualWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
    marginBottom: 6,
  },

  coinHalo: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 999,
    backgroundColor: "rgba(115,210,74,0.10)",
  },

  points: {
    marginTop: 8,
    color: "#0F172A",
    fontFamily: fontStyle.bold,
    textAlign: "center",
  },

  value: {
    marginTop: 6,
    color: "#4B5563",
    fontFamily: fontStyle.medium,
    textAlign: "center",
  },

  quickStatsRow: {
    marginTop: 18,
    flexDirection: "row",
    gap: 12,
  },

  quickStatCard: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    alignItems: "center",
  },

  quickStatLabel: {
    fontSize: fs(11),
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  quickStatNumber: {
    marginTop: 6,
    color: "#111827",
    fontFamily: fontStyle.bold,
  },

  quickStatSub: {
    marginTop: 3,
    fontSize: fs(11),
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  sectionCard: {
    marginTop: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E7EDF4",
    ...Platform.select({
      ios: {
        shadowColor: "#0F172A",
        shadowOpacity: 0.05,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
      },
      android: {
        elevation: 2,
      },
    }),
  },

  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },

  sectionTitle: {
    color: "#111827",
    fontFamily: fontStyle.semiBold,
  },

  sectionSubtitle: {
    marginTop: 4,
    fontSize: fs(12),
    color: "#6B7280",
    fontFamily: fontStyle.medium,
    lineHeight: lh(18),
  },

  progressSidePill: {
    backgroundColor: "#F0FDF4",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#D1FAE5",
  },

  progressSidePillText: {
    fontSize: fs(11),
    color: "#166534",
    fontFamily: fontStyle.semiBold,
  },

  progressTrack: {
    marginTop: 16,
    height: 10,
    borderRadius: 999,
    backgroundColor: "#E5E7EB",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: Colors.darkGreen,
  },

  progressFooter: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  progressLabel: {
    fontSize: fs(12),
    color: "#6B7280",
    fontFamily: fontStyle.medium,
  },

  progressValue: {
    fontSize: fs(12),
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    textAlign: "right",
  },

  infoBanner: {
    marginTop: 14,
    borderRadius: 14,
    backgroundColor: "#FFF7ED",
    borderWidth: 1,
    borderColor: "#FED7AA",
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },

  infoIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: "#FFEDD5",
    alignItems: "center",
    justifyContent: "center",
  },

  infoBannerTitle: {
    fontSize: fs(13),
    color: "#9A3412",
    fontFamily: fontStyle.semiBold,
  },

  infoBannerText: {
    marginTop: 2,
    fontSize: fs(13),
    color: "#B45309",
    fontFamily: fontStyle.medium,
    lineHeight: lh(19),
  },

  successBanner: {
    marginTop: 14,
    borderRadius: 14,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },

  successIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },

  successBannerTitle: {
    fontSize: fs(13),
    color: "#166534",
    fontFamily: fontStyle.semiBold,
  },

  successBannerText: {
    marginTop: 2,
    fontSize: fs(13),
    color: "#15803D",
    fontFamily: fontStyle.medium,
    lineHeight: lh(19),
  },

  featureRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginTop: 16,
  },

  featureIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  featureTextWrap: {
    flex: 1,
  },

  featureTitle: {
    fontSize: fs(14),
    color: "#111827",
    fontFamily: fontStyle.semiBold,
  },

  featureDesc: {
    marginTop: 4,
    color: "#6B7280",
    fontFamily: fontStyle.medium,
    lineHeight: lh(19),
  },

  tipCard: {
    marginTop: 14,
    marginBottom: 8,
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#D1FAE5",
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },

  tipIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },

  tipText: {
    flex: 1,
    color: "#166534",
    fontFamily: fontStyle.medium,
    lineHeight: lh(19),
  },

  buttonContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 20,
  },

  buttonShadowWrap: {
    borderRadius: 18,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOpacity: 0.22,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 8 },
      },
      android: {
        elevation: 8,
      },
    }),
  },

  redeemButton: {
    backgroundColor: Colors.primary,
    borderRadius: 18,
    justifyContent: "center",
    paddingHorizontal: 16,
  },

  disabledButton: {
    backgroundColor: "#9CA3AF",
  },

  ctaInnerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  ctaTopText: {
    fontSize: fs(11),
    color: "rgba(255,255,255,0.82)",
    fontFamily: fontStyle.medium,
    marginBottom: 3,
  },

  redeemText: {
    color: "#FFFFFF",
    fontSize: fs(16),
    fontFamily: fontStyle.semiBold,
  },

  ctaIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
});
