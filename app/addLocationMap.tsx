import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import MapView, { Region } from "react-native-maps";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "expo-router";

export default function AddLocationMap() {
  const router = useRouter();
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const [region, setRegion] = useState<Region | null>(null);
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [isManual, setIsManual] = useState(false);

  /* =============================
     Get Current Location
  ============================== */
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setRegion({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      });

      setLoading(false);
    })();
  }, []);

  /* =============================
     Reverse Geocode (Debounced)
  ============================== */
  const onRegionChangeComplete = (reg: Region) => {
    setRegion(reg);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(async () => {
      try {
        const geo = await Location.reverseGeocodeAsync({
          latitude: reg.latitude,
          longitude: reg.longitude,
        });

        if (!geo.length) {
          setAddress("Selected location");
          return;
        }

        const g = geo[0];
        const parts = [
          g.name,
          g.street,
          g.city,
          g.region,
          g.postalCode,
          g.country,
        ].filter(Boolean);

        setAddress(parts.join(", "));
      } catch {
        setAddress("Selected location");
      }
    }, 500); // 👈 debounce delay
  };

  /* =============================
     Loader
  ============================== */
  if (loading || !region) {
    return (
      <View style={styles.center}>
        <Text>Loading map…</Text>
      </View>
    );
  }

  /* =============================
     UI
  ============================== */
  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        style={StyleSheet.absoluteFill}
        region={region}
        onRegionChangeComplete={onRegionChangeComplete}
        showsUserLocation
        showsMyLocationButton
      />

      {/* Fixed Center Pin */}
      <View style={styles.pin}>
        <Text style={{ fontSize: 44 }}>📍</Text>
      </View>

      {/* Bottom Sheet */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.bottom}
      >
        <Text style={styles.title}>Add Location</Text>

        {!isManual ? (
          <>
            <Text style={styles.address}>
              {address || "Move map to select location"}
            </Text>

            <TouchableOpacity onPress={() => setIsManual(true)}>
              <Text style={styles.manual}>Enter Manually</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TextInput
            value={address}
            onChangeText={setAddress}
            placeholder="Enter address manually"
            style={styles.input}
            multiline
          />
        )}

        <TouchableOpacity
          style={styles.done}
          onPress={() =>
            router.push({
              pathname: "/(auth)/termCondition",
              params: {
                latitude: region.latitude.toString(),
                longitude: region.longitude.toString(),
                address,
              },
            })
          }
        >
          <Text style={styles.doneText}>Done</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </View>
  );
}

/* =============================
   Styles
============================== */
const styles = StyleSheet.create({
  container: { flex: 1 },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  pin: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -22,
    marginTop: -44,
  },

  bottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFF",
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    elevation: 10,
  },

  title: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },

  address: {
    fontSize: 14,
    color: "#555",
    marginBottom: 8,
  },

  manual: {
    color: "#15A006",
    fontSize: 14,
    marginBottom: 16,
  },

  input: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    minHeight: 60,
    marginBottom: 16,
  },

  done: {
    backgroundColor: "#15A006",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },

  doneText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 15,
  },
});
