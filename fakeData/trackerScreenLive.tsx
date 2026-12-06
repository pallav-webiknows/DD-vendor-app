import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import MapView, {
  Marker,
  Polyline,
  AnimatedRegion,
  Circle,
} from "react-native-maps";
import axios from "axios";
import { MaterialIcons } from "@expo/vector-icons";
import bikeImage from "../assets/images/boy.png";
import { fs } from "@/utils/scale";

const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;

export default function TrackingScreen({
  pickup,
  drop,
  driverLiveLocation,
  status = "DELIVERING",
}) {
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const [routeCoords, setRouteCoords] = useState([]);
  const [eta, setEta] = useState("");
  const [distance, setDistance] = useState("");

  // 🚴 Animated driver
  const driverPosition = useRef(
    new AnimatedRegion({
      latitude: driverLiveLocation.latitude,
      longitude: driverLiveLocation.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    }),
  ).current;

  // 🧠 Route cache (save API calls)
  const routeCache = useRef(null);

  // 📏 Distance helper
  const getDistance = (a, b) => {
    const dx = a.latitude - b.latitude;
    const dy = a.longitude - b.longitude;
    return Math.sqrt(dx * dx + dy * dy);
  };

  // 🛣️ Fetch route (ONLY ONCE)
  const fetchRoute = async () => {
    if (routeCache.current) {
      setRouteCoords(routeCache.current.coords);
      setEta(routeCache.current.eta);
      setDistance(routeCache.current.distance);
      return;
    }

    try {
      const res = await axios.get(
        "https://maps.googleapis.com/maps/api/directions/json",
        {
          params: {
            origin: `${pickup.latitude},${pickup.longitude}`,
            destination: `${drop.latitude},${drop.longitude}`,
            key: GOOGLE_API_KEY,
          },
        },
      );

      const route = res.data.routes[0];

      const decoded = decodePolyline(route.overview_polyline.points);

      const routeData = {
        coords: decoded,
        eta: route.legs[0].duration.text,
        distance: route.legs[0].distance.text,
      };

      routeCache.current = routeData;

      setRouteCoords(decoded);
      setEta(routeData.eta);
      setDistance(routeData.distance);

      mapRef.current?.fitToCoordinates(decoded, {
        edgePadding: { top: 120, right: 50, bottom: 250, left: 50 },
        animated: true,
      });
    } catch (err) {
      console.log(err);
    }
  };

  // 🔓 Decode polyline
  const decodePolyline = (t) => {
    let points = [];
    let index = 0,
      lat = 0,
      lng = 0;

    while (index < t.length) {
      let b,
        shift = 0,
        result = 0;
      do {
        b = t.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      let dlat = result & 1 ? ~(result >> 1) : result >> 1;
      lat += dlat;

      shift = 0;
      result = 0;
      do {
        b = t.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      let dlng = result & 1 ? ~(result >> 1) : result >> 1;
      lng += dlng;

      points.push({
        latitude: lat / 1e5,
        longitude: lng / 1e5,
      });
    }
    return points;
  };

  // 🚀 Smooth driver movement + smart zoom
  useEffect(() => {
    if (!driverLiveLocation) return;

    driverPosition
      .timing({
        latitude: driverLiveLocation.latitude,
        longitude: driverLiveLocation.longitude,
        duration: 800,
        useNativeDriver: false,
      })
      .start();

    markerRef.current?.animateMarkerToCoordinate(driverLiveLocation, 800);

    // 🎯 Smart zoom based on distance
    const distanceToDrop = getDistance(driverLiveLocation, drop);

    let zoomLevel = 16;
    if (distanceToDrop < 0.01) zoomLevel = 18;
    else if (distanceToDrop < 0.03) zoomLevel = 17;

    mapRef.current?.animateCamera({
      center: driverLiveLocation,
      zoom: zoomLevel,
      pitch: 45,
    });
  }, [driverLiveLocation]);

  useEffect(() => {
    fetchRoute();
  }, [pickup, drop]);

  const isNear = getDistance(driverLiveLocation, drop) < 0.01;

  const getStatusText = () => {
    switch (status) {
      case "PICKING":
        return "Rider going to restaurant 🍴";
      case "DELIVERING":
        return "Order on the way 🚴";
      case "DELIVERED":
        return "Delivered 🎉";
      default:
        return "";
    }
  };

  return (
    <View style={styles.container}>
      <MapView ref={mapRef} style={styles.map}>
        {/* 🍴 Pickup */}
        <Marker coordinate={pickup}>
          <MaterialIcons name="restaurant" size={28} color="#2E7D32" />
        </Marker>

        {/* 🏠 Drop */}
        <Marker coordinate={drop}>
          <MaterialIcons name="home" size={28} color="#1B5E20" />
        </Marker>

        {/* 🏍️ Driver */}
        <Marker.Animated ref={markerRef} coordinate={driverPosition}>
          <View style={styles.driverWrapper}>
            <View style={styles.glow} />
            <Image source={bikeImage} style={styles.bike} />
          </View>
        </Marker.Animated>

        {/* 🟢 Near radius */}
        {isNear && (
          <Circle
            center={driverLiveLocation}
            radius={80}
            strokeColor="rgba(0,200,83,0.4)"
            fillColor="rgba(0,200,83,0.15)"
          />
        )}

        {/* 🛣️ Premium route */}
        {routeCoords.length > 0 && (
          <>
            <Polyline
              coordinates={routeCoords}
              strokeWidth={8}
              strokeColor="#A5D6A7"
            />
            <Polyline
              coordinates={routeCoords}
              strokeWidth={4}
              strokeColor="#00C853"
            />
          </>
        )}
      </MapView>

      {/* 📦 Bottom Sheet */}
      <View style={styles.card}>
        <View style={styles.handle} />

        <Text style={styles.title}>{getStatusText()}</Text>

        <View style={styles.row}>
          <Text style={styles.meta}>{eta}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.meta}>{distance}</Text>
        </View>

        <View style={styles.progressBar}>
          <View style={styles.progress} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },

  driverWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },

  glow: {
    position: "absolute",
    width: 60,
    height: 60,
  },

  bike: {
    width: 42,
    height: 42,
    resizeMode: "contain",
  },

  card: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: 20,
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    elevation: 20,
  },

  handle: {
    width: 40,
    height: 5,
    backgroundColor: "#ccc",
    borderRadius: 10,
    alignSelf: "center",
    marginBottom: 10,
  },

  title: {
    fontSize: fs(18),
    fontWeight: "bold",
    color: "#1B5E20",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },

  meta: {
    color: "#388E3C",
    fontSize: fs(14),
  },

  dot: {
    marginHorizontal: 8,
    color: "#388E3C",
  },

  progressBar: {
    height: 6,
    backgroundColor: "#C8E6C9",
    borderRadius: 10,
    marginTop: 12,
  },

  progress: {
    width: "60%",
    height: "100%",
    backgroundColor: "#00C853",
    borderRadius: 10,
  },
});
