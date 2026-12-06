import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  StatusBar,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import GradientScreen from "@/components/layout/ScreenLayout";
import { SafeAreaView } from "react-native-safe-area-context";
import CommonHeader from "@/components/common/stackHeader";
import { router } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { Alert } from "react-native";
import Toast from "react-native-toast-message";
import { fs, lh } from "@/utils/scale";
const { width, height } = Dimensions.get("window");

const ReferApp = () => {
  const referralLink = "https://deardabba.com/referral";

  const copyToClipboard = async () => {
    await Clipboard.setStringAsync(referralLink);
    Toast.show({
      type: "success",
      text1: "Link Copied!",
    });
  };
  return (
    <GradientScreen>
      <CommonHeader
        title="Refer app"
        onBackPress={() => router.push("/(tabs)/profile")}
      />
      <SafeAreaView style={{ flex: 1, justifyContent: "space-between" }}>
        <View style={styles.imageWrapper}>
          <Image
            source={require("../../assets/png/refer.png")}
            style={styles.image}
            resizeMode="contain"
          />
        </View>

        {/* Bottom Content */}
        <View style={styles.bottomContainer}>
          <Text style={styles.title}>Refer A Friend And Earn Points</Text>

          <Text style={styles.description}>
            Every time you refer DearDabba app to your friends and family you
            will be rewarded with gifts and cashback!
          </Text>

          <TouchableOpacity style={styles.button} onPress={copyToClipboard}>
            <Ionicons name="link-outline" size={18} color="#fff" />
            <Text style={styles.buttonText}>Copy link</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </GradientScreen>
  );
};

export default ReferApp;

const styles = StyleSheet.create({
  imageWrapper: {
    alignItems: "center",
    marginTop: height * 0.05,
  },
  image: {
    width: width * 0.8,
    height: width * 0.8,
  },
  bottomContainer: {
    paddingHorizontal: 24,
    paddingBottom: 120,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    alignItems: "center",
  },
  title: {
    fontSize: fs(20),
    fontWeight: "700",
    textAlign: "center",
    color: "#1E1E2D",
    marginBottom: 12,
  },
  description: {
    fontSize: fs(14),
    textAlign: "center",
    color: "#7A7A7A",
    lineHeight: lh(20),
    marginBottom: 30,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#5DBB2F",
    paddingVertical: 14,
    borderRadius: 12,
    width: "100%",
  },
  buttonText: {
    color: "#fff",
    fontSize: fs(16),
    fontWeight: "600",
    marginLeft: 8,
  },
});
