import FoodCard from "@/components/common/FoodCard";
import GradientScreen from "@/components/layout/ScreenLayout";
import React from "react";
import { Text, View } from "react-native";

const orders = () => {
  return (
    <GradientScreen>
      <FoodCard
        image={require("@/assets/png/dish.png")}
        title="Tomato Soup"
        description="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
        price={150}
        oldPrice={150}
        discountText="30% OFF"
        rating={4.5}
        ratingCount={334}
        time="15 mins"
        distance="1 km"
        primaryActionText="Edit"
        secondaryActionText="Delete"
        onPrimaryPress={() => console.log("Edit")}
        onSecondaryPress={() => console.log("Delete")}
      />
    </GradientScreen>
  );
};

export default orders;
