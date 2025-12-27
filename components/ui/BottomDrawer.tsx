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
  headerTitle,
}: BottomDrawerProps) {
  return (
    <View style={styles.wrapper}>
      {/* Overlay */}
      <View style={styles.overlay} />

      {/* Header */}
      {headerTitle ? (
        <View style={styles.header}>
          <Text style={styles.headerText}>{headerTitle}</Text>
        </View>
      ) : null}

      {/* Drawer */}
      <View style={[styles.drawer, { height: height * heightPercent }]}>
        {/* Keyboard handling ONLY for content */}
        <KeyboardAvoidingView
          style={styles.keyboardWrapper}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            contentContainerStyle={styles.content}
          >
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </View>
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

  header: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },

  headerText: {
    color: Colors.textDark,
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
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

  keyboardWrapper: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === "ios" ? 60 : 120,
  },
});
