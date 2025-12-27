import { View, StyleSheet } from "react-native";
import { VideoView, useVideoPlayer } from "expo-video";
import { useEffect } from "react";
import * as SplashScreen from "expo-splash-screen";

SplashScreen.preventAutoHideAsync();

export default function VideoSplashScreen({
  onFinish,
}: {
  onFinish: () => void;
}) {
  const player = useVideoPlayer(
    require("../../assets/png/slash_intro_video.mp4"),
    (player) => {
      player.loop = false;
      player.play();
    }
  );

  useEffect(() => {
    const sub = player.addListener("statusChange", (status) => {
      // ✅ video finished (works on Android & iOS)
      if (status.status === "idle") {
        onFinish();
      }
    });

    const readySub = player.addListener("readyToPlay" as any, async () => {
      // hide native splash only when video is ready
      await SplashScreen.hideAsync();
    });

    return () => {
      sub.remove();
      readySub.remove();
    };
  }, [player, onFinish]);

  return (
    <View style={styles.container}>
      <VideoView
        style={StyleSheet.absoluteFill}
        player={player}
        contentFit="cover"
        allowsPictureInPicture={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffffff", // important for no flash
  },
});
