import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  Modal,
  ScrollView,
  StatusBar,
  Keyboard,
  Alert,
} from "react-native";
import MapView, { Region } from "react-native-maps";
import * as Location from "expo-location";
import { useEffect, useRef, useState, useCallback } from "react";
import { useAddressStore } from "@/store/address.store";

import { Colors, fontStyle, Typography } from "@/theme";

import SearchBar from "./SearchBar";
import { Ionicons } from "@expo/vector-icons";
import { fs, lh } from "@/utils/scale";

const DEFAULT_REGION = {
  latitude: 19.2183, // Thane
  longitude: 72.9781,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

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
  const { setAddressData } = useAddressStore();

  const [region, setRegion] = useState<Region | null>(DEFAULT_REGION);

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
  const lastRegionRef = useRef<Region | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<{
    latitude: number;
    longitude: number;
    displayAddress: string; // map address
    fullAddress: string; // manual address
    isComplete: boolean;
  } | null>(null);
  // 🔥 ONLY IMPORTANT PARTS SHOWN (logic + fixes + autocomplete)

  const mapRef = useRef<MapView | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [searchText, setSearchText] = useState("");

  // ================= SEARCH (AUTOCOMPLETE) =================

  const handleSearch = (text: string) => {
    const clean = text.replace(/\s+/g, " ").trim();

    setSearchText(text);

    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    if (
      clean.length < 3 ||
      isRepeatedCharacters(clean) ||
      !/[a-zA-Z0-9]/.test(clean)
    ) {
      setSuggestions([]);
      return;
    }

    searchTimeout.current = setTimeout(async () => {
      try {
        if (controllerRef.current) {
          controllerRef.current.abort();
        }

        controllerRef.current = new AbortController();

        const res = await fetch(
          `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${text}&key=${process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY}&components=country:in`,
          { signal: controllerRef.current.signal },
        );

        const data = await res.json();

        setSuggestions(data.predictions || []);
      } catch (err) {
        console.log("Autocomplete error:", err);
      }
    }, 500);
  };

  // ================= SELECT PLACE =================

  const handleSelectPlace = async (placeId: string) => {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY}`,
      );

      const data = await res.json();

      const loc = data.result.geometry.location;

      const newRegion = {
        latitude: loc.lat,
        longitude: loc.lng,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      };

      setRegion(newRegion);
      mapRef.current?.animateToRegion(newRegion, 1000);
      setSelectedLocation({
        latitude: loc.lat,
        longitude: loc.lng,
        displayAddress: data.result.formatted_address,
        fullAddress: "",
        isComplete: false,
      });
      setSearchText(data.result.name);
      setSuggestions([]);
    } catch (err) {
      console.log("Place details error:", err);
    }
  };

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
  useEffect(() => {
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);
  const normalizeAddressText = (value: string) =>
    value.replace(/\s+/g, " ").trim();

  const isRepeatedCharacters = (value: string) => {
    const cleaned = value.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

    if (cleaned.length < 4) return false;

    // "aaaaaa", "111111", "zzzzzz"
    return /^(.)(\1)+$/.test(cleaned);
  };

  const hasTooManyRepeatedWords = (value: string) => {
    const words = value.toLowerCase().split(/\s+/).filter(Boolean);

    if (words.length < 3) return false;

    const counts: Record<string, number> = {};

    words.forEach((word) => {
      counts[word] = (counts[word] || 0) + 1;
    });

    return Object.values(counts).some((count) => count >= 3);
  };

  const isMeaningfulAddressText = (value: string, minLength = 2): boolean => {
    const cleaned = normalizeAddressText(value);

    if (cleaned.length < minLength) return false;

    // Only symbols / punctuation
    if (!/[a-zA-Z0-9]/.test(cleaned)) return false;

    // Obvious repeated-character spam
    if (isRepeatedCharacters(cleaned)) return false;

    // "test test test test"
    if (hasTooManyRepeatedWords(cleaned)) return false;

    return true;
  };
  const resetManualForm = () => {
    setManualAddress({
      shop: "",
      floor: "",
      building: "",
      pincode: "",
      landmark: "",
    });
    setErrors({});
    setIsFormValid(false);
  };
  // Reset form when modal opens/closes
  useEffect(() => {
    if (!visible) {
      setSelectedLocation(null);
    }
    if (visible) {
      StatusBar.setBarStyle("light-content");

      setLoading(true);
      resetManualForm();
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
        setLoading(false); // ✅ FIX
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const newRegion = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      };

      setRegion(newRegion);
      mapRef.current?.animateToRegion(newRegion, 1000);

      const geo = await Location.reverseGeocodeAsync(newRegion);
      if (geo[0]) {
        setSelectedLocation({
          latitude: newRegion.latitude,
          longitude: newRegion.longitude,
          displayAddress: [geo[0].name, geo[0].street, geo[0].city]
            .filter(Boolean)
            .join(", "),
          fullAddress: "",
          isComplete: false,
        });
      }
    } catch (error) {
      console.log("Location error:", error);
    } finally {
      setLoading(false); // ✅ ALWAYS stop loader
    }
  };
  const onRegionChangeComplete = useCallback((reg: Region) => {
    // 🚀 prevent unnecessary API calls
    if (
      lastRegionRef.current &&
      Math.abs(lastRegionRef.current.latitude - reg.latitude) < 0.0005
    ) {
      return;
    }

    lastRegionRef.current = reg;

    // 🔥 RESET manual address when map moves
    setSelectedLocation({
      latitude: reg.latitude,
      longitude: reg.longitude,
      displayAddress: "Fetching...",
      fullAddress: "",
      isComplete: false,
    });

    setSuggestions([]);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      try {
        const geo = await Location.reverseGeocodeAsync(reg);

        const addr = geo?.[0]
          ? [geo[0].name, geo[0].street, geo[0].city].filter(Boolean).join(", ")
          : "Selected location";

        setSelectedLocation((prev) =>
          prev
            ? {
                ...prev,
                displayAddress: addr,
              }
            : prev,
        );
      } catch {
        console.log("Reverse geocode error");
      }
    }, 700);
  }, []);
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const validateField = useCallback(
    (field: keyof ManualAddress, value: string, nextAddress: ManualAddress) => {
      let error: string | undefined;

      const cleanValue = normalizeAddressText(value);

      switch (field) {
        case "shop":
          if (!cleanValue) {
            error = "Shop / plot number is required";
          } else if (cleanValue.length > 30) {
            error = "Shop / plot number is too long";
          } else if (!isMeaningfulAddressText(cleanValue)) {
            error = "Please enter a valid shop / plot number";
          }
          break;

        case "building":
          if (!cleanValue) {
            error = "Building / complex name is required";
          } else if (cleanValue.length < 2) {
            error = "Please enter a valid building name";
          } else if (cleanValue.length > 100) {
            error = "Building name is too long";
          } else if (!isMeaningfulAddressText(cleanValue)) {
            error = "Please enter a valid building / complex name";
          }
          break;

        case "landmark":
          if (!cleanValue) {
            error = "Please enter a nearby landmark";
          } else if (cleanValue.length < 2) {
            error = "Please enter a valid landmark";
          } else if (cleanValue.length > 100) {
            error = "Landmark is too long";
          } else if (!isMeaningfulAddressText(cleanValue)) {
            error = "Please enter a valid landmark";
          }
          break;

        case "floor":
          if (cleanValue.length > 30) {
            error = "Floor details are too long";
          } else if (cleanValue && !/^[a-zA-Z0-9\s./#-]+$/.test(cleanValue)) {
            error = "Please enter valid floor details";
          }
          break;

        case "pincode":
          if (!cleanValue) {
            error = "Pincode is required";
          } else if (!/^\d{6}$/.test(cleanValue)) {
            error = "Pincode must be exactly 6 digits";
          } else if (/^(\d)\1{5}$/.test(cleanValue)) {
            error = "Please enter a valid pincode";
          }
          break;
      }

      setErrors((prev) => {
        const nextErrors = { ...prev, [field]: error };

        const hasEmptyRequired =
          !normalizeAddressText(nextAddress.building) ||
          !normalizeAddressText(nextAddress.landmark) ||
          !/^\d{6}$/.test(nextAddress.pincode);

        const hasErrors = Object.values(nextErrors).some(Boolean);

        setIsFormValid(!hasEmptyRequired && !hasErrors);

        return nextErrors;
      });
    },
    [],
  );
  const handleManualInputChange = useCallback(
    (field: keyof ManualAddress, value: string) => {
      let clean = value;

      if (field === "pincode") {
        clean = value.replace(/\D/g, "").slice(0, 6);
      } else {
        clean = value.replace(/\s+/g, " ").replace(/^\s+/, "");

        // Prevent extremely long pasted text
        if (field === "shop") clean = clean.slice(0, 30);
        if (field === "floor") clean = clean.slice(0, 30);
        if (field === "building") clean = clean.slice(0, 100);
        if (field === "landmark") clean = clean.slice(0, 100);
      }

      setManualAddress((prev) => {
        const nextAddress = {
          ...prev,
          [field]: clean,
        };

        validateField(field, clean, nextAddress);

        return nextAddress;
      });
    },
    [validateField],
  );

  const handleSaveManual = () => {
    if (!isFormValid || !selectedLocation) return;

    const fullAddress = [
      manualAddress.shop,
      manualAddress.building,
      manualAddress.landmark,
      manualAddress.pincode,
      "India",
    ]
      .filter(Boolean)
      .join(", ");

    setSelectedLocation((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        fullAddress,
        isComplete: true,
      };
    });

    setShowManualForm(false);
  };
  const handleDoneWithMap = () => {
    if (!selectedLocation) return;

    if (!selectedLocation.isComplete) {
      setShowManualForm(true);
      return;
    }

    const building = normalizeAddressText(manualAddress.building);
    const landmark = normalizeAddressText(manualAddress.landmark);
    const pincode = manualAddress.pincode.trim();

    if (!isMeaningfulAddressText(building, 2)) {
      setErrors((prev) => ({
        ...prev,
        building: "Please enter a valid building / complex name",
      }));
      setShowManualForm(true);
      return;
    }

    if (!isMeaningfulAddressText(landmark, 2)) {
      setErrors((prev) => ({
        ...prev,
        landmark: "Please enter a valid landmark",
      }));
      setShowManualForm(true);
      return;
    }

    if (!/^\d{6}$/.test(pincode) || /^(\d)\1{5}$/.test(pincode)) {
      setErrors((prev) => ({
        ...prev,
        pincode: "Please enter a valid 6-digit pincode",
      }));
      setShowManualForm(true);
      return;
    }

    const fullAddress = [
      manualAddress.shop,
      manualAddress.floor,
      building,
      landmark,
      pincode,
      "India",
    ]
      .filter(Boolean)
      .join(", ");

    setAddressData({
      address: fullAddress,
      latitude: selectedLocation.latitude.toString(),
      longitude: selectedLocation.longitude.toString(),
      shop: manualAddress.shop,
      floor: manualAddress.floor,
      building,
      pincode,
      landmark,
    });

    onClose();
  };
  if (loading) {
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
          <MapView
            style={StyleSheet.absoluteFillObject}
            ref={mapRef}
            region={region || DEFAULT_REGION}
            onRegionChangeComplete={onRegionChangeComplete}
            showsUserLocation
            showsMyLocationButton={false}
            zoomEnabled={!showManualForm}
            scrollEnabled={!showManualForm}
          />
          <View style={styles.mapOverlay} />
          <View style={styles.topBar}>
            <View style={{ flex: 1 }}>
              <SearchBar
                value={searchText}
                showMicIcon={false}
                onChangeText={handleSearch}
                placeholder="Search location..."
              />

              {/* 🔥 AUTOCOMPLETE DROPDOWN */}
              {suggestions.length > 0 && (
                <View style={styles.suggestionsContainer}>
                  <ScrollView keyboardShouldPersistTaps="handled">
                    {suggestions.map((item) => (
                      <TouchableOpacity
                        key={item.place_id}
                        style={styles.suggestionItem}
                        onPress={() => handleSelectPlace(item.place_id)}
                      >
                        <Text style={styles.suggestionText}>
                          {item.description}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>
            <TouchableOpacity style={styles.topCloseBtn} onPress={onClose}>
              <Text style={{ color: "#fff", fontSize: fs(18) }}>✕</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.locationPin}>
            <Image
              source={require("@/assets/png/location-pin.png")}
              style={styles.pinIcon}
            />
          </View>
          <TouchableOpacity
            style={{
              position: "absolute",
              bottom: 20,
              right: 20,
              backgroundColor: "#fff",
              padding: 10,
              borderRadius: 8,
              elevation: 3,
            }}
            onPress={loadLocation}
          >
            <Text>📍 Current</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Content */}
        <View style={styles.bottomContent}>
          <View style={styles.addressPreview}>
            <Text style={styles.addressLabel}>
              {selectedLocation?.isComplete
                ? "Complete Address"
                : "Selected Location"}
            </Text>
            <Text style={styles.addressText}>
              {selectedLocation?.isComplete
                ? selectedLocation.fullAddress
                : selectedLocation?.displayAddress || "Move map to select"}
            </Text>
            {selectedLocation?.isComplete && (
              <Text style={{ color: "#22c55e", fontSize: fs(12), marginTop: 4 }}>
                ✓ Address completed
              </Text>
            )}
          </View>

          <View style={styles.buttonsRow}>
            <TouchableOpacity
              style={styles.manualBtn}
              onPress={() => setShowManualForm(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.manualBtnText}>Full Address</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={!selectedLocation?.isComplete}
              style={[
                styles.doneBtn,
                !selectedLocation?.isComplete && styles.doneBtnDisabled,
              ]}
              onPress={handleDoneWithMap}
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
                style={[styles.manualSheet, { paddingBottom: keyboardHeight }]}
              >
                {/* HEADER */}
                <View style={styles.sheetHeader}>
                  <View>
                    <Text style={styles.sheetTitle}>Restaurant Address</Text>
                    <Text
                      style={{
                        fontSize: fs(12),
                        color: "#1d1d1d",
                        marginBottom: 10,
                      }}
                    >
                      Fill Remaining Address Details.
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => {
                      setShowManualForm(false);
                      Keyboard.dismiss();
                      resetManualForm();
                    }}
                  >
                    <Ionicons
                      style={styles.cancelHeaderText}
                      name="close"
                      size={24}
                    />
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
                      placeholderTextColor="#918f8f"
                      onChangeText={(text) =>
                        handleManualInputChange("shop", text)
                      }
                    />

                    <TextInput
                      placeholder="Floor"
                      style={[styles.input, styles.halfInput]}
                      value={manualAddress.floor}
                      placeholderTextColor="#918f8f"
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
                      placeholderTextColor="#918f8f"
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
                      placeholderTextColor="#918f8f"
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
                      placeholderTextColor="#918f8f"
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
  mapOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: "rgba(0, 0, 0, 0.61)",
  },
  closeText: {
    fontSize: fs(18),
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
  topBar: {
    position: "absolute",
    top: 60,
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    zIndex: 20,
  },

  topCloseBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  mapDisabledIcon: {
    width: 64,
    height: 64,
    tintColor: "#63B82F",
    marginBottom: 20,
  },

  mapDisabledTitle: {
    fontSize: fs(20),
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 8,
  },

  mapDisabledText: {
    fontSize: fs(14),
    color: "#D1D5E0",
    textAlign: "center",
    lineHeight: lh(20),
  },

  /* ================= BOTTOM CARD ================= */

  bottomContent: {
    paddingTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 40,
    backgroundColor: Colors.textLight,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    height: 300,
    zIndex: 20,
    justifyContent: "space-between",
  },

  addressPreview: {
    padding: 16,
  },

  addressLabel: {
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
    color: Colors.gray700,
    marginBottom: 4,
  },

  addressText: {
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
    color: Colors.textDark,
  },

  buttonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 40,
    gap: 20,
  },

  manualBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#63B82F",
    alignItems: "center",
    flex: 1,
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
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "flex-end",
  },

  manualSheet: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    zIndex: 20,
  },

  sheetHeader: {
    flexDirection: "row",
    marginBottom: 16,
    justifyContent: "space-between",
  },

  sheetTitle: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  cancelHeaderText: {
    color: Colors.gray600,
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
    backgroundColor: "#ffffff",
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 4,
    fontSize: fs(14),
    borderWidth: 0.7,
    borderColor: "#a9a9a9",
  },

  halfInput: {
    flex: 1,
  },

  inputError: {
    borderColor: "#EF4444",
  },

  errorText: {
    fontSize: fs(11),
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
    marginBottom: 20,
  },

  saveBtnDisabled: {
    backgroundColor: "#D1F2D5",
  },

  saveBtnText: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.textLight,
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
    fontSize: fs(15),
    fontWeight: "500",
  },

  suggestionsContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginTop: 6,
    maxHeight: 220,
    overflow: "hidden",
    elevation: 5,
    zIndex: 999,
  },

  suggestionItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  suggestionText: {
    fontSize: fs(14),
    color: "#333",
  },
});
