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
      return <PickedUp {...props}   riderName="Boku"
  etaMinutes={3}
  otp="262602"
  onTrack={() => navigation.navigate("TrackOrder")}
  onCall={() => Linking.openURL("tel:9876543210")} />;

    case "DELIVERED":
      return <Delivered />;

    default:
      return null;
  }
}
