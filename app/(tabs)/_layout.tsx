import { Tabs, usePathname } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors, fontStyle } from "@/theme";
import OrdersBottomSheet from "@/components/OrdersFlow/OrdersBottomSheet";
import OrderAlertBar from "@/components/OrdersFlow/OrderAlertBar";
import { useTranslation } from "react-i18next";
import { useOnboardingStore } from "@/store/onboarding.store";
import { useOrderStore } from "@/store/orderStore";
import { fs } from "@/utils/scale";

/* ---------------------------------------------------
   Animated Tab Button
--------------------------------------------------- */
function AnimatedTabBarButton({
  children,
  onPress,
  routeName,
}: {
  children: (isActive: boolean) => React.ReactNode;
  onPress: () => void;
  routeName: string;
}) {
  const pathname = usePathname();
  const isActive =
    pathname === `/(tabs)/${routeName}` || pathname === `/${routeName}`;

  const scale = useRef(new Animated.Value(isActive ? 1.12 : 1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: isActive ? 1.12 : 1,
      damping: 16,
      mass: 0.6,
      useNativeDriver: true,
    }).start();
  }, [isActive]);

  return (
    <Pressable onPress={onPress} style={styles.tabButton}>
      <Animated.View style={{ transform: [{ scale }] }}>
        {children(isActive)}
      </Animated.View>
    </Pressable>
  );
}

/* ---------------------------------------------------
   Tabs Layout
--------------------------------------------------- */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const tabWidth = width / 5;
  const { t } = useTranslation();
  const pendingOrders = useOrderStore(
    (s) => s.orders.filter((o) => o.status === "pending").length,
  );

  const { activeModeId, getSelectedWorkingMode } = useOnboardingStore();
  useEffect(() => {
    getSelectedWorkingMode();
  }, []);

  const isRestaurantVendor = activeModeId === 1;

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: [
            styles.tabBar,
            {
              paddingBottom: Math.max(insets.bottom, 10),
              height: 64 + insets.bottom,
            },
          ],
        }}
      >
        {renderTab("home", "home-outline", "home", t("tab_home"), tabWidth)}
        {renderTab(
          "insights",
          "bar-chart-outline",
          "bar-chart",
          t("tab_insights"),
          tabWidth,
        )}
        {renderTab(
          "orders",
          "receipt-outline",
          "receipt",
          t("tab_orders"),
          tabWidth,
        )}
        {renderTab(
          "reviews",
          "chatbubble-ellipses-outline",
          "chatbubble-ellipses",
          t("tab_reviews"),
          tabWidth,
        )}
        {renderTab(
          "profile",
          "person-outline",
          "person",
          t("tab_profile"),
          tabWidth,
        )}
      </Tabs>
      {isRestaurantVendor && <OrdersBottomSheet />}

      {isRestaurantVendor && <OrderAlertBar />}
    </View>
  );
}

/* ---------------------------------------------------
   Render Tab Helper
--------------------------------------------------- */
function renderTab(
  name: string,
  inactiveIcon: string,
  activeIcon: string,
  label: string,
  tabWidth: number,
) {
  return (
    <Tabs.Screen
      name={name}
      options={{
        tabBarButton: (props) => (
          <AnimatedTabBarButton routeName={name} {...props}>
            {(isActive) => (
              <View style={[styles.tabInner, { width: tabWidth }]}>
                <Ionicons
                  name={(isActive ? activeIcon : inactiveIcon) as any}
                  size={26}
                  color={isActive ? Colors.darkGreen : Colors.textDark}
                />

                <Text
                  numberOfLines={1}
                  style={[styles.label, isActive && styles.labelActive]}
                >
                  {label}
                </Text>
              </View>
            )}
          </AnimatedTabBarButton>
        ),
      }}
    />
  );
}

/* ---------------------------------------------------
   Styles
--------------------------------------------------- */
const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.green200,
    elevation: 0,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
  },

  tabInner: {
    alignItems: "center",
    justifyContent: "center",
  },

  label: {
    marginTop: 4,
    fontSize: fs(12),
    color: Colors.textDark,
    fontFamily: fontStyle.medium,
  },

  labelActive: {
    color: Colors.darkGreen,
    fontFamily: fontStyle.semiBold,
  },
});
