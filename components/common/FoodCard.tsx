import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type FoodCardProps = {
  image: any;
  title: string;
  description: string;
  price: number;
  oldPrice?: number;
  discountText?: string;
  rating?: number;
  ratingCount?: number;
  time?: string;
  distance?: string;
  primaryActionText?: string;
  secondaryActionText?: string;
  onPrimaryPress?: () => void;
  onSecondaryPress?: () => void;
};

export default function FoodCard({
  image,
  title,
  description,
  price,
  oldPrice,
  discountText,
  rating = 0,
  ratingCount = 0,
  time,
  distance,
  primaryActionText = "Edit",
  secondaryActionText = "Delete",
  onPrimaryPress,
  onSecondaryPress,
}: FoodCardProps) {
  return (
    <View style={styles.card}>
      {/* IMAGE */}
      <Image source={image} style={styles.image} />

      {/* CONTENT */}
      <View style={styles.content}>
        {/* TITLE */}
        <Text style={styles.title}>{title}</Text>

        {/* DESCRIPTION */}
        <Text style={styles.description} numberOfLines={2}>
          {description}
        </Text>

        {/* META */}
        <View style={styles.metaRow}>
          {time && <Text style={styles.metaText}>{time}</Text>}
          {distance && <Text style={styles.metaText}>• {distance}</Text>}
        </View>

        {/* PRICE */}
        <View style={styles.priceRow}>
          {oldPrice && <Text style={styles.oldPrice}>₹{oldPrice}</Text>}
          <Text style={styles.price}>₹{price}</Text>
        </View>

        {/* DISCOUNT */}
        {discountText && <Text style={styles.discount}>{discountText}</Text>}

        {/* RATING */}
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={14} color="#2E7D32" />
          <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
          <Text style={styles.ratingCount}>({ratingCount})</Text>
        </View>

        {/* ACTIONS */}
        <View style={styles.actions}>
          <TouchableOpacity onPress={onSecondaryPress}>
            <Text style={styles.deleteText}>{secondaryActionText}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.editBtn} onPress={onPrimaryPress}>
            <Text style={styles.editText}>{primaryActionText}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#EFFFF0",
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
  },

  image: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 12,
  },

  content: {
    flex: 1,
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1C1C1C",
  },

  description: {
    fontSize: 12,
    color: "#666",
    marginVertical: 4,
  },

  metaRow: {
    flexDirection: "row",
    marginBottom: 6,
  },

  metaText: {
    fontSize: 11,
    color: "#999",
  },

  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  oldPrice: {
    fontSize: 12,
    color: "#999",
    textDecorationLine: "line-through",
  },

  price: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1C1C1C",
  },

  discount: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2E7D32",
    marginVertical: 4,
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  ratingText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2E7D32",
  },

  ratingCount: {
    fontSize: 11,
    color: "#777",
  },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },

  deleteText: {
    fontSize: 13,
    color: "#E53935",
    fontWeight: "600",
  },

  editBtn: {
    borderWidth: 1,
    borderColor: "#4CAF50",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },

  editText: {
    fontSize: 13,
    color: "#2E7D32",
    fontWeight: "600",
  },
});
