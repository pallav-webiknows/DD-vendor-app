import React from "react";
import { View, Text, StyleSheet } from "react-native";
import AcceptTimerButton from "./AcceptButton";
import { Colors, Spacing, Typography, fontStyle } from "@/theme";

export default function OrderFooterReady({ count = 2 }) {
  const riderText =
    count === 1
      ? "1 rider nearby, assigning now"
      : `${count} riders nearby, assigning one soon`;

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.text}>{riderText}</Text>

        <AcceptTimerButton
          duration={100000}
          label="Order Ready"
        />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },

  card: {
   marginVertical:Spacing.md,
  
    gap: Spacing.md,
  
  },

  text: {
    fontFamily: fontStyle.medium,
    fontSize: Typography.body,
    color: Colors.primary,
    textAlign: "center",
  },
});
