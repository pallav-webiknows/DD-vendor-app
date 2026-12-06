import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  Image,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors, fontStyle } from "@/theme";
import { fs, lh } from "@/utils/scale";

type NotificationType = "success" | "info" | "warning" | "error";

interface NotificationPayload {
  title?: string;
  message?: string;
  type?: NotificationType;
  duration?: number;
  imageSource?: any;
  onPress?: () => void;
}

interface InAppNotificationContextType {
  showNotification: (payload: NotificationPayload) => void;
  hideNotification: () => void;
}

const InAppNotificationContext =
  createContext<InAppNotificationContextType | null>(null);

export const useInAppNotification = () => {
  const context = useContext(InAppNotificationContext);
  if (!context) {
    throw new Error(
      "useInAppNotification must be used inside InAppNotificationProvider",
    );
  }
  return context;
};

const TYPE_STYLES = {
  success: {
    accent: "#16A34A",
    bg: "#ECFDF5",
    icon: "checkmark-circle",
  },
  info: {
    accent: "#2563EB",
    bg: "#EFF6FF",
    icon: "notifications",
  },
  warning: {
    accent: "#D97706",
    bg: "#FFF7ED",
    icon: "alert-circle",
  },
  error: {
    accent: "#DC2626",
    bg: "#FEF2F2",
    icon: "close-circle",
  },
} as const;

export const InAppNotificationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-180)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const hideTimer = useRef<NodeJS.Timeout | null>(null);

  const [visible, setVisible] = useState(false);
  const [payload, setPayload] = useState<NotificationPayload>({
    title: "",
    message: "",
    type: "info",
    duration: 3500,
  });

  const clearExistingTimer = () => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  };

  const hideNotification = useCallback(() => {
    clearExistingTimer();

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -180,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setVisible(false);
    });
  }, [opacity, translateY]);

  const showNotification = useCallback(
    (nextPayload: NotificationPayload) => {
      clearExistingTimer();

      setPayload({
        title: nextPayload.title || "Notification",
        message: nextPayload.message || "",
        type: nextPayload.type || "info",
        duration: nextPayload.duration || 3500,
        imageSource: nextPayload.imageSource,
        onPress: nextPayload.onPress,
      });

      setVisible(true);

      translateY.setValue(-180);
      opacity.setValue(0);

      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          damping: 18,
          stiffness: 180,
          mass: 0.9,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();

      hideTimer.current = setTimeout(() => {
        hideNotification();
      }, nextPayload.duration || 3500);
    },
    [hideNotification, opacity, translateY],
  );

  const value = useMemo(
    () => ({
      showNotification,
      hideNotification,
    }),
    [showNotification, hideNotification],
  );

  const typeConfig = TYPE_STYLES[payload.type || "info"];

  return (
    <InAppNotificationContext.Provider value={value}>
      {children}

      {visible && (
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.overlay,
            {
              paddingTop: insets.top + 8,
              opacity,
              transform: [{ translateY }],
            },
          ]}
        >
          <Pressable
            style={[
              styles.banner,
              {
                backgroundColor: "#FFFFFF",
                borderColor: typeConfig.bg,
              },
            ]}
            onPress={() => {
              payload.onPress?.();
              hideNotification();
            }}
          >
            <View
              style={[
                styles.leftAccent,
                { backgroundColor: typeConfig.accent },
              ]}
            />

            <View
              style={[
                styles.iconWrap,
                {
                  backgroundColor: typeConfig.bg,
                },
              ]}
            >
              {payload.imageSource ? (
                <Image source={payload.imageSource} style={styles.imageIcon} />
              ) : (
                <Ionicons
                  name={typeConfig.icon as any}
                  size={20}
                  color={typeConfig.accent}
                />
              )}
            </View>

            <View style={styles.content}>
              {!!payload.title && (
                <Text numberOfLines={1} style={styles.title}>
                  {payload.title}
                </Text>
              )}
              {!!payload.message && (
                <Text numberOfLines={2} style={styles.message}>
                  {payload.message}
                </Text>
              )}
            </View>

            <Pressable
              hitSlop={10}
              onPress={hideNotification}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={18} color="#6B7280" />
            </Pressable>
          </Pressable>
        </Animated.View>
      )}
    </InAppNotificationContext.Provider>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    paddingHorizontal: 14,
  },
  banner: {
    minHeight: 78,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    paddingVertical: 14,
    paddingHorizontal: 14,
    shadowColor: "#0F172A",
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  leftAccent: {
    width: 4,
    alignSelf: "stretch",
    borderRadius: 10,
    marginRight: 12,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  imageIcon: {
    width: 22,
    height: 22,
    resizeMode: "contain",
  },
  content: {
    flex: 1,
    paddingRight: 8,
  },
  title: {
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    fontSize: fs(14),
  },
  message: {
    marginTop: 4,
    color: "#6B7280",
    fontFamily: fontStyle.medium,
    fontSize: fs(12),
    lineHeight: lh(18),
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
  },
});
