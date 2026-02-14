import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import ReviewCard from "@/components/Reviews/ReviewCard";

import { ChipFilledTabBar } from "@/components/ui/ChipLinedTabBar";
import { UnderLinedTabBar } from "@/components/ui/UnderLinedTabBar";
import { Colors, fontStyle, Spacing, Typography } from "@/theme";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import React, { useMemo, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
} from "react-native";

export default function AllReviews() {
  const { width } = useWindowDimensions();

  const [activeSentiment, setActiveSentiment] = useState("positive");
  const [activeFilter, setActiveFilter] = useState("recent");

  /* ---------------- TABS ---------------- */

  const sentimentTabs = [
    { key: "positive", title: "Positive" },
    { key: "neutral", title: "Neutral" },
    { key: "negative", title: "Negative" },
  ];

  const filterTabs = [
    { key: "recent", title: "Recent" },
    { key: "week", title: "Last Week" },
    { key: "month", title: "Last Month" },
  ];

  /* ---------------- FILTER LOGIC ---------------- */

  const filteredData = useMemo(() => {
    let data = [...REVIEWS];

    data = data.filter((r) => r.sentiment === activeSentiment);

    if (activeFilter === "recent") {
      data.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
    }

    if (activeFilter === "week") {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      data = data.filter((r) => new Date(r.date) >= weekAgo);
    }

    if (activeFilter === "month") {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      data = data.filter((r) => new Date(r.date) >= monthAgo);
    }

    return data;
  }, [activeSentiment, activeFilter]);

  /* ---------------- RENDER ---------------- */

  return (
    <GradientScreen>
      <CommonHeader title="Reviews" />

      <>
        <UnderLinedTabBar
          tabs={sentimentTabs}
          activeKey={activeSentiment}
          onTabChange={setActiveSentiment}
        />

        <ChipFilledTabBar
          tabs={filterTabs}
          activeKey={activeFilter}
          onTabChange={setActiveFilter}
        />
      </>

      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={{ alignItems: "center" }}>
            <ReviewCard data={item} width={width - 28} />
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        contentContainerStyle={styles.list}
        /* 🔥 empty fallback */
        ListEmptyComponent={<EmptyState />}
        /* 🔥 performance */
        initialNumToRender={6}
        windowSize={7}
        removeClippedSubviews
      />
    </GradientScreen>
  );
}

const EmptyState = () => (
  <View style={styles.emptyWrap}>
    <MaterialCommunityIcons
      name="message-star-outline"
      size={56}
      color={Colors.darkGreen}
    />
    <Text style={styles.emptyTitle}>No reviews found</Text>
    <Text style={styles.emptySub}>
      Try changing filters or check back later
    </Text>
  </View>
);

const styles = StyleSheet.create({
  list: {
    paddingVertical: 14,
    paddingBottom: 40,
  },

  emptyWrap: {
    marginTop: 120,
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },

  emptyTitle: {
    fontSize: Typography.body,
    fontFamily: fontStyle.regular,
    color: Colors.darkGreen,
    marginBottom: Spacing.md,
  },

  emptySub: {
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
    color: Colors.gray600,
    marginBottom: Spacing.md,
  },
});

export const REVIEWS = [
  {
    id: "1",
    name: "Nupur Kadam",
    avatar: "https://i.pravatar.cc/150?img=1",
    comment: "Loved the pizza and quick delivery. Will definitely order again!",
    rating: 5,
    date: "12 Feb 2025",
    sentiment: "positive",
    foods: [
      { name: "Pizza", image: "https://picsum.photos/80?food1" },
      { name: "Burger", image: "https://picsum.photos/80?food2" },
      { name: "Chicken", image: "https://picsum.photos/80?food3" },
    ],
    reply: "",
  },
  {
    id: "2",
    name: "Rahul Sharma",
    avatar: "https://i.pravatar.cc/150?img=2",
    comment: "Delivery was late but food taste was good.",
    rating: 3,
    date: "10 Feb 2025",
    sentiment: "neutral",
    foods: [{ name: "Paneer Tikka", image: "https://picsum.photos/80?food4" }],
    reply: "",
  },
  {
    id: "3",
    name: "Priya Patel",
    avatar: "https://i.pravatar.cc/150?img=3",
    comment: "Amazing packaging and fresh food. Totally worth it!",
    rating: 5,
    date: "9 Feb 2025",
    sentiment: "positive",
    foods: [
      { name: "Noodles", image: "https://picsum.photos/80?food5" },
      { name: "Soup", image: "https://picsum.photos/80?food6" },
    ],
    reply: "",
  },
  {
    id: "4",
    name: "Amit Verma",
    avatar: "https://i.pravatar.cc/150?img=4",
    comment: "Chicken was a bit dry. Could improve.",
    rating: 2,
    date: "8 Feb 2025",
    sentiment: "negative",
    foods: [
      { name: "Grilled Chicken", image: "https://picsum.photos/80?food7" },
    ],
    reply: "",
  },
  {
    id: "5",
    name: "Sneha Joshi",
    avatar: "https://i.pravatar.cc/150?img=5",
    comment: "Great taste and portion size. Value for money.",
    rating: 4,
    date: "7 Feb 2025",
    sentiment: "positive",
    foods: [
      { name: "Pasta", image: "https://picsum.photos/80?food8" },
      { name: "Garlic Bread", image: "https://picsum.photos/80?food9" },
    ],
    reply: "",
  },
  {
    id: "6",
    name: "Arjun Mehta",
    avatar: "https://i.pravatar.cc/150?img=6",
    comment: "Food arrived cold. Not satisfied.",
    rating: 2,
    date: "6 Feb 2025",
    sentiment: "negative",
    foods: [{ name: "Fried Rice", image: "https://picsum.photos/80?food10" }],
    reply: "",
  },
  {
    id: "7",
    name: "Meera Iyer",
    avatar: "https://i.pravatar.cc/150?img=7",
    comment: "Loved the paneer rolls. Super tasty!",
    rating: 5,
    date: "5 Feb 2025",
    sentiment: "positive",
    foods: [{ name: "Paneer Roll", image: "https://picsum.photos/80?food11" }],
    reply: "",
  },
  {
    id: "8",
    name: "Karan Singh",
    avatar: "https://i.pravatar.cc/150?img=8",
    comment: "Okay experience. Nothing special.",
    rating: 3,
    date: "4 Feb 2025",
    sentiment: "neutral",
    foods: [{ name: "Sandwich", image: "https://picsum.photos/80?food12" }],
    reply: "",
  },
  {
    id: "9",
    name: "Pooja Desai",
    avatar: "https://i.pravatar.cc/150?img=9",
    comment: "Super quick service and delicious desserts!",
    rating: 5,
    date: "3 Feb 2025",
    sentiment: "positive",
    foods: [
      { name: "Brownie", image: "https://picsum.photos/80?food13" },
      { name: "Ice Cream", image: "https://picsum.photos/80?food14" },
    ],
    reply: "",
  },
  {
    id: "10",
    name: "Vikram Rao",
    avatar: "https://i.pravatar.cc/150?img=10",
    comment: "Too spicy for my taste but good quality.",
    rating: 3,
    date: "2 Feb 2025",
    sentiment: "neutral",
    foods: [{ name: "Biryani", image: "https://picsum.photos/80?food15" }],
    reply: "",
  },
  {
    id: "11",
    name: "Ananya Kapoor",
    avatar: "https://i.pravatar.cc/150?img=11",
    comment: "Best burger in town! Highly recommended.",
    rating: 5,
    date: "1 Feb 2025",
    sentiment: "positive",
    foods: [
      { name: "Cheese Burger", image: "https://picsum.photos/80?food16" },
    ],
    reply: "",
  },
  {
    id: "12",
    name: "Rohit Kulkarni",
    avatar: "https://i.pravatar.cc/150?img=12",
    comment: "Not fresh today. Hope next time is better.",
    rating: 2,
    date: "30 Jan 2025",
    sentiment: "negative",
    foods: [{ name: "Wrap", image: "https://picsum.photos/80?food17" }],
    reply: "",
  },
];
