import { LinearGradient } from "expo-linear-gradient";
import { StatusBar, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function GradientScreen({ children }) {
  return (
<LinearGradient
  colors={['#64bc3e', '#EAF7E4', '#FFFFFF']}
  locations={[0, 0.6, 1]}
  start={{ x: 0.5, y: 0 }}
  end={{ x: 0.5, y: 1 }}
  style={styles.container}
>
      {/* Status bar controlled here */}
      <StatusBar backgroundColor={'#64bc3e'} />

      {/* Safe area for notch devices */}
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          {children}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingTop: 20,
  },
});
