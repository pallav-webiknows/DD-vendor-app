import Preparing from "./OrderFooterPreparing";
import Ready from "./OrderFooterReady";
import PickedUp from "./OrderFooterPickedUp";
import Delivered from "./OrderFooterDelivered";

type Props = {
  status: string;
  orderId: string;
  branchId: number;
  preparationTime: number;
  decisionAt?: string | null;
  createdAt?: string | null; // ✅ fallback support
};

export default function OrderStatusFooter({
  status,
  orderId,
  branchId,
  preparationTime,
  decisionAt,
}: Props) {
  const createdAt = Date.now();
  switch (status) {
    case "pending":
      return <Preparing orderId={orderId} branchId={branchId} />;

    case "preparing":
      return (
        <Ready
          orderId={orderId}
          branchId={branchId}
          preparationTime={preparationTime}
          decisionAt={decisionAt}
          createdAt={createdAt}
        />
      );

    case "ready":
      return <PickedUp />;

    case "picked_up":
      return <Delivered />;
    default:
      return null;
  }
}
