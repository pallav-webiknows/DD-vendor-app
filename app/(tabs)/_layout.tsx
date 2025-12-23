import { Colors, fontStyle, Typography } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import EvilIcons from '@expo/vector-icons/EvilIcons';
import { Tabs } from "expo-router";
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

/* ---------- Animated Tab Button ---------- */
function AnimatedTabBarButton({ children, onPress, accessibilityState }: any) {
  const focused = accessibilityState?.selected;

  const scale = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const bubble = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: focused ? 1.08 : 1,
        useNativeDriver: true,
        damping: 14,
        stiffness: 220,
      }),
      Animated.spring(translateY, {
        toValue: focused ? -6 : 0,
        useNativeDriver: true,
        damping: 14,
        stiffness: 220,
      }),
      Animated.timing(bubble, {
        toValue: focused ? 1 : 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [focused, scale, translateY, bubble]);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tabButtonBase,
        pressed && styles.tabButtonPressed,
      ]}
    >
      {/* Active pill background */}
      <Animated.View
        style={[
          styles.activePill,
          {
            transform: [{ scale: bubble }],
            opacity: bubble,
          },
        ]}
      />

      {/* Icon + label */}
      <Animated.View
        style={[
          styles.tabContent,
          {
            transform: [{ scale }, { translateY }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

/* ---------- Tabs Layout ---------- */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions(); // Responsive width [web:18]
  const tabWidth = width / 5;

  return (
    <View style={styles.wrapper}>
      <Tabs
        // Orders will be the default opened tab when this layout loads [web:10][web:19]
        initialRouteName="orders"
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarActiveTintColor: Colors.background,
          tabBarInactiveTintColor: Colors.primary,
          tabBarStyle: [
            styles.tabBar,
            {
              paddingBottom: Math.max(insets.bottom, 10),
              height: 70 + insets.bottom,
            },
          ],
        }}
      >
        {/* Hidden index screen */}
        <Tabs.Screen
          name="index"
          options={{
            href: null,
            tabBarStyle: { display: "none" },
          }}
        />

        {renderTab("home", "fast-food-outline", "Menu", tabWidth)}
        {renderTab("insights", "bar-chart-outline", "Insights", tabWidth)}
        {renderTab("orders", "receipt-outline", "Orders", tabWidth)}
        {renderTab("reviews", "chatbubbles-outline", "Reviews", tabWidth)}
        {renderTab("profile", "person-outline", "Profile", tabWidth, 24)}
      </Tabs>
    </View>
  );
}

/* ---------- Helper ---------- */
function renderTab(
  name: string,
  icon: any,
  label: string,
  tabWidth: number,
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
              <View style={[styles.tabInner, { width: tabWidth }]}>
                <Ionicons
                  name={icon}
                  size={size}
                  color={
                    focused ? Colors.background : Colors.textDark
                  }
                />
                <Text
                  style={[
                    styles.label,
                    focused && styles.labelActive,
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {label}
                </Text>
              </View>
            </AnimatedTabBarButton>
          );
        },
      }}
    />
  );
}

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  tabBar: {
    position: "absolute",
    left: 12,
    right: 12,
    borderTopEndRadius:20,
    borderTopStartRadius:20,
    backgroundColor: Colors.lightBackground,
    borderTopWidth: 0,
    elevation: 20,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -2 },
  },

  tabButtonBase: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  tabButtonPressed: {
    opacity: 0.8,
  },

  tabContent: {
    alignItems: "center",
    justifyContent: "center",
  },

  tabInner: {
    alignItems: "center",
    justifyContent: "center",
  },

  activePill: {
    position: "absolute",
    width: 72,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    top: Platform.OS === "ios" ? 10 : 12,
    shadowColor: Colors.primary,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 10,
  },

  label: {
    fontFamily: fontStyle.medium,
    marginTop: 4,
    fontSize: Typography.small ?? Typography.body,
    color: Colors.textDark,
  },

  labelActive: {
    color: Colors.background,
    fontFamily: fontStyle.bold,
  },
});
