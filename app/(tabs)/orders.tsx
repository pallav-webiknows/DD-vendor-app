import FoodCard from "@/components/common/FoodCard";
import GradientScreen from "@/components/layout/ScreenLayout";
import React from "react";
import { FlatList, Text, View } from "react-native";
const foodList = [
  {
    id: "1",
    image: require("@/assets/png/dish.png"),
    title: "Tomato Soup",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    price: 150,
    oldPrice: 200,
    discountText: "25% OFF",
    rating: 4.5,
    ratingCount: 334,
    time: "15 mins",
    distance: "1 km",
  },
  {
    id: "2",
    image: require("@/assets/png/dish.png"),
    title: "Veg Burger",
    description: "Crispy veg patty with fresh lettuce and sauce.",
    price: 120,
    oldPrice: 160,
    discountText: "20% OFF",
    rating: 4.2,
    ratingCount: 210,
    time: "20 mins",
    distance: "1.5 km",
  },
  {
    id: "3",
    image: require("@/assets/png/dish.png"),
    title: "Paneer Tikka",
    description: "Grilled paneer cubes with Indian spices.",
    price: 220,
    oldPrice: 260,
    discountText: "15% OFF",
    rating: 4.7,
    ratingCount: 540,
    time: "25 mins",
    distance: "2 km",
  },
  {
    id: "6",
    image: require("@/assets/png/dish.png"),
    title: "Paneer Tikka",
    description: "Grilled paneer cubes with Indian spices.",
    price: 220,
    oldPrice: 260,
    discountText: "15% OFF",
    rating: 4.7,
    ratingCount: 540,
    time: "25 mins",
    distance: "2 km",
  },
  {
    id: "4",
    image: require("@/assets/png/dish.png"),
    title: "Paneer Tikka",
    description: "Grilled paneer cubes with Indian spices.",
    price: 220,
    oldPrice: 260,
    discountText: "15% OFF",
    rating: 4.7,
    ratingCount: 540,
    time: "25 mins",
    distance: "2 km",
  },
  {
    id: "5",
    image: require("@/assets/png/dish.png"),
    title: "Paneer Tikka",
    description: "Grilled paneer cubes with Indian spices.",
    price: 220,
    oldPrice: 260,
    discountText: "15% OFF",
    rating: 4.7,
    ratingCount: 540,
    time: "25 mins",
    distance: "2 km",
  },
];

const Orders = () => {
  return (
    <GradientScreen>
      <FlatList
        data={foodList}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <FoodCard
            image={item.image}
            title={item.title}
            description={item.description}
            price={item.price}
            oldPrice={item.oldPrice}
            discountText={item.discountText}
            rating={item.rating}
            ratingCount={item.ratingCount}
            time={item.time}
            distance={item.distance}
            primaryActionText="Edit"
            secondaryActionText="Delete"
            onPrimaryPress={() => console.log("Edit", item.id)}
            onSecondaryPress={() => console.log("Delete", item.id)}
          />
        )}
      />
    </GradientScreen>
  );
};

export default Orders;
