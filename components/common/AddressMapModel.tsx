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
import { Colors } from "@/theme";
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
      console.log("Location error:", error);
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

  // Validation for individual fields
  const validateField = useCallback(
    (field: keyof ManualAddress, value: string) => {
      let error = null;

      switch (field) {
        case "building":
        case "landmark":
          error = Validators.required(
            value,
            field.charAt(0).toUpperCase() + field.slice(1),
          );
          break;
        case "pincode":
          error = Validators.required(value, "Pincode");
          if (!error && !/^\d{6}$/.test(value)) {
            error = "Enter valid 6-digit pincode";
          }
          break;
        case "shop":
        case "floor":
          break;
      }

      setErrors((prev) => ({
        ...prev,
        [field]: error,
      }));

      const hasErrors = Object.values({ ...errors, [field]: error }).some(
        (e) => e,
      );
      setIsFormValid(!hasErrors);
    },
    [errors],
  );

  const handleManualInputChange = useCallback(
    (field: keyof ManualAddress, value: string) => {
      setManualAddress((prev) => ({ ...prev, [field]: value }));
      // Debounce validation for better UX
      setTimeout(() => validateField(field, value), 300);
    },
    [validateField],
  );

  const validateForm = useCallback(() => {
    const newErrors: ValidationErrors = {};

    newErrors.building = Validators.required(
      manualAddress.building,
      "Building name",
    );
    newErrors.landmark = Validators.required(
      manualAddress.landmark,
      "Landmark",
    );
    newErrors.pincode = Validators.required(manualAddress.pincode, "Pincode");

    if (manualAddress.pincode && !/^\d{6}$/.test(manualAddress.pincode)) {
      newErrors.pincode = "Enter valid 6-digit pincode";
    }

    setErrors(newErrors);
    const isValid = Object.values(newErrors).every((e) => !e);
    setIsFormValid(isValid);

    return isValid;
  }, [manualAddress]);

  const handleSaveManual = useCallback(() => {
    if (validateForm()) {
      const fullAddress = Object.values(manualAddress)
        .filter(Boolean)
        .join(", ");

      setAddressData({
        address: fullAddress || "Manual address",
        latitude: region?.latitude?.toString() || "13.0827",
        longitude: region?.longitude?.toString() || "80.2707",
      });
      setShowManualForm(false);
      Keyboard.dismiss();
      onClose();
    }
  }, [validateForm, manualAddress, region, setAddressData, onClose]);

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
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => {
                setShowManualForm(false);
                Keyboard.dismiss();
              }}
            />
            <View
              style={[
                styles.manualSheet,
                {
                  marginBottom: keyboardHeight,
                },
              ]}
            >
              <View style={styles.manualSheet}>
                <View style={styles.sheetHandle} />
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>Restaurant Address</Text>
                  <TouchableOpacity
                    style={styles.cancelHeaderBtn}
                    onPress={() => {
                      setShowManualForm(false);
                      Keyboard.dismiss();
                    }}
                  >
                    <Text style={styles.cancelHeaderText}>Cancel</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.formContent}
                  bounces={false}
                >
                  <View style={styles.inputRow}>
                    <View style={styles.inputWrapper}>
                      <TextInput
                        placeholder="Shop/Plot No."
                        style={[styles.input, styles.halfInput]}
                        value={manualAddress.shop}
                        placeholderTextColor={Colors.gray600}
                        onChangeText={(text) =>
                          handleManualInputChange("shop", text)
                        }
                      />
                    </View>

                    <View style={styles.inputWrapper}>
                      <TextInput
                        placeholder="Floor"
                        style={[styles.input, styles.halfInput]}
                        value={manualAddress.floor}
                        placeholderTextColor={Colors.gray600}
                        onChangeText={(text) =>
                          handleManualInputChange("floor", text)
                        }
                      />
                    </View>
                  </View>

                  <View style={styles.inputWrapper}>
                    <TextInput
                      placeholder="Building / Mall / Complex name *"
                      style={[
                        styles.input,
                        errors.building && styles.inputError,
                      ]}
                      value={manualAddress.building}
                      placeholderTextColor={Colors.gray600}
                      onChangeText={(text) =>
                        handleManualInputChange("building", text)
                      }
                      returnKeyType="next"
                    />
                    {errors.building && (
                      <Text style={styles.errorText}>{errors.building}</Text>
                    )}
                  </View>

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
                      placeholderTextColor={Colors.gray600}
                      onChangeText={(text) =>
                        handleManualInputChange("pincode", text)
                      }
                      returnKeyType="next"
                    />
                    {errors.pincode && (
                      <Text style={styles.errorText}>{errors.pincode}</Text>
                    )}
                  </View>

                  <View style={styles.inputWrapper}>
                    <TextInput
                      placeholder="Landmark *"
                      style={[
                        styles.input,
                        errors.landmark && styles.inputError,
                      ]}
                      value={manualAddress.landmark}
                      placeholderTextColor={Colors.gray600}
                      onChangeText={(text) =>
                        handleManualInputChange("landmark", text)
                      }
                      returnKeyType="done"
                      blurOnSubmit={false}
                      onSubmitEditing={handleSaveManual}
                    />
                    {errors.landmark && (
                      <Text style={styles.errorText}>{errors.landmark}</Text>
                    )}
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.saveBtn,
                      !isFormValid && styles.saveBtnDisabled,
                    ]}
                    onPress={handleSaveManual}
                    disabled={!isFormValid}
                  >
                    <Text style={styles.saveBtnText}>Save & Proceed</Text>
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
    top: 60,
    right: 20,
    zIndex: 20,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 20,
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  closeText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  bottomContent: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
    backgroundColor: "#FFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  addressPreview: {
    backgroundColor: "#F0FFF4",
    borderWidth: 1,
    borderColor: "#63B82F",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  addressLabel: {
    fontSize: 13,
    color: "#63B82F",
    fontWeight: "600",
    marginBottom: 6,
  },
  addressText: {
    fontSize: 17,
    fontWeight: "600",
    color: "#111",
  },
  buttonsRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 20,
  },
  manualBtn: {
    flex: 1,
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 14,
    borderWidth: 2,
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
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 14,
    backgroundColor: "#63B82F",
    alignItems: "center",
  },
  doneBtnDisabled: {
    backgroundColor: "#D1F2D5",
  },
  doneBtnText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 16,
  },
  manualOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  keyboardAvoidingView: {
    flex: 1,
    justifyContent: "flex-end",
  },
  manualSheet: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: screenHeight * 0.85,
    padding: 10,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111",
    flex: 1,
  },
  cancelHeaderBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  cancelHeaderText: {
    color: "#64748B",
    fontWeight: "600",
    fontSize: 16,
  },
  formContent: {
    paddingBottom: 60,
  },
  inputRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 8,
  },
  inputWrapper: {
    flex: 1,
    marginVertical: 6,
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 20,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 6,
  },
  inputError: {
    borderColor: "#EF4444",
    borderWidth: 2,
  },
  errorText: {
    fontSize: 12,
    color: "#EF4444",
    marginTop: 4,
    marginBottom: 8,
    fontWeight: "500",
  },
  halfInput: {
    flex: 1,
  },
  saveBtn: {
    backgroundColor: "#63B82F",
    paddingVertical: 20,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 12,
  },
  saveBtnDisabled: {
    backgroundColor: "#D1F2D5",
  },
  saveBtnText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 17,
  },
  loaderOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.85)",
  },
  loaderText: {
    color: "#FFF",
    marginTop: 20,
    fontSize: 17,
    fontWeight: "600",
  },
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
    marginBottom: 24,
  },
  mapDisabledTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 12,
    textAlign: "center",
  },
  mapDisabledText: {
    fontSize: 16,
    color: "#D1D5E0",
    textAlign: "center",
    lineHeight: 22,
  },
});
