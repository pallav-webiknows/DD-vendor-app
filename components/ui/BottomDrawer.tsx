import { Colors, fontStyle, Typography } from "@/theme";
import React from "react";
import {
  Dimensions,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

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
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={[styles.drawer, { height: height * heightPercent }]}>
          <KeyboardAwareScrollView
            enableOnAndroid
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={Platform.OS === "ios" ? 24 : 40}
            contentContainerStyle={styles.content}
          >
            {children}
          </KeyboardAwareScrollView>
        </View>
      </TouchableWithoutFeedback>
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
    paddingBottom: 14,
  },

  headerText: {
    color: Colors.textDark,
    fontSize: Typography.h2,
    lineHeight: Typography.h1,
    fontFamily: fontStyle.semiBold,
  },

  drawer: {
    backgroundColor: Colors.textLight,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 12,

    // shadow
    shadowColor: Colors.textDark,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 12,
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: 40, // dynamic padding handled by keyboard
  },
});
