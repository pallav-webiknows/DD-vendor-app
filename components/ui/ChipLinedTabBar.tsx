import { Colors, fontStyle, Typography } from "@/theme";
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  LayoutChangeEvent,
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

export const ChipFilledTabBar: React.FC<Props> = ({
  tabs,
  onTabChange,
  initialTabKey,
}) => {
  const initialIndex = Math.max(
    0,
    initialTabKey ? tabs.findIndex((t) => t.key === initialTabKey) : 0,
  );

  const [activeIndex, setActiveIndex] = useState(initialIndex);

  const scrollRef = useRef<ScrollView>(null);
  const tabLayouts = useRef<{ x: number; width: number }[]>([]);

  useEffect(() => {
    const layout = tabLayouts.current[activeIndex];
    if (!layout) return;

    scrollRef.current?.scrollTo({
      x: Math.max(layout.x - 24, 0),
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
        {tabs.map((tab, index) => {
          const isActive = index === activeIndex;

          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setActiveIndex(index)}
              onLayout={(e) => onTabLayout(index, e)}
              activeOpacity={0.85}
              style={[styles.chip, isActive && styles.activeChip]}
            >
              <Text
                style={[styles.chipText, isActive && styles.activeChipText]}
              >
                {tab.title}
              </Text>
            </TouchableOpacity>
          );
        })}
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
    paddingVertical: 6,
  },
  chip: {
    paddingVertical: 4,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: "transparent",
    backgroundColor: Colors.lightBackground,
  },
  activeChip: {
    backgroundColor: Colors.glassGreen,
    borderColor: Colors.darkGreen,
    borderWidth: 1.2,
    fontFamily: fontStyle.regular,
  },
  chipText: {
    fontFamily: fontStyle.regular,
    fontSize: Typography.small,
    color: Colors.darkGreen,
  },
  activeChipText: {
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },
});
