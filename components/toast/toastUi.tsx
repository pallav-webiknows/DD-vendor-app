
import { Colors, fontStyle, Typography } from "@/theme";
import { BlurView } from "expo-blur";
import { StyleSheet, Text, View } from "react-native";
interface Props {
  text1?: string;
  text2?: string;
  type?: "success" | "error" | "info";
}

export function ToastUI({ text1, text2, type = "info" }: Props) {
  const textColor =
    type === "success"
      ? Colors.textDark
      : type === "error"
      ? Colors.brandRed
      : Colors.background;

  return (
    <View style={styles.wrapper}>
      <BlurView style={styles.container}>
        <View style={styles.textWrapper}>
          {text1 && (
            <Text style={[styles.title, { color: textColor }]}>
              {text1}
            </Text>
          )}
          {text2 && (
            <Text style={[styles.message, { color: textColor }]}>
              {text2}
            </Text>
          )}
        </View>
      </BlurView>
    </View>
  );
}


const styles = StyleSheet.create({
  wrapper: {
    margin: 16,
    borderRadius: 8,
    overflow: "hidden",
    width:"100%",
    padding:20,
  },
  container: {
    padding: 14,
    backgroundColor: Colors.glassGreen,
    borderRadius: 12,

  
  },
  textWrapper: {
    gap: 4,
  },
  title: {
    fontSize:Typography.h3,
    fontFamily:fontStyle.regular
  },
  message: {
    fontSize: Typography.small,
  },
});
