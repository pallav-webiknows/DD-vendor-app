import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
  Modal,
  ScrollView,
} from "react-native";
import MapView, { Region } from "react-native-maps";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "expo-router";
import { useAddressStore } from "@/store/address.store";

export default function AddLocationMap() {
  const router = useRouter();
  const { setAddressData } = useAddressStore();

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const [region, setRegion] = useState<Region | null>(null);
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);

  const [showManualForm, setShowManualForm] = useState(false);
  const [manualAddress, setManualAddress] = useState({
    shop: "",
    floor: "",
    building: "",
    pincode: "",
    landmark: "",
  });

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

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      try {
        const geo = await Location.reverseGeocodeAsync(reg);
        if (!geo.length) {
          setAddress("Selected location");
          return;
        }

        const g = geo[0];
        setAddress(
          [g.name, g.street, g.city, g.region, g.country]
            .filter(Boolean)
            .join(", ")
        );
      } catch {
        setAddress("Selected location");
      }
    }, 500);
  };

  if (loading || !region) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#63B82F" />
        <Text style={styles.loaderText}>Finding your location…</Text>
      </View>
    );
  }

  const handleDoneWithMap = () => {
    if (!region) return;

    const addressData = {
      address,
      latitude: region.latitude.toString(),
      longitude: region.longitude.toString(),
    };
    setAddressData(addressData);
    router.back();
  };

  const handleSaveManual = () => {
    if (!region) return;

    const fullAddress = `
${manualAddress.shop}, ${manualAddress.floor}
${manualAddress.building}
${manualAddress.landmark}
${manualAddress.pincode}
    `.trim();

    // update address state for UI, close modal
    setAddress(fullAddress);
    setShowManualForm(false);

    // then navigate back to form with this fullAddress + current map coords
    router.push({
      pathname: "/(onboarding)/onboardStep2", // update path
      params: {
        pickedAddress: fullAddress,
        lat: region.latitude.toString(),
        lng: region.longitude.toString(),
      },
    });
  };

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        style={StyleSheet.absoluteFill}
        region={region}
        onRegionChangeComplete={onRegionChangeComplete}
        showsUserLocation
      />

      {/* Center Pin */}
      <View style={styles.pin}>
        <Image
          source={require("@/assets/png/location-pin.png")}
          style={{ width: 44, height: 44 }}
        />
      </View>

      {/* Bottom Card */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.bottomWrapper}
      >
        <View style={styles.bottom}>
          <View style={styles.handle} />

          <Text style={styles.title}>Your Business Address</Text>

          <Text style={styles.address}>
            {address || "Move map to select location"}
          </Text>

          <TouchableOpacity onPress={() => setShowManualForm(true)}>
            <Text style={styles.manual}>Enter Manually</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.done} onPress={handleDoneWithMap}>
            <Text style={styles.doneText}>Use This Location</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Manual Address Modal */}
      <Modal
        visible={showManualForm}
        animationType="slide"
        transparent
        onRequestClose={() => setShowManualForm(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalCard}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalScrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalHandle} />

              <Text style={styles.modalTitle}>Restaurant Address</Text>

              <View style={styles.row}>
                <TextInput
                  placeholder="Shop/Plot number"
                  style={[styles.input, styles.half]}
                  value={manualAddress.shop}
                  onChangeText={(t) =>
                    setManualAddress({ ...manualAddress, shop: t })
                  }
                />

                <TextInput
                  placeholder="Floor"
                  style={[styles.input, styles.half]}
                  value={manualAddress.floor}
                  onChangeText={(t) =>
                    setManualAddress({ ...manualAddress, floor: t })
                  }
                />
              </View>

              <TextInput
                placeholder="Building / Mall / Complex name *"
                style={styles.input}
                value={manualAddress.building}
                onChangeText={(t) =>
                  setManualAddress({ ...manualAddress, building: t })
                }
              />

              <TextInput
                placeholder="Pincode *"
                style={styles.input}
                keyboardType="number-pad"
                maxLength={6}
                value={manualAddress.pincode}
                onChangeText={(t) =>
                  setManualAddress({ ...manualAddress, pincode: t })
                }
              />

              <TextInput
                placeholder="Landmark *"
                style={styles.input}
                value={manualAddress.landmark}
                onChangeText={(t) =>
                  setManualAddress({ ...manualAddress, landmark: t })
                }
              />

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSaveManual}
              >
                <Text style={styles.saveText}>Save & Proceed</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowManualForm(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
/* =============================
   Styles
============================== */
const styles = StyleSheet.create({
  container: { flex: 1 },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loaderText: {
    marginTop: 10,
    color: "#555",
  },

  pin: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -22,
    marginTop: -44,
    transform: [{ translateY: -10 }],
  },

  bottomWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },

  bottom: {
    backgroundColor: "#FFF",
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 20,
  },

  handle: {
    width: 40,
    height: 4,
    backgroundColor: "#DDD",
    alignSelf: "center",
    borderRadius: 2,
    marginBottom: 10,
  },

  title: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 6,
  },

  address: {
    fontSize: 14,
    color: "#555",
    marginBottom: 8,
  },

  manual: {
    color: "#63B82F",
    fontSize: 14,
    marginBottom: 16,
  },

  done: {
    backgroundColor: "#63B82F",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  doneText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 15,
  },

  /* -------- Modal -------- */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },

  modalCard: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "85%",
    paddingBottom: 16,
  },

  modalScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },

  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#DDD",
    alignSelf: "center",
    borderRadius: 2,
    marginBottom: 16,
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 16,
    textAlign: "left",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  half: {
    width: "48%",
  },

  input: {
    backgroundColor: "#F6F6F6",
    borderRadius: 10,
    padding: 14,
    fontSize: 14,
    marginBottom: 12,
  },

  saveBtn: {
    backgroundColor: "#63B82F",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  saveText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 15,
  },

  cancelBtn: {
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 6,
  },

  cancelText: {
    fontSize: 14,
    color: "#777",
  },
});
