import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, usePathname, useRouter } from "expo-router";
import { Colors, fontStyle, Typography } from "@/theme";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import Divider from "@/components/common/Divider";
import TimeInput from "@/components/common/TimeInput";
import { SelectionItem, ToggleButton } from "@/components/common/selections";
import { useAddressStore } from "@/store/address.store";
import AddressPickerModal from "@/components/common/AddressMapModel";

const ALL_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

type StepFormProps = {
  onSuccess: () => void;
};

const BusinessInfoForm = ({ onSuccess }: StepFormProps) => {
  const router = useRouter();
  const { addressData } = useAddressStore();
  const pathname = usePathname(); // e.g. "/(onboard)/businessInfo"

  console.log("Current page:", pathname);

  // Basic
  const [ownerName, setOwnerName] = useState("");
  const [restaurantName, setRestaurantName] = useState("");

  // address + coords
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState<string | null>(null);
  const [longitude, setLongitude] = useState<string | null>(null);

  // Contact
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [whatsappSame, setWhatsappSame] = useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState("");

  // Category
  const [businessCategory, setBusinessCategory] = useState("");
  const [subCategory, setSubCategory] = useState("Food Truck");

  // Days & Timing
  const [workingDays, setWorkingDays] = useState<string[]>(ALL_DAYS);
  const [openingTime, setOpeningTime] = useState<Date>(new Date());
  const [closingTime, setClosingTime] = useState<Date>(new Date());
  const [showAddressModal, setShowAddressModal] = useState(false);
  const toggleDay = (day: string) => {
    setWorkingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  // when user comes back from /address with params, update local state
  useEffect(() => {
    if (addressData) {
      setAddress(addressData.address);
      setLatitude(addressData.latitude);
      setLongitude(addressData.longitude);
    }
  }, [addressData]);
  const openAddressPicker = () => {
    router.push("/addLocationMap");
  };

  const handleSave = () => {
    // here you have address + latitude + longitude in state
    console.log("Address:", address);
    console.log("Lat:", latitude);
    console.log("Lng:", longitude);

    // TODO: validate that address, latitude, longitude are present before submit
    onSuccess();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* BASIC DETAILS */}
      <Text style={styles.sectionTitle}>Basic Details</Text>

      <FloatingInput
        label="Owner’s Full Name"
        required
        value={ownerName}
        onChange={setOwnerName}
      />
      <FloatingInput
        label="Restaurant Name"
        required
        value={restaurantName}
        onChange={setRestaurantName}
      />

      {/* Address field behaves like a picker */}
      <TouchableOpacity
        onPress={() => setShowAddressModal(true)}
        activeOpacity={0.7}
      >
        <FloatingInput
          label="Address"
          required
          value={address}
          onChange={() => {}}
          editable={false}
          pointerEvents="none"
        />
      </TouchableOpacity>

      <Divider />

      {/* CONTACT DETAILS */}
      <Text style={styles.sectionTitle}>Owner Contact Details</Text>
      <Text style={styles.helperText}>
        To get updates on payments, customer complaints, order acceptance etc.
      </Text>

      <FloatingInput
        label="Email Address"
        required
        value={email}
        onChange={setEmail}
      />
      <Text style={styles.successText}>
        You will receive a verification email on this ID
      </Text>

      <FloatingInput
        label="Mobile Number"
        required
        keyboardType="phone-pad"
        prefix="+91"
        value={mobile}
        onChange={setMobile}
      />

      <Text style={styles.helperText}>
        Provide your WhatsApp number to get insights on menu, ratings etc
      </Text>

      <SelectionItem
        type="radio"
        label="My WhatsApp number is same as above"
        selected={whatsappSame}
        onPress={() => setWhatsappSame(true)}
      />

      <SelectionItem
        type="radio"
        label="I have a different WhatsApp number"
        selected={!whatsappSame}
        onPress={() => setWhatsappSame(false)}
      />

      {!whatsappSame && (
        <>
          <FloatingInput
            label="WhatsApp Number"
            required
            keyboardType="phone-pad"
            prefix="+91"
            value={whatsappNumber}
            onChange={setWhatsappNumber}
          />
          <Text style={styles.successText}>
            We’ll send an OTP to verify this number
          </Text>
        </>
      )}

      <Divider />

      {/* BUSINESS CATEGORY */}
      <Text style={styles.sectionTitle}>Business Category</Text>
      <FloatingInput
        label="Business Category"
        required
        value={businessCategory}
        onChange={setBusinessCategory}
      />
      <FloatingInput
        label="Sub Category"
        required
        value={subCategory}
        onChange={setSubCategory}
      />

      <Divider />

      {/* WORKING DAYS */}
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={styles.sectionTitle}>Working Days</Text>
        <ToggleButton
          label="Select All"
          value={workingDays.length === ALL_DAYS.length}
          onChange={(value) => setWorkingDays(value ? ALL_DAYS : [])}
        />
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {ALL_DAYS.map((day) => (
          <View key={day} style={{ width: "50%" }}>
            <SelectionItem
              type="checkbox"
              label={day}
              selected={workingDays.includes(day)}
              onPress={() => toggleDay(day)}
            />
          </View>
        ))}
      </View>

      <Divider />

      {/* TIMING */}
      <Text style={styles.sectionTitle}>Outlet Timing</Text>

      <View style={styles.row}>
        <TimeInput
          label="Opening Time"
          value={openingTime}
          onChange={setOpeningTime}
        />
        <TimeInput
          label="Closing Time"
          value={closingTime}
          onChange={setClosingTime}
        />
      </View>
      <AddressPickerModal
        visible={showAddressModal}
        onClose={() => setShowAddressModal(false)}
      />
      <PrimaryButton title="Save & Proceed" fullWidth onPress={handleSave} />
    </ScrollView>
  );
};

export default BusinessInfoForm;

const styles = StyleSheet.create({
  container: {
    padding: 4,
  },
  sectionTitle: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginTop: 6,
    marginBottom: 8,
  },
  helperText: {
    fontSize: Typography.small,
    color: Colors.gray600,
    marginBottom: 12,
  },
  successText: {
    fontSize: Typography.small,
    color: Colors.primary,
    textAlign: "center",
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
});
