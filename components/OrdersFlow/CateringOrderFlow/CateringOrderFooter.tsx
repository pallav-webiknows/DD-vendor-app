
import CateringOrderDecision from "./CateringOrderDecision";
import MarkOrderReady from "./MarkOrderReady";
import { Text, View } from "react-native";
import { Colors, fontStyle, Typography } from "@/theme";
import MarkOrderOutForDelivery from "./MarkOrderOutDelivery";
import MarkOrderDelivered from "./MarkOrderDeliverd";

type Props = {
  status?: string;
  orderId?: string;
  branchId?: number;
  eventId?: number;
  decisionAt?: string | null;
  createdAt?: string | null;
  orderData?:any;
};

export default function CateringOrderStatusFooter({
  status,
  orderId,
  branchId,
  eventId,
  orderData,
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
          orderData={orderData}
        />
      );

    case "ready":
      return (
        <MarkOrderOutForDelivery
          eventId={eventId}
          orderId={orderId}
          branchId={branchId}
        />
      );
    case "on_way":
      return (
       <MarkOrderDelivered
          eventId={eventId}
          orderId={orderId}
          branchId={branchId}
          orderData={orderData}
        />
      );
    default:
      return null;
  }
}
