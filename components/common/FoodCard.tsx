import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle, Typography } from "@/theme";

type FoodCardProps = {
  image: any;
  title: string;
  description?: string;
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
  secondaryActionText,
  onPrimaryPress,
  onSecondaryPress,
}: FoodCardProps) {
  return (
    <TouchableOpacity activeOpacity={0.9}>
      <View style={styles.card}>
        {/* LEFT — 30% */}
        <View style={styles.left}>
          <Image source={image} style={styles.image} />

          {discountText && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{discountText}</Text>
            </View>
          )}

          <View style={styles.priceRow}>
            {oldPrice && <Text style={styles.oldPrice}>₹{oldPrice}</Text>}
            <Text style={styles.price}>₹{price}</Text>
          </View>

          <View style={styles.metaRow}>
            {time && <Text style={styles.metaText}>{time}</Text>}
            {distance && <Text style={styles.metaText}> • {distance}</Text>}
          </View>
        </View>

        {/* RIGHT — 70% */}
        <View style={styles.right}>
          <View>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>

            <Text style={styles.description} numberOfLines={2}>
              {description}
            </Text>
          </View>

          <View>
            <View style={styles.ratingRow}>
              <View style={styles.iconWrapper}>
                <Ionicons name="star" size={14} color={Colors.primary} />
              </View>

              <Text style={styles.ratingText}>
                {Number(rating || 0).toFixed(1)}
              </Text>
              <Text style={styles.ratingCount}>({ratingCount})</Text>
            </View>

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
      </View>
    </TouchableOpacity>
  );
}
const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    backgroundColor: Colors.lightBackground,
    elevation: 3,
  },

  /* LEFT */
  left: {
    flex: 3,
    backgroundColor: Colors.lightBackground,
    padding: 12,
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  image: {
    width: 100,
    height: 100,
    resizeMode: "cover",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
  },

  badge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 6,
  },

  badgeText: {
    fontSize: 11,
    color: "#FFF",
    fontFamily: fontStyle.medium,
  },

  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
  },

  oldPrice: {
    fontSize: Typography.body,
    color: Colors.gray600,
    fontFamily: fontStyle.semiBold,
    textDecorationLine: "line-through",
  },

  price: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  metaText: {
    fontSize: 11,
    color: Colors.gray600,
  },

  /* RIGHT */
  right: {
    flex: 7,
    paddingVertical: 14,
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },

  title: {
    fontSize: Typography.h3,
    lineHeight: Typography.h1,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginBottom: 6,
  },

  description: {
    fontSize: Typography.small,
    lineHeight: Typography.h2,
    color: Colors.gray600,
    fontFamily: fontStyle.medium,
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconWrapper: {
    justifyContent: "center",
    alignItems: "center",
    marginRight: 4,
  },
  star: {
    marginRight: 4,
  },

  ratingText: {
    fontSize: 14,
    marginTop: 1,
    fontFamily: fontStyle.medium,
    color: Colors.primary,
    marginRight: 4,
    lineHeight: 16, // 👈 important
  },

  ratingCount: {
    fontSize: 13,
    color: Colors.gray600,
  },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
  },

  deleteText: {
    fontSize: Typography.body,
    color: Colors.brandRed,
    fontFamily: fontStyle.medium,
  },

  editBtn: {
    backgroundColor: Colors.lightBackground,
    paddingHorizontal: 24,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
  },

  editText: {
    fontSize: Typography.small,
    color: Colors.primary,
    fontFamily: fontStyle.medium,
  },
});
