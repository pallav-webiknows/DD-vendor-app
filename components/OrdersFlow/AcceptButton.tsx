import { Colors, fontStyle, Radius, Spacing, Typography } from "@/theme";
import React, { useEffect, useRef, useState } from "react";
import {
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  View,
} from "react-native";

interface AcceptTimerButtonProps {
  duration?: number;
  onAccept?: () => void;
  label?: string;
  showTimer?: boolean;
  disabled?: boolean;
}

export default function AcceptTimerButton({
  duration = 30000,
  onAccept,
  label = "Accept",
  showTimer = true,
  disabled = false,
}: AcceptTimerButtonProps) {
  const progress = useRef(new Animated.Value(1)).current;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [timeLeft, setTimeLeft] = useState(Math.ceil(duration / 1000));

  const startTimer = () => {
    progress.setValue(1);
    setTimeLeft(Math.ceil(duration / 1000));

    // Right-to-left decrease: width from 100% to 0%
    Animated.timing(progress, {
      toValue: 0,
      duration,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        stopTimer();
        onAccept?.();
      }
    });

    // Decrement counter every second
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          stopTimer();
          onAccept?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stopTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    progress.stopAnimation();
  };

  useEffect(() => {
    startTimer();
    return stopTimer;
  }, [duration]);

  const animatedWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"], // Shrinks from right (100% → 0%)
  });

  const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      disabled={disabled}
      onPress={() => {
        stopTimer();
        onAccept?.();
      }}
      style={[styles.container, disabled && styles.disabled]}
    >
      {/* Static base */}
      <View style={styles.baseBg} />

      {/* Right-to-left progress overlay (shrinks, revealing base) */}
      <Animated.View
        style={[
          styles.progressFill,
          {
            left: 0, // Anchor to right
            width: animatedWidth,
          },
        ]}
      />

      {/* Text overlay */}
      <View style={styles.textContainer}>
        <Text style={styles.text}>
          {label}
          {showTimer && ` (${formatTime(timeLeft)})`}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    flex:1,
    height: 48,
    borderRadius: Radius.sm,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  disabled: {
    opacity: 0.6,
  },
  baseBg: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    right: 0,
    backgroundColor: Colors.green100, 
  },
  progressFill: {
    position: "absolute",
    top: 0,
    bottom: 0,
    backgroundColor: Colors.green500, // Overlay shrinks from right (lighter → darker reveal)
  },
  textContainer: {
    position: "absolute",
    left: Spacing.xl,
    right: Spacing.xl,
    top: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },
  text: {
    color: Colors.darkGreen,
    fontFamily: fontStyle.regular,
    fontSize: Typography.body,
    textAlign: "center",
  },
});
