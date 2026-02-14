import Preparing from "./OrderFooterPreparing";
import Ready from "./OrderFooterReady";
import PickedUp from "./OrderFooterPickedUp";
import Delivered from "./OrderFooterDelivered";

type Props = {
  status: string;
  orderId: string;
  branchId: number;
  preparationTime: number;
};

export default function OrderStatusFooter({
  status,
  orderId,
  branchId,
  preparationTime,
}: Props) {
  switch (status) {
    case "pending":
      return <Preparing orderId={orderId} branchId={branchId} />;

    case "preparing":
      return (
        <Ready
          orderId={orderId}
          branchId={branchId}
          preparationTime={preparationTime}
        />
      );

    case "ready":
      return <PickedUp />;

    case "picked_up":
      return <Delivered />;

    case "delivered":
      return <Delivered />;

    default:
      return null;
  }
}
