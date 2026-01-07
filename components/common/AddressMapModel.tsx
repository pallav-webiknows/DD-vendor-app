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
  useWindowDimensions,
  StatusBar,
} from "react-native";
import MapView, { Region } from "react-native-maps";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import { useAddressStore } from "@/store/address.store";
import Constants from "expo-constants";
import { Colors } from "@/theme";

const isExpoGo = Constants.appOwnership === "expo";

interface AddressPickerModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function AddressPickerModal({
  visible,
  onClose,
}: AddressPickerModalProps) {
  const { height } = useWindowDimensions();
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const { setAddressData } = useAddressStore();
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

  const mapHeight = height - 120; // Max map height like screenshot

  useEffect(() => {
    if (visible) {
      StatusBar.setBarStyle("light-content");
      setLoading(true);
      setShowManualForm(false);
      setManualAddress({
        shop: "",
        floor: "",
        building: "",
        pincode: "",
        landmark: "",
      });
      loadLocation();
    } else {
      StatusBar.setBarStyle("default");
    }
    return () => {
      StatusBar.setBarStyle("default");
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [visible]);

  const loadLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setRegion({
          latitude: 28.6139,
          longitude: 77.209,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
        setLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 10000,
      });

      setRegion({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      });
    } catch {
      setRegion({
        latitude: 28.6139,
        longitude: 77.209,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } finally {
      setLoading(false);
    }
  };

  const onRegionChangeComplete = (reg: Region) => {
    setRegion(reg);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const geo = await Location.reverseGeocodeAsync(reg);
        setAddress(
          geo[0]
            ? [geo[0].name, geo[0].street, geo[0].city]
                .filter(Boolean)
                .join(", ")
            : "Selected location"
        );
      } catch {
        setAddress("Selected location");
      }
    }, 500);
  };

  if (loading || !region) {
    return (
      <Modal visible={visible} transparent statusBarTranslucent>
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color="#63B82F" />
          <Text style={styles.loaderText}>Finding your location…</Text>
        </View>
      </Modal>
    );
  }

  const handleDoneWithMap = () => {
    if (!region) return;
    setAddressData({
      address: address || "Selected location",
      latitude: region.latitude.toString(),
      longitude: region.longitude.toString(),
    });
    onClose();
  };

  const handleSaveManual = () => {
    const fullAddress =
      Object.values(manualAddress).filter(Boolean).join(", ") ||
      "Manual address";
    setAddressData({
      address: fullAddress,
      latitude: region?.latitude?.toString() || "28.6139",
      longitude: region?.longitude?.toString() || "77.209",
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
    >
      <View style={styles.fullOverlay}>
        <StatusBar
          barStyle="light-content"
          backgroundColor="transparent"
          translucent
        />

        {/* Map Full Screen */}
        {/* <View style={styles.mapSection}>
          <MapView
            style={StyleSheet.absoluteFillObject}
            region={region}
            onRegionChangeComplete={onRegionChangeComplete}
            showsUserLocation
            showsMyLocationButton={false}
            zoomEnabled={!showManualForm}
            scrollEnabled={!showManualForm}
          />
          <View style={styles.locationPin}>
            <Image
              source={require("@/assets/png/location-pin.png")}
              style={styles.pinIcon}
            />
          </View>

        
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View> */}
        <View style={styles.mapSection}>
          {isExpoGo ? (
            <MapView
              style={StyleSheet.absoluteFillObject}
              region={region}
              onRegionChangeComplete={onRegionChangeComplete}
              showsUserLocation
              showsMyLocationButton={false}
              zoomEnabled={!showManualForm}
              scrollEnabled={!showManualForm}
            />
          ) : (
            <View style={styles.mapDisabledContainer}>
              <Text style={styles.mapDisabledTitle}>
                Map service not available
              </Text>
              <Text style={styles.mapDisabledText}>
                You can add your address manually for now.
              </Text>
            </View>
          )}

          {/* Keep pin ONLY if map exists */}
          {isExpoGo && (
            <View style={styles.locationPin}>
              <Image
                source={require("@/assets/png/location-pin.png")}
                style={styles.pinIcon}
              />
            </View>
          )}

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Content - Exactly like screenshot */}
        <View style={styles.bottomContent}>
          {/* Address Preview - Green floating card */}
          <View style={styles.addressPreview}>
            <Text style={styles.addressLabel}>Your Business Address</Text>
            <Text style={styles.addressText} numberOfLines={1}>
              {address || "Move map to update"}
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonsRow}>
            <TouchableOpacity
              style={styles.manualBtn}
              onPress={() => setShowManualForm(true)}
            >
              <Text style={styles.manualBtnText}>Enter Manually</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={handleDoneWithMap}
            >
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Manual Form Overlay - Matches screenshot exactly */}
        {showManualForm && (
          <View style={styles.manualOverlay}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => setShowManualForm(false)}
            />
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              style={styles.manualContainer}
            >
              <View style={styles.manualSheet}>
                <View style={styles.sheetHandle} />
                <Text style={styles.sheetTitle}>Restaurant Address</Text>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.formContent}
                >
                  <View style={styles.inputRow}>
                    <TextInput
                      placeholder="Shop/Plot No."
                      style={[styles.input, styles.halfInput]}
                      value={manualAddress.shop}
                      placeholderTextColor={Colors.gray600}
                      onChangeText={(t) =>
                        setManualAddress({ ...manualAddress, shop: t })
                      }
                    />
                    <TextInput
                      placeholder="Floor"
                      style={[styles.input, styles.halfInput]}
                      value={manualAddress.floor}
                      placeholderTextColor={Colors.gray600}
                      onChangeText={(t) =>
                        setManualAddress({ ...manualAddress, floor: t })
                      }
                    />
                  </View>

                  <TextInput
                    placeholder="Building / Mall / Complex name *"
                    style={styles.input}
                    value={manualAddress.building}
                    placeholderTextColor={Colors.gray600}
                    onChangeText={(t) =>
                      setManualAddress({ ...manualAddress, building: t })
                    }
                  />

                  <TextInput
                    placeholder="Pincode *"
                    keyboardType="number-pad"
                    maxLength={6}
                    style={styles.input}
                    placeholderTextColor={Colors.gray600}
                    value={manualAddress.pincode}
                    onChangeText={(t) =>
                      setManualAddress({ ...manualAddress, pincode: t })
                    }
                  />

                  <TextInput
                    placeholder="Landmark *"
                    style={styles.input}
                    value={manualAddress.landmark}
                    placeholderTextColor={Colors.gray600}
                    onChangeText={(t) =>
                      setManualAddress({ ...manualAddress, landmark: t })
                    }
                  />

                  <TouchableOpacity
                    style={styles.saveBtn}
                    onPress={handleSaveManual}
                  >
                    <Text style={styles.saveBtnText}>Save & Proceed</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => setShowManualForm(false)}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </KeyboardAvoidingView>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fullOverlay: {
    flex: 1,
    backgroundColor: "#000",
  },
  mapSection: {
    flex: 1,
    position: "relative",
  },
  locationPin: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -24,
    marginTop: -48,
    zIndex: 10,
  },
  pinIcon: {
    width: 48,
    height: 48,
  },
  closeBtn: {
    position: "absolute",
    top: 50,
    right: 16,
    zIndex: 20,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  closeText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  bottomContent: {
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 40, // ✅ Minimal like screenshot
    backgroundColor: "#FFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  addressPreview: {
    backgroundColor: "#F0FFF4",
    borderWidth: 1,
    borderColor: "#63B82F",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  addressLabel: {
    fontSize: 13,
    color: "#63B82F",
    fontWeight: "600",
    marginBottom: 4,
  },
  addressText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },
  buttonsRow: {
    flexDirection: "row",
    gap: 12,
  },
  manualBtn: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#63B82F",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  manualBtnText: {
    color: "#63B82F",
    fontWeight: "700",
    fontSize: 16,
  },
  doneBtn: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: "#63B82F",
    alignItems: "center",
  },
  doneBtnText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 16,
  },
  manualOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
    zIndex: 100,
  },
  manualContainer: {
    flex: 1,
    justifyContent: "flex-end",
  },
  manualSheet: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "75%",
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sheetHandle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D1D5DB",
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
    textAlign: "center",
    marginBottom: 24,
  },
  formContent: {
    paddingBottom: 40,
  },
  inputRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  halfInput: {
    flex: 1,
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
  },
  saveBtn: {
    backgroundColor: "#63B82F",
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  saveBtnText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 16,
  },
  cancelBtn: {
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelBtnText: {
    color: "#64748B",
    fontWeight: "600",
    fontSize: 16,
  },
  loaderOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.8)",
  },
  loaderText: {
    color: "#FFF",
    marginTop: 16,
    fontSize: 16,
    fontWeight: "500",
  },
  mapDisabledContainer: {
    flex: 1,
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  mapDisabledTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 8,
  },
  mapDisabledText: {
    fontSize: 14,
    color: "#CBD5E1",
    textAlign: "center",
    marginBottom: 20,
  },
  mapDisabledBtn: {
    backgroundColor: "#63B82F",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  mapDisabledBtnText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
