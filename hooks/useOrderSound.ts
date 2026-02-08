import { useEffect, useRef } from "react";
import { Audio } from "expo-av";
import * as Haptics from "expo-haptics";
import { Vibration } from "react-native";

export default function useOrderAlert(active: boolean) {
  const playerRef = useRef<any>(null);
  const intervalRef = useRef<any>(null);

  useEffect(() => {
    if (!active) return;

    let mounted = true;

    const start = async () => {
      const player = new Audio.Sound();
      playerRef.current = player;

      await player.loadAsync(require("@/assets/audio/orders.mp3"));

      const play = async () => {
        if (!mounted) return;

        await player.replayAsync();
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        Vibration.vibrate(250);
      };

      play();
      intervalRef.current = setInterval(play, 3000);
    };

    start();

    return () => {
      mounted = false;
      clearInterval(intervalRef.current);
      playerRef.current?.unloadAsync();
    };
  }, [active]);
}
