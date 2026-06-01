import RestaurantHistoryCard from "../components/OrdersFlow/ItemsCardHistory";
import CateringHistoryCard from "../components/OrdersFlow/CateringOrderFlow/OrderHistoryCard";
// import TiffinHistoryCard from "@/components/...";
// import HomeChefHistoryCard from "@/components/...";

import {
  mapRestaurantHistory,
  mapCateringHistory,
  mapTiffinHistory,
  mapHomeChefHistory,
} from "@/utils/orderHistoryMappers";

export const ORDER_HISTORY_CONFIG = {
  1: {
    title: "Restaurant Order History",
    card: RestaurantHistoryCard,
    mapper: mapRestaurantHistory,
  },

  2: {
    title: "Tiffin Order History",
    card: TiffinHistoryCard,
    mapper: mapTiffinHistory,
  },

  3: {
    title: "Catering Order History",
    card: CateringHistoryCard,
    mapper: mapCateringHistory,
  },

  4: {
    title: "Home Chef Order History",
    card: HomeChefHistoryCard,
    mapper: mapHomeChefHistory,
  },
};