import React, {
  forwardRef,
  useCallback,
  useMemo,
  useImperativeHandle,
  useRef,
} from "react";
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from "react-native";
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetModalProvider,
  BottomSheetFlatList,
} from "@gorhom/bottom-sheet";
import { useSafeAreaInsets, EdgeInsets } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export interface AppBottomSheetRef {
  open: () => void;
  close: () => void;
  expand: () => void;
  collapse: () => void;
}

interface Props {
  children: React.ReactNode;
  snapPoints?: (string | number)[];
  enablePanDownToClose?: boolean;
  enableHandlePanning?: boolean;
  scrollable?: boolean;
  flatList?: boolean; // For better performance with large lists
  backdropPressBehavior?: "close" | "none";
  initialSnapIndex?: number;
  onClose?: () => void;
  enableKeyboardAvoiding?: boolean;
  maxDynamicHeight?: number;
}

const AppBottomSheet = forwardRef<AppBottomSheetRef, Props>(
  (
    {
      children,
      snapPoints = ["50%", "90%"],
      enablePanDownToClose = true,
      enableHandlePanning = true,
      scrollable = true,
      flatList = false,
      backdropPressBehavior = "close",
      initialSnapIndex = 0,
      onClose,
      enableKeyboardAvoiding = true,
      maxDynamicHeight,
    },
    ref,
  ) => {
    const bottomSheetRef = useRef<BottomSheetModal>(null);
    const insets = useSafeAreaInsets();
    const keyboardHeightRef = useRef(0);

    // Memoize snap points for performance
    const memoSnapPoints = useMemo(() => snapPoints, [snapPoints]);

    // Keyboard event listeners for better handling
    React.useEffect(() => {
      const keyboardDidShowListener = Keyboard.addListener(
        "keyboardDidShow",
        (e) => {
          keyboardHeightRef.current = e.endCoordinates.height;
        },
      );
      const keyboardDidHideListener = Keyboard.addListener(
        "keyboardDidHide",
        () => {
          keyboardHeightRef.current = 0;
        },
      );

      return () => {
        keyboardDidShowListener?.remove();
        keyboardDidHideListener?.remove();
      };
    }, []);

    const open = useCallback(() => {
      bottomSheetRef.current?.present();
    }, []);

    const close = useCallback(() => {
      bottomSheetRef.current?.dismiss();
      onClose?.();
    }, [onClose]);

    const expand = useCallback(() => {
      bottomSheetRef.current?.snapToIndex(1);
    }, []);

    const collapse = useCallback(() => {
      bottomSheetRef.current?.snapToIndex(0);
    }, []);

    useImperativeHandle(ref, () => ({
      open,
      close,
      expand,
      collapse,
    }));

    const renderContent = useCallback(
      (contentStyle: any) => {
        const paddingBottom =
          insets.bottom + (keyboardHeightRef.current || 0) + 20;

        if (flatList) {
          return (
            <BottomSheetFlatList
              contentContainerStyle={[contentStyle, { paddingBottom }]}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </BottomSheetFlatList>
          );
        }

        if (scrollable) {
          return (
            <BottomSheetScrollView
              contentContainerStyle={[contentStyle, { paddingBottom }]}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </BottomSheetScrollView>
          );
        }

        return (
          <BottomSheetView style={[contentStyle, { paddingBottom }]}>
            {children}
          </BottomSheetView>
        );
      },
      [children, insets.bottom, scrollable, flatList],
    );

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          pressBehavior={backdropPressBehavior}
          opacity={0.5}
        />
      ),
      [backdropPressBehavior],
    );

    const renderHandle = useCallback(
      () => (
        <View style={styles.handleContainer}>
          <View style={styles.handleIndicator} />
        </View>
      ),
      [],
    );

    return (
      <BottomSheetModalProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <BottomSheetModal
            ref={bottomSheetRef}
            index={initialSnapIndex}
            snapPoints={memoSnapPoints}
            enablePanDownToClose={enablePanDownToClose}
            enableHandlePanning={enableHandlePanning}
            backdropComponent={renderBackdrop}
            keyboardBehavior="interactive"
            keyboardBlurBehavior="restore"
            handleHeight={40}
            handleComponent={renderHandle}
            topInset={insets.top}
            enableDynamicSizing={!!maxDynamicHeight}
            maxDynamicContentSize={maxDynamicHeight}
            style={styles.bottomSheet}
            android_keyboardInputMode="adjustResize"
            ios_macos_uiViewClassName="UIScrollView" // Better iOS keyboard handling
          >
            {enableKeyboardAvoiding ? (
              <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={insets.bottom}
              >
                {renderContent(styles.contentContainer)}
              </KeyboardAvoidingView>
            ) : (
              renderContent(styles.contentContainer)
            )}
          </BottomSheetModal>
        </GestureHandlerRootView>
      </BottomSheetModalProvider>
    );
  },
);

export default AppBottomSheet;

const styles = StyleSheet.create({
  bottomSheet: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 16,
  },
  keyboardView: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
  handleContainer: {
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  handleIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D1D5DB",
  },
});
