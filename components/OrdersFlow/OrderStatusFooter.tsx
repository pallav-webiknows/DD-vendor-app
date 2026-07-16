import Preparing from "./OrderFooterPreparing";
import Ready from "./OrderFooterReady";
import PickedUp from "./OrderFooterPickedUp";
import Delivered from "./OrderFooterDelivered";

type Props = {
  status?: string;
  orderId?: string;
  branchId?: number;
  preparationTime?: number;
  decisionAt?: string | null;
  createdAt?: string | null;
  refreshPending?: () => void;
  delivery?: {
    id: number;
    name: string;
    phone: string;
    vehicle?: {
      licencePlate: string;
      model: string;
    };
  } | null;
};

export default function OrderStatusFooter({
  status,
  orderId,
  branchId,
  preparationTime,
  decisionAt,
  delivery,
  createdAt,
  refreshPending,
}: Props) {
  switch (status) {
    case "pending":
    case "upcoming":
      return (
        <Preparing
          orderId={orderId}
          branchId={branchId}
          refreshPending={refreshPending}
        />
      );

    case "preparing":
      return (
        <Ready
          key={`${orderId}-${decisionAt}-${createdAt}`}
          orderId={orderId}
          branchId={branchId}
          preparationTime={preparationTime}
          decisionAt={decisionAt}
          createdAt={createdAt}
          refreshPending={refreshPending}
        />
      );

    case "ready":
      return (
        <PickedUp
          orderId={orderId}
          branchId={branchId}
          delivery={delivery}
          refreshPending={refreshPending}
        />
      );

    case "picked_up":
      return <Delivered />;
    default:
      return null;
  }
}
