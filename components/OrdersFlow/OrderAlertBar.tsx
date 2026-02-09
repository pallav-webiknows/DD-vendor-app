import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useOrderStore } from "@/store/orderStore";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/theme";

export default function OrderAlertBar() {
  const insets = useSafeAreaInsets();
 const orders = useOrderStore(s => s.orders);
const alertVisible = useOrderStore(s => s.alertVisible);
const openSheet = useOrderStore(s => s.openSheet);

  const translateY = useSharedValue(0);

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      if (e.translationY < 0) translateY.value = e.translationY;
    })
    .onEnd(() => {
      if (translateY.value < -40) runOnJS(openSheet)();
      translateY.value = withTiming(0);
    });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!alertVisible) return null;

  return (
    <GestureDetector gesture={pan}>
      {/* ✅ ADD TAP SUPPORT */}
      <Pressable onPress={openSheet}>
        <Animated.View
          style={[styles.container, style, { bottom: insets.bottom + 12 }]}
        >
          <Ionicons
            name="chevron-up-outline"
            size={28}
            color={Colors.textLight}
          />
          <Text style={styles.text}>{orders.length} new orders</Text>
        </Animated.View>
      </Pressable>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    backgroundColor: Colors.primary,
    paddingVertical: 18,
    alignItems: "center",
    zIndex: 999,
  },
  text: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});
