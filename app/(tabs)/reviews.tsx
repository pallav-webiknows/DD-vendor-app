import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import FoodCard from "@/components/Reviews/FoodItemCard";
import RatingBreakdownCard from "@/components/Reviews/RatingBreakdownCard";
import ReviewCard from "@/components/Reviews/ReviewCard";
import ReplyModal from "@/components/Reviews/ReviewReplay";
import { Colors, fontStyle, Typography } from "@/theme";

import { router } from "expo-router";
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
  ScrollView,
} from "react-native";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.75;
const SPACING = 16;

export default function Reviews() {
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [selectedReview, setSelectedReview] = useState<any>(null);

  const handlePostReply = (replyText: string) => {
    setReviews((prev) =>
      prev.map((item) =>
        item.id === selectedReview.id ? { ...item, reply: replyText } : item,
      ),
    );
    setSelectedReview(null);
  };

  return (
    <GradientScreen>
      <CommonHeader title="Reviews" />
          <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <RatingBreakdownCard
        title="Your Weekly Rating Breakdown Review !!"
        subtitle="Top restaurants in your area have a menu score of 90%"
        date="Last updated on 01/10/2004"
        data={[
          { label: "5-star", value: 95, color: "#8EC6E8" },
          { label: "4-star", value: 85, color: "#F28C8C" },
          { label: "Below 3-star", value: 60, color: "#F2B35D" },
        ]}
      />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Recent Reviews</Text>

          <TouchableOpacity
            onPress={() => router.push("/(reviews)/all-reviews")}
          >
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={reviews}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          snapToInterval={CARD_WIDTH + SPACING}
          decelerationRate="fast"
          snapToAlignment="start"
          contentContainerStyle={{ paddingLeft: 16, paddingRight: 8 }}
          ItemSeparatorComponent={() => <View style={{ width: SPACING }} />}
          renderItem={({ item }) => (
            <ReviewCard
              data={item}
              width={CARD_WIDTH}
              onReply={() => setSelectedReview(item)}
            />
          )}
        />
      </View>
          <View style={styles.header}>
          <Text style={styles.title}>Most Ordered Items</Text>

          <TouchableOpacity
            onPress={() => router.push("/(reviews)/all-reviews")}
          >
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>
       <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <FoodCard
        name="Burger King"
        date="12 Feb 2025"
        orderCount={21}
        rating={4.5}
        image="https://images.unsplash.com/photo-1542574271-7f3b92e6c821"
      />
    </View>

      <ReplyModal
        visible={!!selectedReview}
        onClose={() => setSelectedReview(null)}
        onPost={handlePostReply}
      />
      </ScrollView>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },
  viewAll: {
    color: Colors.darkGreen,
    fontSize: Typography.body,
    fontFamily: fontStyle.regular,
    textTransform: "capitalize",
  },
});

export const INITIAL_REVIEWS = [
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
