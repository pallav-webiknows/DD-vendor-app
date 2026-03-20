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
  Keyboard,
  Dimensions,
} from "react-native";
import MapView, { Region } from "react-native-maps";
import * as Location from "expo-location";
import { useEffect, useRef, useState, useCallback } from "react";
import { useAddressStore } from "@/store/address.store";
import Constants from "expo-constants";
import { Colors, fontStyle, Typography } from "@/theme";
import { Validators } from "@/utils/validator";

const isExpoGo = Constants.appOwnership === "expo";
const { height: screenHeight } = Dimensions.get("window");

interface ManualAddress {
  shop: string;
  floor: string;
  building: string;
  pincode: string;
  landmark: string;
}

interface ValidationErrors {
  shop?: string;
  floor?: string;
  building?: string;
  pincode?: string;
  landmark?: string;
}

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
  const [manualAddress, setManualAddress] = useState<ManualAddress>({
    shop: "",
    floor: "",
    building: "",
    pincode: "",
    landmark: "",
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isFormValid, setIsFormValid] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });

    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const mapHeight = height * 0.7;

  // Reset form when modal opens/closes
  useEffect(() => {
    if (visible) {
      StatusBar.setBarStyle("light-content");
      setLoading(true);
      setShowManualForm(false);
      // setManualAddress({
      //   shop: "",
      //   floor: "",
      //   building: "",
      //   pincode: "",
      //   landmark: "",
      // });
      setErrors({});
      setIsFormValid(false);
      loadLocation();
    } else {
      StatusBar.setBarStyle("default");
    }

    return () => {
      StatusBar.setBarStyle("default");
      if (debounceRef.current) clearTimeout(debounceRef.current);
      Keyboard.dismiss();
    };
  }, [visible]);

  const loadLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setRegion({
          latitude: 13.0827, // Chennai fallback for Indian user
          longitude: 80.2707,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
        setLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 15000,
      });

      setRegion({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      });
    } catch (error) {
      // Chennai fallback
      setRegion({
        latitude: 13.0827,
        longitude: 80.2707,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } finally {
      setLoading(false);
    }
  };

  const onRegionChangeComplete = useCallback((reg: Region) => {
    setRegion(reg);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const geo = await Location.reverseGeocodeAsync(reg);
        setAddress(
          geo[0]
            ? [geo[0].name, geo[0].street, geo[0].city, geo[0].postalCode]
                .filter(Boolean)
                .join(", ")
            : "Selected location",
        );
      } catch {
        setAddress("Selected location");
      }
    }, 800);
  }, []);
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const validateField = useCallback(
    (field: keyof ManualAddress, value: string, nextAddress: ManualAddress) => {
      let error: string | undefined;

      switch (field) {
        case "building":
          if (!value) error = "Building / Complex name is required";
          break;

        case "landmark":
          if (!value) error = "Please enter a nearby landmark";
          break;

        case "pincode":
          if (!value) error = "Pincode is required";
          else if (!/^\d{6}$/.test(value))
            error = "Pincode must be exactly 6 digits";
          break;
      }

      setErrors((prev) => {
        const nextErrors = { ...prev, [field]: error };

        const hasEmptyRequired =
          !nextAddress.building ||
          !nextAddress.landmark ||
          !nextAddress.pincode;

        const hasErrors = Object.values(nextErrors).some(Boolean);

        setIsFormValid(!hasEmptyRequired && !hasErrors);

        return nextErrors;
      });
    },
    [],
  );

  const handleManualInputChange = useCallback(
    (field: keyof ManualAddress, value: string) => {
      const clean =
        field === "pincode" ? value.replace(/\D/g, "") : value.trim();

      setManualAddress((prev) => {
        const nextAddress = { ...prev, [field]: clean };

        // validate immediately using next values
        validateField(field, clean, nextAddress);

        return nextAddress;
      });
    },
    [validateField],
  );

  const handleSaveManual = useCallback(() => {
    if (!isFormValid) return;

    const fullAddress = Object.values(manualAddress).filter(Boolean).join(", ");

    setAddressData({
      address: fullAddress || "Manual address",
      latitude: region?.latitude?.toString() || "13.0827",
      longitude: region?.longitude?.toString() || "80.2707",
    });

    setShowManualForm(false);
    Keyboard.dismiss();
    onClose();
  }, [isFormValid, manualAddress, region, setAddressData, onClose]);

  const handleDoneWithMap = useCallback(() => {
    if (!region) return;
    setAddressData({
      address: address || "Selected location",
      latitude: region.latitude.toString(),
      longitude: region.longitude.toString(),
    });
    onClose();
  }, [region, address, setAddressData, onClose]);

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

        {/* Map Section */}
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
              <Image
                source={require("@/assets/png/location-pin.png")}
                style={styles.mapDisabledIcon}
              />
              <Text style={styles.mapDisabledTitle}>Map Unavailable</Text>
              <Text style={styles.mapDisabledText}>
                Enter your address manually below
              </Text>
            </View>
          )}

          {isExpoGo && (
            <View style={styles.locationPin}>
              <Image
                source={require("@/assets/png/location-pin.png")}
                style={styles.pinIcon}
              />
            </View>
          )}

          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Content */}
        <View style={styles.bottomContent}>
          <View style={styles.addressPreview}>
            <Text style={styles.addressLabel}>Your Business Address</Text>
            <Text style={styles.addressText} numberOfLines={1}>
              {address || "Move map to select"}
            </Text>
          </View>

          <View style={styles.buttonsRow}>
            <TouchableOpacity
              style={styles.manualBtn}
              onPress={() => setShowManualForm(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.manualBtnText}>Enter Manually</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.doneBtn,
                (!address || !region) && styles.doneBtnDisabled,
              ]}
              onPress={handleDoneWithMap}
              disabled={!address || !region}
            >
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Manual Form - FIXED Keyboard Handling */}
        {showManualForm && (
          <View style={styles.manualOverlay}>
            {/* BACKDROP */}
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => {
                setShowManualForm(false);
                Keyboard.dismiss();
              }}
            />

            {/* KEYBOARD SAFE AREA */}
            <View style={{ flex: 1, justifyContent: "flex-end" }}>
              <View
                style={[styles.manualSheet, { marginBottom: keyboardHeight }]}
              >
                {/* DRAG INDICATOR */}
                <View style={styles.dragIndicator} />

                {/* HEADER */}
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>Restaurant Address</Text>

                  <TouchableOpacity
                    onPress={() => {
                      setShowManualForm(false);
                      Keyboard.dismiss();
                    }}
                  >
                    <Text style={styles.cancelHeaderText}>Cancel</Text>
                  </TouchableOpacity>
                </View>

                {/* FORM */}
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.formContent}
                >
                  {/* ROW */}
                  <View style={styles.inputRow}>
                    <TextInput
                      placeholder="Shop / Plot No."
                      style={[styles.input, styles.halfInput]}
                      value={manualAddress.shop}
                      placeholderTextColor="#94A3B8"
                      onChangeText={(text) =>
                        handleManualInputChange("shop", text)
                      }
                    />

                    <TextInput
                      placeholder="Floor"
                      style={[styles.input, styles.halfInput]}
                      value={manualAddress.floor}
                      placeholderTextColor="#94A3B8"
                      onChangeText={(text) =>
                        handleManualInputChange("floor", text)
                      }
                    />
                  </View>

                  {/* BUILDING */}
                  <View style={styles.inputWrapper}>
                    <TextInput
                      placeholder="Building / Complex *"
                      style={[
                        styles.input,
                        errors.building && styles.inputError,
                      ]}
                      value={manualAddress.building}
                      placeholderTextColor="#94A3B8"
                      onChangeText={(text) =>
                        handleManualInputChange("building", text)
                      }
                    />
                    {errors.building && (
                      <Text style={styles.errorText}>{errors.building}</Text>
                    )}
                  </View>

                  {/* PINCODE */}
                  <View style={styles.inputWrapper}>
                    <TextInput
                      placeholder="Pincode *"
                      keyboardType="number-pad"
                      maxLength={6}
                      style={[
                        styles.input,
                        errors.pincode && styles.inputError,
                      ]}
                      value={manualAddress.pincode}
                      placeholderTextColor="#94A3B8"
                      onChangeText={(text) =>
                        handleManualInputChange("pincode", text)
                      }
                    />
                    {errors.pincode && (
                      <Text style={styles.errorText}>{errors.pincode}</Text>
                    )}
                  </View>

                  {/* LANDMARK */}
                  <View style={styles.inputWrapper}>
                    <TextInput
                      placeholder="Landmark *"
                      style={[
                        styles.input,
                        errors.landmark && styles.inputError,
                      ]}
                      value={manualAddress.landmark}
                      placeholderTextColor="#94A3B8"
                      onChangeText={(text) =>
                        handleManualInputChange("landmark", text)
                      }
                    />
                    {errors.landmark && (
                      <Text style={styles.errorText}>{errors.landmark}</Text>
                    )}
                  </View>

                  {/* BUTTON */}
                  <TouchableOpacity
                    style={[
                      styles.saveBtn,
                      !isFormValid && styles.saveBtnDisabled,
                    ]}
                    onPress={handleSaveManual}
                    disabled={!isFormValid}
                  >
                    <Text style={styles.saveBtnText}>Save & Continue</Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  /* ================= ROOT ================= */

  fullOverlay: {
    flex: 1,
    backgroundColor: "#000",
  },

  /* ================= MAP ================= */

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
    top: 60,
    right: 20,
    zIndex: 20,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 22,
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },

  closeText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },

  /* ================= MAP FALLBACK ================= */

  mapDisabledContainer: {
    flex: 1,
    backgroundColor: "#1F2937",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },

  mapDisabledIcon: {
    width: 64,
    height: 64,
    tintColor: "#63B82F",
    marginBottom: 20,
  },

  mapDisabledTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 8,
  },

  mapDisabledText: {
    fontSize: 14,
    color: "#D1D5E0",
    textAlign: "center",
    lineHeight: 20,
  },

  /* ================= BOTTOM CARD ================= */

  bottomContent: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
    backgroundColor: "#FFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },

  addressPreview: {
    backgroundColor: "#F0FFF4",
    borderWidth: 1,
    borderColor: "#63B82F",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },

  addressLabel: {
    fontSize: 12,
    color: "#63B82F",
    fontWeight: "600",
    marginBottom: 4,
  },

  addressText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111",
  },

  buttonsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },

  manualBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#63B82F",
    alignItems: "center",
  },

  manualBtnText: {
    color: "#63B82F",
    fontFamily: fontStyle.regular,
    fontSize: Typography.body,
  },

  doneBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    justifyContent: "center",
    backgroundColor: Colors.primary,
    alignItems: "center",
  },

  doneBtnDisabled: {
    backgroundColor: "#D1F2D5",
    fontFamily: fontStyle.regular,
    fontSize: Typography.body,
  },

  doneBtnText: {
    color: "#FFF",
    fontFamily: fontStyle.regular,
    fontSize: Typography.body,
  },

  /* ================= MANUAL MODAL ================= */

  manualOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },

  manualSheet: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    zIndex: 20,
  },

  dragIndicator: {
    width: 40,
    height: 4,
    backgroundColor: "#CBD5E1",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 12,
  },

  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  sheetTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
  },

  cancelHeaderText: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "600",
  },

  /* ================= FORM ================= */

  formContent: {
    paddingBottom: 40,
  },

  inputRow: {
    flexDirection: "row",
    gap: 12,
  },

  inputWrapper: {
    marginTop: 10,
  },

  input: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  halfInput: {
    flex: 1,
  },

  inputError: {
    borderColor: "#EF4444",
  },

  errorText: {
    fontSize: 11,
    color: "#EF4444",
    marginTop: 4,
  },

  /* ================= BUTTON ================= */

  saveBtn: {
    backgroundColor: "#63B82F",
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },

  saveBtnDisabled: {
    backgroundColor: "#D1F2D5",
  },

  saveBtnText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },

  /* ================= LOADER ================= */

  loaderOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.85)",
  },

  loaderText: {
    color: "#FFF",
    marginTop: 16,
    fontSize: 15,
    fontWeight: "500",
  },
});
