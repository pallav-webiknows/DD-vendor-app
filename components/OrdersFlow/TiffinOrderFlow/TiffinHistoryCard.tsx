// import React, { useState } from "react";

import GradientScreen from "@/components/layout/ScreenLayout"
import { View, Text } from "react-native"


// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
// } from "react-native";

// import { Ionicons } from "@expo/vector-icons";

// import { Colors } from "@/theme";

// const TiffinOrderCard = ({
//   order,
// }: any) => {
//   const [showMenu, setShowMenu] =
//     useState(false);

//   const isSubscription =
//     order.is_subscription_order === 1;

//   const isVeg = order.is_veg === 1;

//   const isActive =
//     order.subscription_status ===
//     "active";

//   const formatDate = (
//     date: string
//   ) => {
//     return new Date(
//       date
//     ).toLocaleDateString("en-IN", {
//       day: "numeric",
//       month: "short",
//     });
//   };

//   return (
//     <TouchableOpacity
//       activeOpacity={0.85}
//       style={styles.card}
//     >
//       {/* TOP */}

//       <View style={styles.topRow}>
//         <View style={styles.leftTop}>
//           <View
//             style={[
//               styles.dot,
//               {
//                 backgroundColor:
//                   isVeg
//                     ? "#22c55e"
//                     : "#ef4444",
//               },
//             ]}
//           />

//           <Text style={styles.type}>
//             {isVeg
//               ? "VEG"
//               : "NON VEG"}
//           </Text>

//           <View style={styles.mealChip}>
//             <Text
//               style={
//                 styles.mealText
//               }
//             >
//               {order.selected_food?.toUpperCase()}
//             </Text>
//           </View>
//         </View>

//         <View
//           style={[
//             styles.statusChip,
//             {
//               backgroundColor:
//                 isActive
//                   ? "#dcfce7"
//                   : "#f3f4f6",
//             },
//           ]}
//         >
//           <Text
//             style={[
//               styles.statusText,
//               {
//                 color: isActive
//                   ? "#15803d"
//                   : "#6b7280",
//               },
//             ]}
//           >
//             {isActive
//               ? "ACTIVE"
//               : "CLOSED"}
//           </Text>
//         </View>
//       </View>

//       {/* TITLE */}

//       <Text style={styles.title}>
//         {order.tiffin_name}
//       </Text>

//       {/* CUSTOMER */}

//       <View style={styles.infoRow}>
//         <Ionicons
//           name="person-outline"
//           size={15}
//           color="#6b7280"
//         />

//         <Text style={styles.infoText}>
//           {
//             order.customer_name
//           }
//         </Text>
//       </View>

//       {/* DATE */}

//       <View style={styles.infoRow}>
//         <Ionicons
//           name="calendar-outline"
//           size={15}
//           color="#6b7280"
//         />

//         <Text style={styles.infoText}>
//           {formatDate(
//             order.from_date
//           )}{" "}
//           →{" "}
//           {formatDate(
//             order.to_date
//           )}
//         </Text>
//       </View>

//       {/* SLOT */}

//       <View style={styles.infoRow}>
//         <Ionicons
//           name="time-outline"
//           size={15}
//           color="#6b7280"
//         />

//         <Text style={styles.infoText}>
//           {
//             order.time_slot_start
//           }{" "}
//           -{" "}
//           {order.time_slot_end}
//         </Text>
//       </View>

//       {/* DIVIDER */}

//       <View style={styles.divider} />

//       {/* BOTTOM */}

//       <View style={styles.bottomRow}>
//         <View>
//           <Text style={styles.amount}>
//             ₹
//             {Number(
//               order.total_payment
//             ).toFixed(0)}
//           </Text>

//           <Text style={styles.small}>
//             {isSubscription
//               ? "Subscription"
//               : "Single Order"}
//           </Text>
//         </View>

//         <View
//           style={styles.rightBottom}
//         >
//           <TouchableOpacity
//             onPress={() =>
//               setShowMenu(
//                 !showMenu
//               )
//             }
//           >
//             <Text
//               style={
//                 styles.menuText
//               }
//             >
//               View Menu
//             </Text>
//           </TouchableOpacity>

//           <Text
//             style={styles.orderId}
//           >
//             #{order.order_id}
//           </Text>
//         </View>
//       </View>

//       {/* MENU */}

//       {showMenu &&
//         order.tiffin_items
//           ?.length > 0 && (
//           <View
//             style={
//               styles.menuContainer
//             }
//           >
//             {order.tiffin_items.map(
//               (
//                 item: any,
//                 index: number
//               ) => (
//                 <View
//                   key={index}
//                   style={
//                     styles.menuItem
//                   }
//                 >
//                   <Text>
//                     •{" "}
//                     {item.name ||
//                       "Food Item"}
//                   </Text>
//                 </View>
//               )
//             )}
//           </View>
//         )}
//     </TouchableOpacity>
//   );
// };

// export default TiffinOrderCard;

// const styles = StyleSheet.create({
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 20,
//     padding: 16,
//     marginBottom: 16,
//     elevation: 3,
//   },

//   topRow: {
//     flexDirection: "row",
//     justifyContent:
//       "space-between",
//     alignItems: "center",
//   },

//   leftTop: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },

//   dot: {
//     width: 10,
//     height: 10,
//     borderRadius: 999,
//   },

//   type: {
//     fontSize: 11,
//     fontWeight: "700",
//   },

//   mealChip: {
//     backgroundColor: "#eef2ff",
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 999,
//   },

//   mealText: {
//     fontSize: 11,
//     color: "#3730a3",
//     fontWeight: "600",
//   },

//   statusChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 5,
//     borderRadius: 999,
//   },

//   statusText: {
//     fontSize: 11,
//     fontWeight: "700",
//   },

//   title: {
//     fontSize: 18,
//     fontWeight: "700",
//     marginTop: 14,
//     marginBottom: 14,
//   },

//   infoRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//     marginBottom: 8,
//   },

//   infoText: {
//     color: "#4b5563",
//     fontSize: 13,
//   },

//   divider: {
//     height: 1,
//     backgroundColor: "#f3f4f6",
//     marginVertical: 14,
//   },

//   bottomRow: {
//     flexDirection: "row",
//     justifyContent:
//       "space-between",
//     alignItems: "center",
//   },

//   amount: {
//     fontSize: 22,
//     fontWeight: "700",
//   },

//   small: {
//     color: "#6b7280",
//     marginTop: 2,
//     fontSize: 12,
//   },

//   rightBottom: {
//     alignItems: "flex-end",
//   },

//   menuText: {
//     color: "#2563eb",
//     fontWeight: "600",
//   },

//   orderId: {
//     marginTop: 6,
//     color: "#9ca3af",
//     fontSize: 12,
//   },

//   menuContainer: {
//     marginTop: 16,
//     backgroundColor: "#f9fafb",
//     padding: 12,
//     borderRadius: 12,
//   },

//   menuItem: {
//     marginBottom: 6,
//   },
// });

const TiffinHistoryCard = () => {
  return (
  <GradientScreen>
    <View>
        <Text>TiffinHistoryCard under Development</Text>
    </View>
  </GradientScreen>
  )
} 

export default TiffinHistoryCard