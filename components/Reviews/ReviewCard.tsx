import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle, Radius, Spacing, Typography } from "@/theme";
import { ms } from "react-native-size-matters";

const ReviewCard = ({ data, width = 280, onReply }: any) => {
  console.log("ReviewCard data", data);
  return (
    <View style={[styles.card, { width }]}>
      <Image source={{ uri: data.avatar }} style={styles.avatar} />

      {/* Name */}
      <Text style={styles.name}>{data.name}</Text>

      {/* Comment */}
      <Text numberOfLines={3} style={styles.comment}>
        {data.comment}
      </Text>

      {/* Food images */}
      {/* Food images */}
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

              {food.itemName ? (
                <Text style={styles.foodName}>{food.itemName}</Text>
              ) : null}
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

      <Text style={styles.date}>{data.date}</Text>

      {/* Reply bubble */}
      {data.reply ? (
        <View style={styles.replyBubble}>
          <Text style={styles.replyText}>{data.reply}</Text>
        </View>
      ) : null}

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.deleteBtn}>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>

        {!data.reply && (
          <TouchableOpacity style={styles.replyBtn} onPress={onReply}>
            <Text style={styles.replyBtnText}>Reply</Text>
          </TouchableOpacity>
        )}

        <View style={styles.iconRow}>
          <Ionicons name="heart-outline" size={24} />
          <Ionicons name="share-social-outline" size={24} />
        </View>
      </View>
    </View>
  );
};

export default ReviewCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.textLight,
    borderRadius: Spacing.lg,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    margin: Spacing.xs,
  },

  avatar: {
    width: ms(60),
    height: ms(60),
    borderRadius: Radius.round,
    marginBottom: Spacing.md,
  },

  name: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.gray800,
    marginBottom: Spacing.sm,
  },

  comment: {
    fontSize: Typography.tiny,
    fontFamily: fontStyle.regular,
    color: Colors.gray600,
    textAlign: "center",
    paddingHorizontal: 10,
  },

  foodRow: {
    flexDirection: "row",
    marginVertical: 12,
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
    fontSize: 10,
    marginTop: 4,
    color: "#666",
  },

  ratingRow: {
    flexDirection: "row",
    marginVertical: 4,
  },

  date: {
    fontSize: 11,
    color: "#999",
    marginBottom: 8,
  },

  replyBubble: {
    backgroundColor: "#E8F5E9",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginTop: 8,
  },

  replyText: {
    fontSize: 11,
    color: "#2E7D32",
    textAlign: "center",
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    width: "100%",
    justifyContent: "space-between",
  },

  deleteBtn: {
    backgroundColor: Colors.gray50,
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 6,
  },

  deleteText: {
    color: Colors.brandRed,
    fontFamily: fontStyle.regular,
    fontSize: 12,
  },

  replyBtn: {
    backgroundColor: Colors.green50,
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 6,
  },

  replyBtnText: {
    color: Colors.darkGreen,
    fontWeight: "600",
    fontFamily: fontStyle.regular,
    fontSize: 12,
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
    fontSize: Typography.body,
    fontFamily: fontStyle.regular,
  },
});
