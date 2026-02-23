// components/FoodCard.js

import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle, Radius, Spacing, Typography } from "@/theme";
import { ms, Scale } from "react-native-size-matters";

const FoodCard = ({ name, date, orderCount, rating, image, width }) => {
  const renderStars = () => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating - fullStars >= 0.5;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Ionicons key={`full-${i}`} name="star" size={16} color="#FFC107" />,
      );
    }

    if (hasHalf) {
      stars.push(
        <Ionicons key="half" name="star-half" size={16} color="#FFC107" />,
      );
    }

    while (stars.length < 5) {
      stars.push(
        <Ionicons
          key={`empty-${stars.length}`}
          name="star-outline"
          size={16}
          color="#FFC107"
        />,
      );
    }

    return stars;
  };

  return (
    <View style={[styles.card, { width }]}>
      <Image source={{ uri: image }} style={styles.image} />

      <Text style={styles.name}>{name}</Text>

      <Text style={styles.subText}>
        {date} • {orderCount} order
      </Text>

      <View style={styles.ratingContainer}>{renderStars()}</View>
    </View>
  );
};

export default FoodCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor:Colors.lightBackground,
    borderRadius: Radius.sm,
    paddingVertical:Spacing.sm,
    paddingHorizontal:Spacing.md,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
image: {
  width: "100%",
  aspectRatio: 1,
  borderRadius: Radius.sm,
  resizeMode: "cover",
  marginBottom: 10,
},
  name: {
    fontSize:Typography.body,
    color: Colors.textDark,
    fontFamily:fontStyle.regular,
    marginBottom: 4,
  },
  subText: {
    fontSize: Typography.tiny,
    color: Colors.gray600,
    marginBottom: 8,
    fontFamily:fontStyle.regular
  },
  ratingContainer: {
    flexDirection: "row",
  },
});
