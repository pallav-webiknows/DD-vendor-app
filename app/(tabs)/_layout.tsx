import { Colors, fontStyle } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  Text,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const TAB_WIDTH = width / 5;

function AnimatedTabBarButton({
  children,
  onPress,
  accessibilityState,
}: any) {
  const focused = accessibilityState?.selected;

  const scale = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const bubble = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: focused ? 1.15 : 1,
        useNativeDriver: true,
        damping: 12,
      }),
      Animated.spring(translateY, {
        toValue: focused ? -6 : 0,
        useNativeDriver: true,
      }),
      Animated.timing(bubble, {
        toValue: focused ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [focused]);

  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: "#ffffff33", radius: 36 }}
      style={styles.tabButton}
    >
      {/* Active pill */}
      <Animated.View
        style={[
          styles.activePill,
          {
            transform: [{ scale: bubble }],
            opacity: bubble,
          },
        ]}
      />

      <Animated.View
        style={{
          alignItems: "center",
          transform: [{ scale }, { translateY }],
        }}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: [
          styles.tabBar,
          {
            paddingBottom: insets.bottom > 0 ? insets.bottom : 10,
            paddingTop:insets.top > 0 ? insets.top :10,
            height: 68 + insets.bottom,
          },
        ],
      }}
    >
      {renderTab("index", "fast-food-outline", "Menu")}
      {renderTab("insights", "bar-chart-outline", "Insights")}
      {renderTab("orders", "receipt-outline", "Orders")}
      {renderTab("reviews", "chatbubbles-outline", "Reviews")}
      {renderTab("profile", "person-outline", "Profile", 24)}
    </Tabs>
  );
}

function renderTab(
  name: string,
  icon: any,
  label: string,
  size = 22
) {
  return (
    <Tabs.Screen
      name={name}
      options={{
        tabBarButton: (props) => {
          const focused = props.accessibilityState?.selected;
          return (
            <AnimatedTabBarButton {...props}>
              <Ionicons
                name={icon}
                size={size}
                color={focused ? "#1C1C1E" : "#FFFFFF"}
              />
              <Text
                style={[
                  styles.label,
                  { opacity: focused ? 1 : 0.8 },
                ]}
              >
                {label}
              </Text>
            </AnimatedTabBarButton>
          );
        },
      }}
    />
  );
}
const styles = StyleSheet.create({
  tabBar: {
    backgroundColor:Colors.primary,
    borderTopWidth: 0,
    elevation: 10,
  },
  tabButton: {
    width: TAB_WIDTH,
    justifyContent: "center",
    alignItems: "center",
  },
  activePill: {
    position: "absolute",
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor:Colors.background,
    top: Platform.OS === "ios" ? 6 : 8,
  },
  label: {
    fontFamily:fontStyle.regular,
    marginTop: 4,
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textLight,
  },
});
