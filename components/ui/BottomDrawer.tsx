import React, { useEffect, useMemo, useState } from "react";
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
import { lh } from "@/utils/scale";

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

  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const isTablet = width >= 768;
  const isSmallPhone = height < 700;

  /**
   * We DON'T subtract keyboard height here.
   *
   * The drawer itself must stay anchored.
   * Only the content area reacts to the keyboard.
   */
  const safeHeight = Math.max(0, height - insets.top - insets.bottom);

  /**
   * Drawer height.
   */
  const sheetHeight = useMemo(() => {
    const percent = isTablet
      ? 0.68
      : isSmallPhone
        ? Math.min(Math.max(heightPercent, 0.84), 0.92)
        : Math.min(Math.max(heightPercent, 0.5), 0.94);

    const calculatedHeight = safeHeight * percent;

    const minHeight = Math.min(320, safeHeight * 0.45);

    const maxHeight = isTablet
      ? Math.min(680, safeHeight * 0.94)
      : safeHeight * 0.94;

    return Math.max(minHeight, Math.min(calculatedHeight, maxHeight));
  }, [safeHeight, isTablet, isSmallPhone, heightPercent]);

  /**
   * Track keyboard height.
   *
   * This is used ONLY to give the scroll content
   * enough bottom space.
   */
  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";

    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const frameEvent = Platform.OS === "ios" ? "keyboardWillChangeFrame" : null;

    const handleKeyboardShow = (event: any) => {
      const keyboard = event?.endCoordinates?.height ?? 0;

      setKeyboardHeight(keyboard);
    };

    const handleKeyboardHide = () => {
      setKeyboardHeight(0);
    };

    const showSubscription = Keyboard.addListener(
      showEvent,
      handleKeyboardShow,
    );

    const hideSubscription = Keyboard.addListener(
      hideEvent,
      handleKeyboardHide,
    );

    const frameSubscription = frameEvent
      ? Keyboard.addListener(frameEvent, handleKeyboardShow)
      : null;

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
      frameSubscription?.remove();
    };
  }, []);

  /**
   * Extra bottom space inside the scroll view.
   *
   * This is important for fields near the bottom
   * of a long form.
   */
  const bottomPadding = useMemo(() => {
    if (!keyboardHeight) {
      return Spacing.xl + 50;
    }

    const keyboardSpace = Math.max(0, keyboardHeight - insets.bottom);

    return keyboardSpace + 80;
  }, [keyboardHeight, insets.bottom]);

  return (
    <View style={styles.root}>
      {/* =====================================================
          FIXED DRAWER
          ===================================================== */}

      <View
        style={[
          styles.sheet,
          Shadows.lg,
          {
            height: sheetHeight,
            paddingBottom: Math.max(insets.bottom, Spacing.sm),
          },
        ]}
      >
        {/* ===================================================
            HEADER
            =================================================== */}

        {headerTitle ? (
          <View style={styles.header}>
            <Text

              numberOfLines={1}
              style={styles.headerTitle}
            >
              {headerTitle}
            </Text>
          </View>
        ) : null}

        {/* ===================================================
            CONTENT KEYBOARD LAYER

            IMPORTANT:
            KeyboardAvoidingView is INSIDE the drawer.

            Therefore:
            - drawer doesn't move
            - header doesn't move
            - content viewport adjusts
            - focused input can scroll into view
            =================================================== */}

        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={0}
        >
          {disableScroll ? (
            <View
              style={[
                styles.contentStatic,
                {
                  paddingBottom: bottomPadding,
                },
              ]}
            >
              {children}
            </View>
          ) : (
            <KeyboardAwareScrollView
              style={styles.scroll}
              contentContainerStyle={[
                styles.contentContainer,
                {
                  paddingBottom: bottomPadding,
                },
              ]}
              enableOnAndroid
              enableAutomaticScroll
              enableResetScrollToCoords={false}
              extraHeight={Platform.OS === "ios" ? 30 : 80}
              extraScrollHeight={Platform.OS === "ios" ? 30 : 40}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={
                Platform.OS === "ios" ? "interactive" : "on-drag"
              }
              showsVerticalScrollIndicator={false}
              showsHorizontalScrollIndicator={false}
              bounces={false}
              alwaysBounceVertical={false}
              nestedScrollEnabled={false}
              keyboardOpeningTime={0}
              scrollEventThrottle={16}
            >
              {children}
            </KeyboardAwareScrollView>
          )}
        </KeyboardAvoidingView>
      </View>

      {/* =====================================================
          OUTSIDE TAP → DISMISS KEYBOARD
          ===================================================== */}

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
    width: "100%",
    justifyContent: "flex-end",
  },

  /**
   * The drawer NEVER moves when keyboard opens.
   */
  sheet: {
    width: "100%",
    maxWidth: 900,

    alignSelf: "center",

    backgroundColor: Colors.textLight,

    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,

    overflow: "hidden",

    flexDirection: "column",
  },

  /**
   * Header is INSIDE the drawer.
   *
   * Never use:
   * top: -40
   *
   * because that can move the title into the
   * iOS status-bar area.
   */
  header: {
    minHeight: 50,

    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,

    justifyContent: "center",

    backgroundColor: Colors.textLight,

    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.gray100,

    zIndex: 10,
  },

  headerTitle: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.h2,
    lineHeight: lh(24),
    color: Colors.textDark,
  },

  /**
   * KeyboardAvoidingView occupies ONLY the content area.
   */
  keyboardContainer: {
    flex: 1,
    width: "100%",
  },

  /**
   * KeyboardAwareScrollView.
   */
  scroll: {
    flex: 1,
    width: "100%",
  },

  /**
   * Scroll content.
   */
  contentContainer: {
    flexGrow: 1,

    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },

  /**
   * Used when scrolling is disabled.
   */
  contentStatic: {
    flex: 1,

    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
});
