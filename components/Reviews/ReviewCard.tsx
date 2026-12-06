import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Share,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle, Radius, Typography } from "@/theme";
import { ms } from "react-native-size-matters";
import { useReviewReportStore } from "@/store/reviewReport.store";
import { fs } from "@/utils/scale";

const ReviewCard = ({ data, width = 280, onReply }: any) => {
  const { likeReview } = useReviewReportStore();

  const [liked, setLiked] = useState(Boolean(data?.is_liked));
  const [loading, setLoading] = useState(false);

  /** keep local state synced with API response */
  useEffect(() => {
    setLiked(Boolean(data?.is_liked));
  }, [data?.is_liked]);

  const handleLike = async () => {
    if (loading) return;

    try {
      setLoading(true);

      const newValue = liked ? 0 : 1;

      /** Optimistic UI */
      setLiked(!liked);

      await likeReview(data.order_id, newValue);
    } catch (err) {
      /** revert if API fails */
      setLiked((prev) => !prev);
      console.log("Like failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message:
          "Check out this restaurant review on DearDabba!\nhttps://deardabba.com/review/" +
          data.id,
      });
    } catch (error) {
      console.log("Share error", error);
    }
  };

  return (
    <View style={[styles.card, { width }]}>
      {/* Avatar */}
      <Image source={{ uri: data.avatar }} style={styles.avatar} />

      {/* Name */}
      <Text style={styles.name} numberOfLines={1}>
        {data.name}
      </Text>

      {/* Comment */}
      <Text numberOfLines={3} style={styles.comment}>
        {data.comment}
      </Text>

      {/* Food Images */}
      <View style={styles.foodRow}>
        {data.foods?.slice(0, 3).map((food: any, index: number) => {
          const extraCount = data.foods.length - 3;
          const isLastVisible = index === 2 && extraCount > 0;

          return (
            <View key={`${data.id}-food-${index}`} style={styles.foodItem}>
              <View style={styles.imageWrapper}>
                <Image source={{ uri: food.image }} style={styles.foodImg} />

                {isLastVisible && (
                  <View style={styles.overlay}>
                    <Text style={styles.overlayText}>+{extraCount}</Text>
                  </View>
                )}
              </View>

              {food.itemName && (
                <Text style={styles.foodName} numberOfLines={1}>
                  {food.itemName}
                </Text>
              )}
            </View>
          );
        })}
      </View>

      {/* Rating */}
      <View style={styles.ratingRow}>
        {[...Array(5)].map((_, i) => (
          <Ionicons
            key={i}
            name={i < data.rating ? "star" : "star-outline"}
            size={14}
            color="#FFC107"
          />
        ))}
      </View>

      {/* Date */}
      {data.date ? <Text style={styles.date}>{data.date}</Text> : null}

      {/* Reply */}
      {data.reply && (
        <View style={styles.replyContainer}>
          <Text style={styles.replyLabel}>Your Reply</Text>

          <View style={styles.replyBubble}>
            <Text style={styles.replyText}>{data.reply}</Text>
          </View>
        </View>
      )}

      <View style={styles.divider} />

      {/* Actions */}
      <View style={styles.actionsRow}>
        {!data.reply ? (
          <TouchableOpacity style={styles.replyBtn} onPress={onReply}>
            <Text style={styles.replyBtnText}>Reply</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.editBtn} onPress={onReply}>
            <Text style={styles.editText}>Edit Reply</Text>
          </TouchableOpacity>
        )}

        <View style={styles.iconRow}>
          {/* LIKE */}
          <TouchableOpacity
            onPress={handleLike}
            disabled={loading}
            activeOpacity={0.7}
          >
            <Ionicons
              name={liked ? "heart" : "heart-outline"}
              size={20}
              color={liked ? "#E53935" : Colors.gray700}
            />
          </TouchableOpacity>

          {/* SHARE */}
          <TouchableOpacity onPress={handleShare} activeOpacity={0.7}>
            <Ionicons
              name="share-social-outline"
              size={20}
              color={Colors.gray700}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default ReviewCard;
const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.textLight,
    borderRadius: 18,
    padding: 16,
    minHeight: 360, // ✅ fixed consistent height
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    marginVertical: 8,
  },

  avatar: {
    width: ms(60),
    height: ms(60),
    borderRadius: Radius.round,
    alignSelf: "center",
    marginBottom: 10,
  },

  name: {
    flexShrink: 1,
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.gray800,
    textAlign: "center",
    marginBottom: 6,
  },

  comment: {
    flexShrink: 1,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.regular,
    fontStyle: "italic",
    color: Colors.gray600,
    textAlign: "center",
    marginBottom: 10,
    paddingHorizontal: 8,
  },

  foodRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 10,
  },

  foodItem: {
    alignItems: "center",
    marginHorizontal: 6,
  },

  foodImg: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },

  foodName: {
    maxWidth: 84,
    fontSize: fs(10),
    marginTop: 4,
    color: "#666",
  },

  ratingRow: {
    flexDirection: "row",
    justifyContent: "center",
  },

  date: {
    fontSize: fs(11),
    color: "#999",
    textAlign: "center",
  },

  replyContainer: {
    width: "100%",
  },

  replyLabel: {
    fontSize: fs(10),
    color: Colors.gray600,
    marginBottom: 4,
  },

  replyBubble: {
    backgroundColor: Colors.gray50,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    width: "100%", // ✅ full width reply
  },

  replyText: {
    flexShrink: 1,
    fontSize: fs(12),
    color: Colors.darkGreen,
  },

  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 12,
  },

  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  replyBtn: {
    backgroundColor: Colors.lightBackground,
    paddingVertical: 8,
    minWidth: 64,
    paddingHorizontal: 12,
    borderRadius: 6,
  },

  replyBtnText: {
    color: Colors.darkGreen,
    fontSize: fs(12),
    fontWeight: "600",
  },

  editBtn: {
    backgroundColor: Colors.lightBackground,
    paddingVertical: 8,
    minWidth: 64,
    paddingHorizontal: 12,
    borderRadius: 6,
  },

  editText: {
    fontSize: fs(12),
    color: Colors.darkGreen,
    fontWeight: "600",
  },

  iconRow: {
    flexDirection: "row",
    gap: 14,
  },

  imageWrapper: {
    position: "relative",
  },

  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(46, 55, 42, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: Radius.round,
  },

  overlayText: {
    color: Colors.textLight,
    fontSize: fs(12),
    fontWeight: "600",
  },
});
