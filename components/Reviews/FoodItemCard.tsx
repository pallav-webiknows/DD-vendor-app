// components/FoodCard.js

import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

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
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  image: {
    width: "100%",
    height: 150,
    borderRadius: 12,
    resizeMode: "cover",
    marginBottom: 10,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
    marginBottom: 4,
  },
  subText: {
    fontSize: 12,
    color: "#8E8E93",
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: "row",
  },
});
