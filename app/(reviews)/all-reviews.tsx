import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import ReviewCard from "@/components/Reviews/ReviewCard";

import { ChipFilledTabBar } from "@/components/ui/ChipLinedTabBar";
import { UnderLinedTabBar } from "@/components/ui/UnderLinedTabBar";
import { Colors, fontStyle, Spacing, Typography } from "@/theme";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
} from "react-native";

import { useReviewReportStore } from "@/store/reviewReport.store";
import { router } from "expo-router";
const BASE_URL = process.env.EXPO_PUBLIC_IMAGE_API_URL;

export default function AllReviews() {
  const { width } = useWindowDimensions();

  const [activeSentiment, setActiveSentiment] = useState("positive");
  const [activeFilter, setActiveFilter] = useState("recent");

  const { reviews, fetchReviews, loading } = useReviewReportStore();

  /* ---------------- TABS ---------------- */

  const sentimentTabs = [
    { key: "positive", title: "Positive" },
    { key: "neutral", title: "Neutral" },
    { key: "negative", title: "Negative" },
  ];

  const filterTabs = [
    { key: "recent", title: "Recent" },
    { key: "this_week", title: "Last Week" },
    { key: "this_month", title: "Last Month" },
  ];

  /* ---------------- FETCH REVIEWS ---------------- */

  useEffect(() => {
    fetchReviews({
      branch_id: 4,
      filter: activeFilter,
      sentiment: activeSentiment,
    });
  }, [activeFilter, activeSentiment]);

  /* ---------------- MAP DATA ---------------- */

  const mappedReviews = useMemo(() => {
    return reviews.map((item) => ({
      id: item.id.toString(),
      name: item.user_name,
      order_id: item.order_id,
      avatar: "https://images.unsplash.com/photo-1528892952291-009c663ce843",
      comment: item.message,
      rating: item.rating,
      date: item.created_at ?? "",
      sentiment:
        item.rating >= 4
          ? "positive"
          : item.rating === 3
            ? "neutral"
            : "negative",
      foods: item.items?.map((food) => ({
        image: `${BASE_URL}${food.item_image}`,
        itemName: food.item_name,
      })),
      reply: item.reply_message || "",
    }));
  }, [reviews]);

  /* ---------------- UI ---------------- */

  return (
    <GradientScreen>
      <CommonHeader
        title="Reviews"
        onBackPress={() => router.push("/(tabs)/reviews")}
      />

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

      <FlatList
        data={mappedReviews}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={{ alignItems: "center" }}>
            <ReviewCard data={item} width={width - 28} />
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState />}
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
  },
});
