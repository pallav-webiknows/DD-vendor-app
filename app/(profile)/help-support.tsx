import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Video, ResizeMode } from "expo-av";
import { router } from "expo-router";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";

const { width, height } = Dimensions.get("window");

const fakeSupport = [
  { id: "1", title: "How to use the app?" },
  { id: "2", title: "How to manage orders?" },
  { id: "3", title: "How to update profile?" },
  { id: "4", title: "How to contact support?" },
];

const HelpSupport = () => {
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => setSelectedVideo(item.id)}
    >
      <Text style={styles.cardText}>{item.title}</Text>
    </TouchableOpacity>
  );

  return (
    <GradientScreen>
      <View style={{ flex: 1 }}>
        <CommonHeader
          title="Help & Support"
          onBackPress={() => router.push("/(tabs)/profile")}
        />

        {/* Video List */}
        <FlatList
          data={fakeSupport}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />

        {/* Video Modal */}
        <Modal
          visible={!!selectedVideo}
          animationType="fade"
          transparent
          onRequestClose={() => setSelectedVideo(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {/* Close Button */}
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setSelectedVideo(null)}
              >
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>

              {/* Fake Video */}
              <Video
                source={{
                  uri: "https://www.w3schools.com/html/mov_bbb.mp4",
                }}
                style={styles.video}
                useNativeControls
                resizeMode={ResizeMode.CONTAIN}
                shouldPlay
              />
            </View>
          </View>
        </Modal>
      </View>
    </GradientScreen>
  );
};

export default HelpSupport;

const styles = StyleSheet.create({
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  card: {
    backgroundColor: "#F2F2F2",
    padding: 18,
    borderRadius: 12,
    marginBottom: 15,
  },
  cardText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: width * 0.9,
    height: height * 0.7,
    backgroundColor: "#E5E5E5",
    borderRadius: 12,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  video: {
    width: "100%",
    height: "100%",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 10,
  },
  closeText: {
    fontSize: 22,
    fontWeight: "600",
  },
});
