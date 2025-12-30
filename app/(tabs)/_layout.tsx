import { Colors, fontStyle } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { Tabs, usePathname } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/* ---------------------------------------------------
   Animated Tab Button
--------------------------------------------------- */
function AnimatedTabBarButton({
  children,
  onPress,
  routeName,
}: any) {
  const pathname = usePathname();
  const isActive =
    pathname === `/(tabs)/${routeName}` || pathname === `/${routeName}`;

  const scale = useRef(new Animated.Value(isActive ? 1.08 : 1)).current;
  const indicatorOpacity = useRef(
    new Animated.Value(isActive ? 1 : 0)
  ).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: isActive ? 1.08 : 1,
        damping: 18,
        mass: 0.8,
        useNativeDriver: true,
      }),
      Animated.timing(indicatorOpacity, {
        toValue: isActive ? 1 : 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isActive]);

  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: "rgba(255,255,255,0.15)" }}
      style={styles.tabButtonBase}
    >
      {/* Active pill indicator */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.activeIndicator,
          {
            opacity: indicatorOpacity,
          },
        ]}
      />

      <Animated.View
        style={[
          styles.tabContent,
          {
            transform: [{ scale }],
          },
        ]}
      >
        {children(indicatorOpacity, isActive)}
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

  return (
    <View style={styles.wrapper}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: [
            styles.tabBar,
            {
              height: 76 + insets.bottom,
              paddingBottom: Math.max(insets.bottom, 12),
            },
          ],
        }}
      >
        <Tabs.Screen name="index" options={{ href: null }} />

        {renderTab("home", "home-outline", "Home", tabWidth)}
        {renderTab("insights", "bar-chart-outline", "Insights", tabWidth)}
        {renderTab("orders", "receipt-outline", "Orders", tabWidth)}
        {renderTab("reviews", "chatbubble-ellipses-outline", "Reviews", tabWidth)}
        {renderTab("profile", "person-outline", "Profile", tabWidth)}
      </Tabs>
    </View>
  );
}

/* ---------------------------------------------------
   Render Tab Helper
--------------------------------------------------- */
function renderTab(
  name: string,
  icon: string,
  label: string,
  tabWidth: number
) {
  return (
    <Tabs.Screen
      name={name}
      options={{
        tabBarButton: (props) => (
          <AnimatedTabBarButton routeName={name} {...props}>
            {(opacity: Animated.Value, isActive: boolean) => (
              <View style={[styles.tabInner, { width: tabWidth }]}>
                <Ionicons
                  name={icon as any}
                  size={26}
                  color={isActive ? "#FFFFFF" : Colors.darkGreen}
                />

                <Animated.Text
                  numberOfLines={1}
                  style={[
                    styles.label,
                    
                  ]}
                >
                  {label}
                </Animated.Text>
              </View>
            )}
          </AnimatedTabBarButton>
        ),
        lazy: true,
      }}
    />
  );
}

/* ---------------------------------------------------
   Styles
--------------------------------------------------- */
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  tabBar: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: Colors.glassGreen,
    borderTopWidth: 0,
    elevation: 20,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -10 },
  },

  tabButtonBase: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16, // solid hit area
  },

  tabContent: {
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },

  tabInner: {
    alignItems: "center",
    justifyContent: "center",
  },

  activeIndicator: {
    position: "absolute",
    width: 70,
    height: 70,
    borderRadius: 50,
    backgroundColor: Colors.primary,
    top: Platform.OS === "ios" ? 10 : 12,
    zIndex: 1,
    shadowColor: Colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },

  label: {
    marginTop: 6,
    fontSize: 12,
    color: "#FFFFFF",
    fontFamily: fontStyle.medium,
    includeFontPadding: false,
    letterSpacing: 0.3,
  },
});
