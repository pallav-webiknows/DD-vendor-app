import React, { useMemo } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  Colors,
  Spacing,
  Radius,
  Shadows,
  fontStyle,
  Typography,
} from "@/theme";

interface BottomSheetProps {
  children: React.ReactNode;
  headerTitle?: string;
  heightPercent?: number;
  disableScroll?: boolean;
}

export default function BottomSheet({
  children,
  headerTitle,
  heightPercent = 0.78,
  disableScroll = false,
}: BottomSheetProps) {
  const { height, width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const isTablet = width >= 768;
  const isSmallPhone = height < 700;

  const safeHeight = Math.max(0, height - insets.top);

  const sheetHeight = useMemo(() => {
    const percent = isTablet
      ? 0.68
      : isSmallPhone
        ? 0.88
        : Math.min(Math.max(heightPercent, 0.5), 0.92);

    const calculatedHeight = safeHeight * percent;

    const minHeight = Math.min(320, safeHeight * 0.45);

    const maxHeight = isTablet
      ? Math.min(640, safeHeight * 0.92)
      : safeHeight * 0.92;

    return Math.max(minHeight, Math.min(calculatedHeight, maxHeight));
  }, [safeHeight, isTablet, isSmallPhone, heightPercent]);

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        style={styles.keyboardLayer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
      >
        {headerTitle ? (
          <View style={styles.header}>
            <Text allowFontScaling={false} style={styles.headerTitle}>
              {headerTitle}
            </Text>
          </View>
        ) : null}
        <View
          style={[
            styles.sheet,
            Shadows.lg,
            {
              height: sheetHeight,
              paddingBottom: Math.max(insets.bottom, Spacing.lg),
            },
          ]}
        >
          {disableScroll ? (
            <View style={styles.contentStatic}>{children}</View>
          ) : (
            <KeyboardAwareScrollView
              style={styles.scroll}
              contentContainerStyle={styles.contentContainer}
              enableOnAndroid
              enableAutomaticScroll
              extraHeight={Platform.OS === "ios" ? 120 : 100}
              extraScrollHeight={Platform.OS === "ios" ? 24 : 16}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={
                Platform.OS === "ios" ? "interactive" : "on-drag"
              }
              showsVerticalScrollIndicator={false}
              bounces={false}
              nestedScrollEnabled
              keyboardOpeningTime={0}
            >
              {children}
            </KeyboardAwareScrollView>
          )}
        </View>
      </KeyboardAvoidingView>

      {/* Tap outside to dismiss keyboard */}
      <Pressable
        pointerEvents="box-none"
        onPress={Keyboard.dismiss}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "flex-end",
  },

  keyboardLayer: {
    width: "100%",
    justifyContent: "flex-end",

    position: "relative",
  },

  sheet: {
    backgroundColor: Colors.textLight,
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    overflow: "hidden",
    maxWidth: 900,
    width: "100%",
    alignSelf: "center",
  },

  scroll: {
    flex: 1,
  },

  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xl + 40,
  },

  contentStatic: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
  },

  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    paddingTop: Spacing.xs,
    position: "absolute",
    top: -40,
    left: 0,
    zIndex: 20,
  },

  headerTitle: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.h2,
    color: Colors.textDark,
  },
});
