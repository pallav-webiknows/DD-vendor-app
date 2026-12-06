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
import { Ionicons } from "@expo/vector-icons";
import { fs } from "@/utils/scale";
const BASE_URL = process.env.EXPO_PUBLIC_IMAGE_API_URL;

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.75;

const HORIZONTAL_PADDING = 8;
const SPACING = 12;

const ITEM_WIDTH = (width - HORIZONTAL_PADDING * 2 - SPACING * 2) / 2.2;
export default function Reviews() {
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
    image: `${BASE_URL}${item.image?.replace(/\\/g, "/")}`,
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
    is_liked: item.is_liked,
    date: "", // if backend doesn’t give
    sentiment:
      item.rating >= 4
        ? "positive"
        : item.rating === 3
          ? "neutral"
          : "negative",
    foods: item.items?.map((food: any) => ({
      image: `${BASE_URL}${food.item_image}`,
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

  const EmptyState = ({ title, subtitle }: any) => (
    <View style={{ alignItems: "center", paddingVertical: 40 }}>
      <Ionicons
        name="chatbubble-ellipses-outline"
        size={48}
        color={Colors.darkGreen}
      />
      <Text style={{ marginTop: 12, fontSize: fs(16), color: Colors.primary }}>
        {title}
      </Text>
      {subtitle && (
        <Text style={{ fontSize: fs(13), color: Colors.green400, marginTop: 4 }}>
          {subtitle}
        </Text>
      )}
    </View>
  );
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

          {loading ? (
            <Text style={{ padding: 20 }}>Loading reviews...</Text> // replace with skeleton later
          ) : mappedReviews.length === 0 ? (
            <EmptyState
              title="No reviews yet"
              subtitle="Customer reviews will appear here"
            />
          ) : (
            <FlatList
              data={mappedReviews.slice(0, 5)}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              snapToInterval={CARD_WIDTH + SPACING}
              decelerationRate="fast"
              snapToAlignment="start"
              contentContainerStyle={{ paddingHorizontal: 8 }}
              ItemSeparatorComponent={() => <View style={{ width: SPACING }} />}
              renderItem={({ item }) => (
                <ReviewCard
                  data={item}
                  width={CARD_WIDTH}
                  onReply={() => setSelectedReview(item)}
                />
              )}
            />
          )}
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

          {mappedMostOrdered.length === 0 ? (
            <EmptyState
              title="No orders yet"
              subtitle="Top items will show here"
            />
          ) : (
            <FlatList
              data={mappedMostOrdered}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item, index) => `${item.name}-${index}`}
              contentContainerStyle={{
                paddingHorizontal: HORIZONTAL_PADDING,
                paddingBottom: 20,
              }}
              ItemSeparatorComponent={() => <View style={{ width: SPACING }} />}
              renderItem={({ item }) => (
                <FoodCard width={ITEM_WIDTH} {...item} />
              )}
            />
          )}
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
