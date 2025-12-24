import { Colors, fontStyle, Typography } from "@/theme";
import React from "react";
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const { height } = Dimensions.get("window");

interface BottomDrawerProps {
  children: React.ReactNode;
  headerTitle?: string;
  heightPercent?: number; // 0.25 – 0.9
}

export default function BottomDrawer({
  children,
  heightPercent = 0.7,
  headerTitle = "dummy title",
}: BottomDrawerProps) {
  return (
    <KeyboardAvoidingView
      style={styles.wrapper}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      {/* Overlay */}
      <View style={styles.overlay} />
      {/* Drawer */}
      <View style={{ paddingHorizontal: 16, marginBottom: 10 }}>
        <Text
          style={{
            color: Colors.textDark,
            fontSize: Typography.h2,
            fontFamily: fontStyle.semiBold,
          }}
        >
          {headerTitle}
        </Text>
      </View>
      <View style={[styles.drawer, { height: height * heightPercent }]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          {children}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    justifyContent: "flex-end",
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
  },

  drawer: {
    backgroundColor: Colors.textLight,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 12,

    // shadows
    shadowColor: Colors.textDark,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 12,
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: 60, // extra space for keyboard
  },
});
