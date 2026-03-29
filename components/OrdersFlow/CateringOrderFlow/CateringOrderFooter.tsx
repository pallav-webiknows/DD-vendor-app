import Preparing from "../OrderFooterPreparing";
import Ready from "../OrderFooterReady";
import PickedUp from "../OrderFooterPickedUp";
import Delivered from "../OrderFooterDelivered";
import CateringOrderDecision from "./CateringOrderDecision";
import MarkOrderReady from "./MarkOrderReady";
import { Text, View } from "react-native";
import { Colors, fontStyle, Typography } from "@/theme";

type Props = {
  status?: string;
  orderId?: string;
  branchId?: number;
  eventId?: number;
  decisionAt?: string | null;
  createdAt?: string | null;
};

export default function CateringOrderStatusFooter({
  status,
  orderId,
  branchId,
  eventId,
  decisionAt,
}: Props) {
  const createdAt = Date.now();
  switch (status) {
    case "pending":
      return (
        <CateringOrderDecision
          eventId={eventId}
          orderId={orderId}
          branchId={branchId}
        />
      );

    case "preparing":
      return (
        <MarkOrderReady
          eventId={eventId}
          orderId={orderId}
          branchId={branchId}
        />
      );

    case "ready":
      return (
        <View
          style={{
            padding: 16,
            justifyContent: "center",
            backgroundColor: Colors.lightBackground,
            borderRadius: 12,
            marginTop: 8,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: Typography.body,
              color: Colors.darkGreen,
              fontFamily: fontStyle.semiBold,
            }}
          >
            Delivery boy take this order soon
          </Text>
        </View>
      );
    case "on_way":
      return (
        <View
          style={{
            padding: 16,
            justifyContent: "center",
            backgroundColor: Colors.lightBackground,
            borderRadius: 12,
            marginTop: 8,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: Typography.body,
              color: Colors.darkGreen,
              fontFamily: fontStyle.semiBold,
            }}
          >
            Order is on the way to customer
          </Text>
        </View>
      );
    default:
      return null;
  }
}
