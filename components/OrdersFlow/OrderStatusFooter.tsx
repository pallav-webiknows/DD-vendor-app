import Preparing from "./OrderFooterPreparing";
import Ready from "./OrderFooterReady";
import PickedUp from "./OrderFooterPickedUp";
import Delivered from "./OrderFooterDelivered";

export default function OrderStatusFooter({ stage, ...props }) {
  switch (stage) {
    case "PREPARING":
      return <Preparing {...props} />;

    case "READY":
      return <Ready {...props} />;

    case "PICKED_UP":
      return <PickedUp {...props} />;

    case "DELIVERED":
      return <Delivered />;

    default:
      return null;
  }
}
