import { View, StyleSheet } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useEffect } from 'react';

export default function VideoSplashScreen({
  onFinish,
}: {
  onFinish: () => void;
}) {
  const player = useVideoPlayer(
    require('../../assets/png/slash_intro_video.mp4'),
    (player) => {
      player.play();
    }
  );

  useEffect(() => {
    const subscription = player.addListener('statusChange', (status) => {
      if (status.status === 'ended') {
        onFinish();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [player]);

  return (
    <View style={styles.container}>
      <VideoView
        style={StyleSheet.absoluteFill}
        player={player}
        contentFit="contain"
        allowsFullscreen={false}
        allowsPictureInPicture={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});
