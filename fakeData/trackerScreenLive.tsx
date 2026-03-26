import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet, Text, Dimensions } from "react-native";
import MapView, { Marker, Polyline, AnimatedRegion } from "react-native-maps";
import axios from "axios";
import { MaterialIcons, FontAwesome5 } from "@expo/vector-icons";

const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;

export default function TrackingScreen() {
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const restaurant = {
    latitude: 19.076,
    longitude: 72.8777,
  };

  const customer = {
    latitude: 19.0896,
    longitude: 72.8656,
  };

  const [routeCoords, setRouteCoords] = useState([]);

  const [driverPosition] = useState(
    new AnimatedRegion({
      latitude: restaurant.latitude,
      longitude: restaurant.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    }),
  );

  // 🛣️ Fetch route
  const getRoute = async () => {
    try {
      const res = await axios.get(
        "https://maps.googleapis.com/maps/api/directions/json",
        {
          params: {
            origin: `${restaurant.latitude},${restaurant.longitude}`,
            destination: `${customer.latitude},${customer.longitude}`,
            key: GOOGLE_API_KEY,
          },
        },
      );

      const points = res.data.routes[0].overview_polyline.points;

      const decoded = decodePolyline(points);
      setRouteCoords(decoded);

      // 🔍 Auto fit map
      mapRef.current.fitToCoordinates(decoded, {
        edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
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

  // 🚴 Animate driver
  useEffect(() => {
    if (!routeCoords.length) return;

    let i = 0;

    const interval = setInterval(() => {
      if (i >= routeCoords.length) return;

      const next = routeCoords[i];

      markerRef.current?.animateMarkerToCoordinate(next, 1000);

      driverPosition
        .timing({
          latitude: next.latitude,
          longitude: next.longitude,
          duration: 1000,
          useNativeDriver: false,
        })
        .start();

      // 🎯 Camera follows rider
      mapRef.current.animateCamera({
        center: next,
        zoom: 15,
      });

      i++;
    }, 2000);

    return () => clearInterval(interval);
  }, [routeCoords]);

  useEffect(() => {
    getRoute();
  }, []);

  return (
    <View style={styles.container}>
      <MapView ref={mapRef} style={styles.map}>
        {/* 🍴 Restaurant */}
        <Marker coordinate={restaurant}>
          <MaterialIcons name="restaurant" size={30} color="red" />
        </Marker>

        {/* 🏠 Customer */}
        <Marker coordinate={customer}>
          <MaterialIcons name="home" size={30} color="green" />
        </Marker>

        {/* 🏍️ Rider */}
        <Marker.Animated ref={markerRef} coordinate={driverPosition}>
          <FontAwesome5 name="motorcycle" size={28} color="black" />
        </Marker.Animated>

        {/* 🛣️ Route */}
        <Polyline
          coordinates={routeCoords}
          strokeWidth={5}
          strokeColor="#00C853"
        />
      </MapView>

      {/* 📦 Bottom Card */}
      <View style={styles.bottomCard}>
        <Text style={styles.title}>Order on the way 🚴</Text>
        <Text style={styles.subtitle}>Arriving in 12 mins</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },

  bottomCard: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: 120,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    elevation: 10,
  },

  title: {
    fontSize: 18,
    fontWeight: "bold",
  },

  subtitle: {
    marginTop: 5,
    color: "gray",
  },
});
