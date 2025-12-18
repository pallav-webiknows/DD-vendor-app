import { Colors } from "@/theme";
import React from "react";
import {
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    View,
} from "react-native";

const { height } = Dimensions.get("window");

interface BottomDrawerProps {
  children: React.ReactNode;
  heightPercent?: number; // 0.25 – 0.9
  showHandle?: boolean;
}

export default function BottomDrawer({
  children,
  heightPercent = 0.7,
}: BottomDrawerProps) {
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.wrapper}
    >
      {/* Overlay */}
      <View style={styles.overlay} />

      {/* Drawer */}
      <View
        style={[
          styles.drawer,
          { height: height * heightPercent },
        ]}
      >
     
        <ScrollView
          showsVerticalScrollIndicator={false}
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

  drawer: {
    backgroundColor:Colors.textLight,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingTop: 12,
    // shadows
    shadowColor:Colors.textDark,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 12,
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === "ios" ? 40 : 24,
  },
});
