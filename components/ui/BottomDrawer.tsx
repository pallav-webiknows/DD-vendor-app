import React, { useMemo } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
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
  heightPercent?: any;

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

  const sheetHeight = useMemo(() => {
    const usableHeight = height - insets.top;
    const percent = isTablet ? 0.68 : isSmallPhone ? 0.88 : heightPercent;

    const calculated = usableHeight * percent;
    const minHeight = Math.min(320, usableHeight * 0.45);
    const maxHeight = isTablet ? 640 : usableHeight * 0.92;

    return Math.max(minHeight, Math.min(calculated, maxHeight));
  }, [height, insets.top, isTablet, isSmallPhone, heightPercent]);

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
        style={styles.keyboardLayer}
      >
        <Pressable onPress={Keyboard.dismiss} style={{}}>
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
                enableOnAndroid
                extraHeight={Platform.OS === "ios" ? 120 : 100}
                extraScrollHeight={Platform.OS === "ios" ? 24 : 16}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={false}
                bounces={false}
                contentContainerStyle={styles.contentContainer}
              >
                {children}
              </KeyboardAwareScrollView>
            )}
          </View>
          {headerTitle ? (
            <View style={styles.header}>
              <Text allowFontScaling={false} style={styles.headerTitle}>
                {headerTitle}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "flex-end",
  },

  keyboardLayer: {
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    overflow: "hidden",
    maxWidth: 900,
    width: "100%",
    alignSelf: "center",
    position: "relative",
  },
  handleWrapper: {
    alignItems: "center",
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },

  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    paddingTop: Spacing.xs,
    position: "absolute",
    top: -48,
    left: 0,
  },
  headerTitle: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.h2,
    color: Colors.textDark,
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  contentStatic: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
  },
});
