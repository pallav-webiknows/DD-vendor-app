import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle, Typography } from "@/theme";
import { fs } from "@/utils/scale";

type FoodCardProps = {
  width?: number;
  image?: any;
  title: string;
  titleIcon?: React.ReactNode;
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
  width,
  image,
  title,
  titleIcon,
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
    <TouchableOpacity activeOpacity={0.9} style={width ? { width } : undefined}>
      <View style={styles.card}>
        {/* LEFT */}
        <View style={styles.left}>
          {image ? (
            <Image source={image} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="image-outline" size={32} color={Colors.gray600} />
            </View>
          )}

          {discountText && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{discountText}</Text>
            </View>
          )}

          <View style={styles.priceRow}>
            {oldPrice !== undefined && (
              <Text style={styles.oldPrice} numberOfLines={1}>
                ₹{oldPrice}
              </Text>
            )}

            <Text style={styles.price} numberOfLines={1}>
              ₹{price}
            </Text>
          </View>

          {(time || distance) && (
            <View style={styles.metaRow}>
              {time && (
                <Text style={styles.metaText} numberOfLines={1}>
                  {time}
                </Text>
              )}

              {time && distance && (
                <Text style={styles.metaText} numberOfLines={1}>
                  {" • "}
                </Text>
              )}

              {distance && (
                <Text style={styles.metaText} numberOfLines={1}>
                  {distance}
                </Text>
              )}
            </View>
          )}
        </View>

        {/* RIGHT */}
        <View style={styles.right}>
          <View>
            {/* TITLE */}
            <View style={styles.titleRow}>
              {titleIcon && <View style={styles.titleIcon}>{titleIcon}</View>}

              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
            </View>

            {description && (
              <Text style={styles.description} numberOfLines={2}>
                {description}
              </Text>
            )}
          </View>

          <View>
            {/* RATING */}
            <View style={styles.ratingRow}>
              <View style={styles.iconWrapper}>
                <Ionicons name="star" size={14} color={Colors.primary} />
              </View>

              <Text style={styles.ratingText}>
                {Number(rating || 0).toFixed(1)}
              </Text>

              {ratingCount > 0 && (
                <Text style={styles.ratingCount}>({ratingCount})</Text>
              )}
            </View>

            {/* ACTIONS */}
            <View style={styles.actions}>
              {secondaryActionText && (
                <TouchableOpacity onPress={onSecondaryPress} hitSlop={8}>
                  <Text style={styles.deleteText}>{secondaryActionText}</Text>
                </TouchableOpacity>
              )}

              {primaryActionText && (
                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={onPrimaryPress}
                  hitSlop={8}
                >
                  <Text style={styles.editText}>{primaryActionText}</Text>
                </TouchableOpacity>
              )}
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
    width: "100%",
    minWidth: 0,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    backgroundColor: Colors.lightBackground,
    elevation: 3,
  },

  left: {
    flex: 0.4,
    minWidth: 0,
    backgroundColor: Colors.lightBackground,
    padding: 12,
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  image: {
    width: "100%",
    aspectRatio: 1,
    resizeMode: "cover",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
  },

  imagePlaceholder: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gray300,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.gray100,
  },

  badge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 6,
  },

  badgeText: {
    fontSize: fs(11),
    color: "#FFF",
    fontFamily: fontStyle.medium,
  },

  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    minWidth: 0,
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
    minWidth: 0,
  },

  metaText: {
    fontSize: fs(11),
    color: Colors.gray600,
  },

  right: {
    flex: 0.6,
    minWidth: 0,
    paddingVertical: 14,
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginBottom: 6,
  },

  titleIcon: {
    marginRight: 6,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  title: {
    flex: 1,
    fontSize: Typography.h3,
    lineHeight: Typography.h1,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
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
    minWidth: 0,
  },

  iconWrapper: {
    justifyContent: "center",
    alignItems: "center",
    marginRight: 4,
  },

  ratingText: {
    fontSize: fs(14),
    marginTop: 1,
    fontFamily: fontStyle.medium,
    color: Colors.primary,
    marginRight: 4,
    lineHeight: Typography.body,
  },

  ratingCount: {
    fontSize: fs(13),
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
    minWidth: 64,
    paddingHorizontal: 12,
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
