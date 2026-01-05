import React, { useEffect } from "react";
import { View, StyleSheet, StatusBar } from "react-native";
import Video from "react-native-video";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/theme";

type Props = {
  onFinish: () => void;
};

export default function VideoSplashScreen({ onFinish }: Props) {
  const handleEnd = async () => {
    await AsyncStorage.setItem("promoPlayed", "true");
    onFinish();
  };

  return (
    <View style={styles.container}>
      <StatusBar animated={true}
        backgroundColor="#ffffffff"
        barStyle="dark-content"
        hidden={false} />
      <Video
        source={require("../../assets/png/slash_intro_video.mp4")}
        style={StyleSheet.absoluteFill}
        resizeMode="contain"
        muted={true}              // ✅ autoplay-safe
        repeat={false}
        paused={false}
        controls={false}
        ignoreSilentSwitch="obey"
        playInBackground={false}
        playWhenInactive={false}
        onEnd={handleEnd}         // ✅ reliable end callback
        onError={() => handleEnd()} // fallback safety
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffffff", 
  },
});
