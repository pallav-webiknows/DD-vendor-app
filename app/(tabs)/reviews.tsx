import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import FoodCard from "@/components/Reviews/FoodItemCard";
import RatingBreakdownCard from "@/components/Reviews/RatingBreakdownCard";
import ReviewCard from "@/components/Reviews/ReviewCard";
import ReplyModal from "@/components/Reviews/ReviewReplay";
import { Colors, fontStyle, Spacing, Typography } from "@/theme";
import { useEffect } from "react";
import { useReviewReportStore } from "@/store/reviewReport.store";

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
import Toast from "react-native-toast-message";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.75;

const HORIZONTAL_PADDING = 8;
const SPACING = 12;

const ITEM_WIDTH = (width - HORIZONTAL_PADDING * 2 - SPACING * 2) / 2.2;
export default function Reviews() {
  // const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const {
    reviews,
    breakdown,
    mostOrderedItems,
    fetchReviews,
    fetchBreakdown,
    fetchMostOrderedItems,
    loading,
  } = useReviewReportStore();
  const { replyToReview } = useReviewReportStore();
  useEffect(() => {
    fetchReviews({ branch_id: 4 });
    fetchBreakdown({ branch_id: 4 });
    fetchMostOrderedItems({ branch_id: 4 });
  }, []);
  const ratingData = breakdown?.breakdown || {};
  const mappedMostOrdered = mostOrderedItems.map((item: any) => ({
    name: item.title,
    orderCount: Number(item.total_orders),
    rating: item.rating ?? 0, // fallback if null
    discount: item.discount,
    image: `https://dd-backend.webiknows.cloud/${item.image?.replace(/\\/g, "/")}`,
  }));
  const breakdownData = [
    {
      label: "5-star",
      value: Number(ratingData["5"]?.percentage || 0),
      color: "#8EC6E8",
    },
    {
      label: "4-star",
      value: Number(ratingData["4"]?.percentage || 0),
      color: "#F28C8C",
    },
    {
      label: "Below 3-star",
      value:
        Number(ratingData["1"]?.percentage || 0) +
        Number(ratingData["2"]?.percentage || 0) +
        Number(ratingData["3"]?.percentage || 0),
      color: "#F2B35D",
    },
  ];

  const mappedReviews = reviews.map((item) => ({
    id: item.id.toString(),
    name: item.user_name,
    order_id: item.order_id,
    avatar: `https://images.unsplash.com/photo-1528892952291-009c663ce843`,
    comment: item.message,
    rating: item.rating,
    date: "", // if backend doesn’t give
    sentiment:
      item.rating >= 4
        ? "positive"
        : item.rating === 3
          ? "neutral"
          : "negative",
    foods: item.items?.map((food: any) => ({
      image: `https://dd-backend.webiknows.cloud/${food.item_image}`,
      itemName: food.item_name,
    })),
    reply: item.reply_message || "",
  }));
  const handlePostReply = async (replyText: string) => {
    if (!selectedReview) return;

    const res = await replyToReview(selectedReview.order_id, replyText);

    if (res?.success) {
      Toast.show({
        text1: "Reply posted successfully",
        type: "success",
      });
      setSelectedReview(null);
    } else {
      Toast.show({
        text1: "Something went wrong",
        type: "error",
      });
    }
  };

  return (
    <GradientScreen>
      <CommonHeader title="Reviews" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        <RatingBreakdownCard
          title="Your Weekly Rating Breakdown Review !!"
          subtitle="Top restaurants in your area have a menu score of 90%"
          date="Last updated on 01/10/2004"
          data={breakdownData}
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
            data={mappedReviews.slice(0, 5)} // Show only first 5 reviews
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            snapToInterval={CARD_WIDTH + SPACING}
            decelerationRate="fast"
            snapToAlignment="start"
            contentContainerStyle={{ paddingLeft: 8, paddingRight: 8 }}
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
        <View style={styles.sectionContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Most Ordered Items</Text>
            <TouchableOpacity
              onPress={() => router.push("/(reviews)/item-details")}
            >
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={{ paddingBottom: 20 }}>
            <FlatList
              data={mappedMostOrdered}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, index) => index.toString()}
              contentContainerStyle={{
                paddingHorizontal: HORIZONTAL_PADDING,
                paddingBottom: 20,
              }}
              ItemSeparatorComponent={() => <View style={{ width: SPACING }} />}
              renderItem={({ item }) => (
                <FoodCard width={ITEM_WIDTH} {...item} />
              )}
            />
          </View>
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
    paddingHorizontal: Spacing.lg,
  },
  sectionContainer: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 4,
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
  carouselWrapper: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: HORIZONTAL_PADDING,
    backgroundColor: "red",
  },
  carouselItem: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 16, // More top space (was 12)
    paddingHorizontal: 40,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  activeDot: {
    backgroundColor: Colors.darkGreen,
    transform: [{ scale: 1.3 }],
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

export const MOST_ORDERED_ITEMS = [
  {
    name: "Dal Tadka",
    date: "30 mins",
    orderCount: 127,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65",
  },
  {
    name: "Paneer Tikka",
    date: "15 mins",
    orderCount: 89,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65",
  },
  {
    name: "Paneer King",
    date: "15 mins",
    orderCount: 156,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65",
  },
  {
    name: "Butter Chicken",
    date: "25 mins ",
    orderCount: 203,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65",
  },
  {
    name: "Veg Biryani",
    date: "20 mins",
    orderCount: 112,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65",
  },
];
