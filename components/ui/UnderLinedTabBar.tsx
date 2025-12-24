import { Colors, fontStyle, Typography } from "@/theme";
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  LayoutChangeEvent,
  ScrollView,
} from "react-native";

type Tab = {
  key: string;
  title: string;
};

type Props = {
  tabs: Tab[];
  onTabChange?: (key: string) => void;
  initialTabKey?: string;
};

export const UnderLinedTabBar: React.FC<Props> = ({
  tabs,
  onTabChange,
  initialTabKey,
}) => {
  const initialIndex = Math.max(
    0,
    initialTabKey ? tabs.findIndex((t) => t.key === initialTabKey) : 0
  );

  const [activeIndex, setActiveIndex] = useState(initialIndex);

  const indicatorX = useRef(new Animated.Value(0)).current;

  const scrollRef = useRef<ScrollView>(null);
  const tabLayouts = useRef<{ x: number; width: number }[]>([]);

  useEffect(() => {
    const layout = tabLayouts.current[activeIndex];
    if (!layout) return;

    // 🔹 Move underline
    Animated.timing(indicatorX, {
      toValue: layout.x,
      duration: 220,
      useNativeDriver: true,
    }).start();

    // 🔹 Auto scroll to active tab
    scrollRef.current?.scrollTo({
      x: Math.max(layout.x - 40, 0),
      animated: true,
    });

    onTabChange?.(tabs[activeIndex].key);
  }, [activeIndex]);

  const onTabLayout = (index: number, e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    tabLayouts.current[index] = { x, width };
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.tabsRow}>
          {tabs.map((tab, index) => {
            const isActive = index === activeIndex;

            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setActiveIndex(index)}
                onLayout={(e) => onTabLayout(index, e)}
                style={styles.tab}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.tabText, isActive && styles.activeTabText]}
                >
                  {tab.title}
                </Text>
              </TouchableOpacity>
            );
          })}

          {/* 🔹 Underline indicator */}
          <Animated.View
            style={[
              styles.indicator,
              {
                width: tabLayouts.current[activeIndex]?.width - 40 || 0,
                transform: [{ translateX: indicatorX }],
              },
            ]}
          />
        </View>
      </ScrollView>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  scrollContent: {
    paddingHorizontal: 12,
  },
  tabsRow: {
    flexDirection: "row",
    position: "relative",
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 16, // responsive spacing
  },
  tabText: {
    color: Colors.textLight,
    fontFamily: fontStyle.regular,
    fontSize: Typography.body,
  },
  activeTabText: {
    color: Colors.darkGreen,
    fontFamily: fontStyle.semiBold,
  },
  indicator: {
    position: "absolute",
    bottom: 8,
    height: 2.5,
    left: 20,
    backgroundColor: Colors.darkGreen,
    borderRadius: 2,
  },
});
