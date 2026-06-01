import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Image,
  ScrollView,
} from "react-native";

import { Colors, fontStyle, Typography } from "@/theme";
import { router } from "expo-router";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";

const RedeemPointsScreen = () => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // 👉 MOCK DATA (replace with API)
  const coins = 50;
  const deliveriesCompleted = 3;
  const requiredDeliveries = 3;

  const isEligible = deliveriesCompleted >= requiredDeliveries;
  const remaining = requiredDeliveries - deliveriesCompleted;
  const amount = coins * 5;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 6,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleRedeem = () => {
    if (!isEligible) return;
    console.log("Redeem triggered");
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
          contentContainerStyle={styles.scrollContent}
        >
          {/* HERO */}
          <View style={styles.hero}>
            <Animated.View
              style={[
                styles.coinWrapper,
                {
                  transform: [
                    { scale: scaleAnim },
                    {
                      translateY: scaleAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0],
                      }),
                    },
                  ],
                  opacity: fadeAnim,
                },
              ]}
            >
              <Image
                source={require("@/assets/png/dd-coin.png")}
                style={styles.coin}
              />
            </Animated.View>

            <Text style={styles.points}>{coins} Coins</Text>
            <Text style={styles.value}>Worth ₹{amount}</Text>
          </View>

          {/* ELIGIBILITY CARD */}
          {!isEligible && (
            <View style={styles.warningCard}>
              <Text style={styles.warningText}>
                🚀 Complete{" "}
                <Text style={styles.bold}>{remaining} more delivery</Text> to
                unlock redemption
              </Text>
            </View>
          )}

          {/* CONTENT */}
          <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
            <Text style={styles.title}>How it works</Text>

            <View style={styles.infoRow}>
              <Text style={styles.emoji}>🪙</Text>
              <Text style={styles.cardText}>
                Every coin gives you{" "}
                <Text style={styles.bold}>₹5 real value</Text>
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.emoji}>🍽️</Text>
              <Text style={styles.cardText}>
                Earn coins on successful food deliveries
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.emoji}>⚡</Text>
              <Text style={styles.cardText}>
                Redemption unlocks after{" "}
                <Text style={styles.bold}>3 completed orders</Text>
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.emoji}>💰</Text>
              <Text style={styles.cardText}>
                Money will be credited within{" "}
                <Text style={styles.bold}>24 hours</Text> to your account
              </Text>
            </View>
          </Animated.View>

          {/* EXTRA INFO */}
          <View style={styles.tipBox}>
            <Text style={styles.tipText}>
              💡 Tip: Complete more deliveries to earn more rewards faster!
            </Text>
          </View>
        </ScrollView>

        {/* CTA BUTTON */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.redeemButton, !isEligible && styles.disabledButton]}
            activeOpacity={0.85}
            onPress={handleRedeem}
          >
            <Text style={styles.redeemText}>
              {isEligible ? `Redeem ₹${amount}` : "Not Eligible Yet"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </GradientScreen>
  );
};

export default RedeemPointsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 120,
  },

  hero: {
    alignItems: "center",
    paddingTop: 30,
    paddingBottom: 20,
  },

  coinWrapper: {
    padding: 12,
  },

  coin: {
    width: 120,
    height: 120,
    resizeMode: "contain",
  },

  points: {
    fontSize: 24,
    fontFamily: fontStyle.semiBold,
    color: Colors.darkGreen,
  },

  value: {
    fontSize: 15,
    color: Colors.textDark,
    marginTop: 4,
  },

  warningCard: {
    backgroundColor: "#ffeed5",
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },

  warningText: {
    color: "#B45309",
    fontFamily: fontStyle.medium,
  },

  contentCard: {
    backgroundColor: Colors.green50,
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    elevation: 3,
  },

  title: {
    fontSize: 17,
    fontFamily: fontStyle.semiBold,
    marginBottom: 12,
    color: Colors.darkGreen,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 10,
  },

  emoji: {
    fontSize: 18,
  },

  cardText: {
    flex: 1,
    fontSize: Typography.small,
    color: Colors.gray700,
  },

  bold: {
    fontFamily: fontStyle.semiBold,
    color: "#000",
  },

  tipBox: {
    marginTop: 12,
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#dcffe8",
  },

  tipText: {
    color: Colors.darkGreen,
    fontSize: Typography.small,
  },

  buttonContainer: {
    position: "absolute",
    bottom: 20,
    left: 16,
    right: 16,
  },

  redeemButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },

  disabledButton: {
    backgroundColor: "#A3A3A3",
  },

  redeemText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: fontStyle.semiBold,
  },
});
