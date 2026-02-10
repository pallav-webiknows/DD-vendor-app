import Preparing from "./OrderFooterPreparing";
import Ready from "./OrderFooterReady";
import PickedUp from "./OrderFooterPickedUp";
import Delivered from "./OrderFooterDelivered";

export default function OrderStatusFooter({ stage, ...props }) {
  switch (stage) {
    case "pending":
      return <Preparing onAccept={""} onReject={""} {...props} />;

    case "preparing":
      return <Ready {...props} />;

    case "ready":
      return (
        <PickedUp
          {...props}
          riderName="Boku"
          etaMinutes={3}
          otp="262602"
          onTrack={() => navigation.navigate("TrackOrder")}
          onCall={() => Linking.openURL("tel:9876543210")}
        />
      );

    case "picked_up":
      return <Delivered />;

    case "delivered":
      return <Delivered />;

    default:
      return null;
  }
}
