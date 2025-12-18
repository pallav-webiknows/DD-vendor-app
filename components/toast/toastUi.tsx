
import { Colors, fontStyle } from "@/theme";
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
      ? Colors.primary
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
    marginHorizontal: 16,
    borderRadius: 8,
    overflow: "hidden",
  },
  container: {
    padding: 14,
    backgroundColor: Colors.glassGreen,
    borderRadius: 8,

  
  },
  textWrapper: {
    gap: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    fontFamily:fontStyle.regular
  },
  message: {
    fontSize: 13,
    opacity: 0.95,
  },
});
