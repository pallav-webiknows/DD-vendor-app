import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Image,
  Linking,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Radius, Spacing, Typography, fontStyle } from "@/theme";
import { ms } from "react-native-size-matters";

export default function OrderFooterPickedUp({
  etaMinutes = 3,
  otp = "262602",
  onTrack,
  delivery,
}) {
  const callDelivery = ({ phone }) => {
    if (phone) {
      const phoneNumber = `tel:${phone}`;
      Linking.openURL(phoneNumber);
    } else {
      console.warn("No phone number available for delivery agent.");
    }
  };
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {delivery ? (
          <View>
            <View style={styles.rowBetween}>
              <View style={styles.infoRow}>
                <View style={styles.avatar}>
                  <Image
                    source={require("@/assets/png/rider.png")}
                    style={styles.image}
                    resizeMode="contain"
                  />
                </View>
                <View style={{ flex: 1, justifyContent: "center" }}>
                  <Text style={styles.title}>
                    <Text style={{ fontFamily: fontStyle.semiBold }}>
                      {delivery.name}
                    </Text>{" "}
                    is on the way to pick up the order
                  </Text>
                  {/* <View
                    style={{
                      backgroundColor: Colors.gray100,
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderRadius: 6,
                      marginTop: Spacing.xs,
                      width: ms(150),
                    }}
                  >
                    <Text
                      style={{
                        fontSize: Typography.tiny,
                        color: Colors.textDark,
                      }}
                    >
                      {delivery.vehicle?.model}
                    </Text>
                    <Text
                      style={{
                        fontSize: Typography.tiny,
                        color: Colors.textDark,
                      }}
                    >
                      {delivery.vehicle?.licencePlate}
                    </Text>
                  </View> */}
                </View>
              </View>
            </View>

            <View style={styles.bottomRow}>
              <View>
                {/* <Pressable onPress={onTrack}>
                  <Text style={styles.link}>Track his location</Text>
                </Pressable> */}

                {/* <Text style={styles.otp}>OTP: {otp}</Text> */}
              </View>
              <TouchableOpacity
                onPress={() => callDelivery({ phone: delivery?.phone })}
                style={styles.callBtn}
              >
                <Ionicons name="call" size={18} color={Colors.primary} />
                <Text style={styles.callText}>Give a Call</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <Ionicons name="bicycle" size={24} color={Colors.darkGreen} />
            <Text
              style={{
                fontFamily: fontStyle.semiBold,
                color: Colors.darkGreen,
                fontSize: Typography.body,
              }}
            >
              Looking for a delivery agent
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingVertical: Spacing.md,
  },
  card: {
    gap: Spacing.md,
  },
  image: {
    width: "100%",
    objectFit: "contain",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  avatar: {
    width: 50,
    height: 50,
    borderRadius: Radius.round,
    backgroundColor: Colors.green50,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },

  title: {
    fontFamily: fontStyle.regular,
    fontSize: Typography.small,
    color: Colors.textPrimary,
    flexShrink: 1,
  },

  callBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.green100,
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 10,
  },

  callText: {
    color: Colors.darkGreen,
    fontFamily: fontStyle.medium,
  },

  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Spacing.md,
  },

  link: {
    color: Colors.primary,
    fontFamily: fontStyle.medium,
    marginBottom: Spacing.sm,
  },

  otp: {
    color: Colors.textDark,
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
  },
});
