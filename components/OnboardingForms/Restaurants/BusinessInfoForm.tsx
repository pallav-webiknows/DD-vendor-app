import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { Colors, fontStyle, Typography } from "@/theme";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import Divider from "@/components/common/Divider";
import TimeInput from "@/components/common/TimeInput";
import { SelectionItem, ToggleButton } from "@/components/common/selections";
import { useAddressStore } from "@/store/address.store";
import AddressPickerModal from "@/components/common/AddressMapModel";
import { useOnboardingStore } from "@/store/onboarding.store";
import CommonDropdown from "@/components/common/CommonDropDown";
import RestaurantAddressModal from "./RestaurantAddressModal";
import { Validators } from "@/utils/validator";
import Toast from "react-native-toast-message";

const ALL_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const PERCENTAGE_OPTIONS = Array.from({ length: 11 }, (_, i) => {
  const value = (i + 5).toString(); // 5 → 15
  return { label: `${value}%`, value };
});

export const CATEGORY_OPTIONS = [
  { label: "Restaurant", value: "Restaurant" },
  { label: "Catering Services", value: "Catering" },
  { label: "Tiffin Services", value: "Tiffin_service" },
  { label: "Home Chefs", value: "Home_chef" },
  {
    label: "Restaurants & Catering Services",
    value: "Restaurant_catering",
  },
];

type StepFormProps = {
  onSuccess: () => void;
};

const BusinessInfoForm = ({ onSuccess }: StepFormProps) => {
  const router = useRouter();
  const { addressData } = useAddressStore();
  const [open, setOpen] = useState(false);

  const [ownerName, setOwnerName] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [address, setAddress] = useState("");
  const [isVeg, setIsVeg] = useState<boolean>(true);
  const [latitude, setLatitude] = useState<string | null>(null);
  const [longitude, setLongitude] = useState<string | null>(null);
  const [mediaData, setMediaData] = useState<{
    directions?: string;
    images?: {
      front?: any;
      right?: any;
      left?: any;
      kitchen?: any;
    };
    audio?: any;
  }>({});

  // Contact
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [whatsappSame, setWhatsappSame] = useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [restaurantPercentage, setRestaurantPercentage] = useState<{
    label: string;
    value: string;
  } | null>(null);

  const [cateringPercentage, setCateringPercentage] = useState<{
    label: string;
    value: string;
  } | null>(null);
  // Category
  const [businessCategory, setBusinessCategory] = useState<{
    label: string;
    value: string;
  } | null>(null);

  // Days & Timing
  const [workingDays, setWorkingDays] = useState<string[]>(ALL_DAYS);
  const [openingTime, setOpeningTime] = useState<Date>(new Date());
  const [closingTime, setClosingTime] = useState<Date>(new Date());
  const [timeError, setTimeError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    ownerName?: string;
    restaurantName?: string;
    email?: string;
    mobile?: string;
    whatsapp?: string;
  }>({});
  const {
    addVendorBusinessInfo,
    getVendorBusinessInfo,
    actionLoading,
    statusLoading,
  } = useOnboardingStore();
  const [showAddressModal, setShowAddressModal] = useState(false);
  const toggleDay = (day: string) => {
    setWorkingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };
  useEffect(() => {
    const loadBusinessInfo = async () => {
      try {
        const res = await getVendorBusinessInfo();
        if (!res?.data) return;

        const { businessInfo, addressDetails, workingDays } = res.data;

        // ---------- BUSINESS INFO ----------
        setOwnerName(businessInfo?.owner_full_name ?? "");
        setRestaurantName(businessInfo?.restaurant_name ?? "");
        setEmail(businessInfo?.email ?? "");
        setMobile(businessInfo?.mobile_number ?? "");
        setWhatsappNumber(businessInfo?.whatsapp_number ?? "");

        // ---------- CATEGORY (OBJECT MATCH) ----------
        setBusinessCategory(
          CATEGORY_OPTIONS.find(
            (c) => c.value === businessInfo?.business_category,
          ) || null,
        );

        // ---------- ADDRESS ----------
        setAddress(addressDetails?.building_complex_name ?? "");
        setLatitude(addressDetails?.latitude ?? null);
        setLongitude(addressDetails?.longitude ?? null);

        // ---------- WORKING DAYS ----------
        if (Array.isArray(workingDays)) {
          setWorkingDays(workingDays.map((d) => d.day));
        }

        // ---------- TIMINGS ----------
        if (workingDays?.length > 0) {
          setOpeningTime(new Date(`1970-01-01T${workingDays[0].opening_time}`));
          setClosingTime(new Date(`1970-01-01T${workingDays[0].closing_time}`));
        }
      } catch (e) {
        console.log("❌ Failed to fetch business info", e);
      }
    };

    loadBusinessInfo();
  }, []);
  const isRestaurantAndCatering =
    businessCategory?.value === "Restaurant_catering";

  // when user comes back from /address with params, update local state
  useEffect(() => {
    if (addressData) {
      setAddress(addressData.address);
      setLatitude(addressData.latitude);
      setLongitude(addressData.longitude);
    }
  }, [addressData]);

  useEffect(() => {
    if (!isRestaurantAndCatering) {
      setRestaurantPercentage(null);
      setCateringPercentage(null);
    }
  }, [isRestaurantAndCatering]);

  if (statusLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading business info...</Text>
      </View>
    );
  }
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  const appendIfExists = (fd: FormData, key: string, file?: any) => {
    if (!file) return;

    const asset = file?.assets?.[0] ?? file;
    if (!asset?.uri) return;

    fd.append(key, {
      uri: asset.uri,
      name: asset.fileName || asset.name || `${key}.jpg`,
      type: asset.mimeType || asset.type || "image/jpeg",
    } as any);
  };
  const validateTimings = (open: Date, close: Date) => {
    if (!open || !close) return "Opening and closing time are required";

    const openMinutes = open.getHours() * 60 + open.getMinutes();
    const closeMinutes = close.getHours() * 60 + close.getMinutes();

    if (closeMinutes <= openMinutes) {
      return "Closing time must be after opening time";
    }

    return null;
  };
  const handleSave = async () => {
    const newErrors: typeof errors = {};

    const ownerErr = Validators.name(ownerName, "Owner name");
    if (ownerErr) newErrors.ownerName = ownerErr;

    const restErr = Validators.required(restaurantName, "Restaurant name");
    if (restErr) newErrors.restaurantName = restErr;

    const emailErr = Validators.email(email);
    if (emailErr) newErrors.email = emailErr;

    const mobileErr = Validators.mobile(mobile);
    if (mobileErr) newErrors.mobile = mobileErr;

    if (!whatsappSame) {
      const waErr = Validators.mobile(whatsappNumber);
      if (waErr) newErrors.whatsapp = waErr;
    }
    const timingError = validateTimings(openingTime, closingTime);
    if (timingError) {
      setTimeError(timingError);
      return;
    }
    setTimeError(null);

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;
    if (isRestaurantAndCatering) {
      if (!restaurantPercentage || !cateringPercentage) {
        alert(
          "Please select business percentage for both Restaurant and Catering",
        );
        return;
      }
    }

    const formData = new FormData();

    // ---------- BUSINESS PERCENTAGE ----------
    if (isRestaurantAndCatering) {
      formData.append(
        "restaurant_percentage",
        restaurantPercentage!.value, // e.g. "15"
      );

      formData.append(
        "catering_percentage",
        cateringPercentage!.value, // e.g. "20"
      );
    }

    // ---------- TEXT ----------
    formData.append("owner_full_name", ownerName);
    formData.append("restaurant_name", restaurantName);
    formData.append("email", email);
    formData.append("mobile_number", mobile);
    formData.append("whatsapp_number", whatsappSame ? mobile : whatsappNumber);
    formData.append("business_category", businessCategory.value);
    formData.append("is_veg", isVeg ? "1" : "0");
    formData.append("address", address);
    formData.append("building_complex_name", address || "NA");
    formData.append("latitude", latitude ?? "19.0760");
    formData.append("longitude", longitude ?? "72.8777");

    formData.append("working_days", JSON.stringify(workingDays));
    formData.append("opening_time", formatTime(openingTime));
    formData.append("closing_time", formatTime(closingTime));

    formData.append("shop_num", "NA");
    formData.append("floor", "0");
    formData.append("pincode", "400001");
    formData.append("landmark", "Near main road");
    console.log(mediaData);
    // ---------- OPTIONAL MEDIA ----------
    appendIfExists(formData, "front_pic", mediaData?.images?.front);
    appendIfExists(formData, "right_angle_pic", mediaData?.images?.right);
    appendIfExists(formData, "left_angle_pic", mediaData?.images?.left);
    appendIfExists(formData, "kitchen_pic", mediaData?.images?.kitchen);
    appendIfExists(formData, "audio", mediaData?.audio);

    try {
    const res=  await addVendorBusinessInfo(formData);
           Toast.show({
              type: "success",
              text1:`${res?.message}`,
              text2: `You earned ${res?.starsEarned?.points} points ⭐`,
            });
      onSuccess();
    } catch (e: any) {
      alert(e?.response?.data?.message || "Failed");
    }
  };

  // const handleSave = async () => {
  //   const newErrors: typeof errors = {};
  //   let hasBlockingError = false;
  //   let toastMessage: string | null = null;

  //   // ---------- BASIC ----------
  //   const ownerErr = Validators.name(ownerName, "Owner name");
  //   if (ownerErr) newErrors.ownerName = ownerErr;

  //   const restErr = Validators.required(restaurantName, "Restaurant name");
  //   if (restErr) newErrors.restaurantName = restErr;

  //   // ---------- ADDRESS ----------
  //   if (!address.trim()) {
  //     hasBlockingError = true;
  //     toastMessage = "Please select address";
  //   } else {
  //     const addressParts = address
  //       .split(",")
  //       .map((p) => p.trim())
  //       .filter(Boolean);

  //     if (addressParts.length < 2) {
  //       hasBlockingError = true;
  //       toastMessage =
  //         "Address must be comma separated (e.g. Street, Area, City)";
  //     }
  //   }

  //   // ---------- CATEGORY ----------
  //   if (!businessCategory && !toastMessage) {
  //     hasBlockingError = true;
  //     toastMessage = "Please select business category";
  //   }

  //   // ---------- CONTACT ----------
  //   const emailErr = Validators.email(email);
  //   if (emailErr) newErrors.email = emailErr;

  //   const mobileErr = Validators.mobile(mobile);
  //   if (mobileErr) newErrors.mobile = mobileErr;

  //   if (!whatsappSame) {
  //     const waErr = Validators.mobile(whatsappNumber);
  //     if (waErr) newErrors.whatsapp = waErr;
  //   }

  //   // ---------- WORKING DAYS ----------
  //   if (workingDays.length === 0 && !toastMessage) {
  //     hasBlockingError = true;
  //     toastMessage = "Please select at least one working day";
  //   }

  //   // ---------- BUSINESS PERCENTAGE ----------
  //   if (
  //     isRestaurantAndCatering &&
  //     (!restaurantPercentage || !cateringPercentage) &&
  //     !toastMessage
  //   ) {
  //     hasBlockingError = true;
  //     toastMessage =
  //       "Please select business percentage for both Restaurant and Catering";
  //   }

  //   // ---------- TIMINGS ----------
  //   const timingError = validateTimings(openingTime, closingTime);
  //   if (timingError && !toastMessage) {
  //     setTimeError(timingError);
  //     hasBlockingError = true;
  //     toastMessage = timingError;
  //   } else {
  //     setTimeError(null);
  //   }

  //   // ---------- APPLY INLINE ERRORS ----------
  //   setErrors(newErrors);

  //   // ---------- STOP IF ANY ERROR ----------
  //   if (hasBlockingError || Object.keys(newErrors).length > 0) {
  //     Toast.show({
  //       type: "error",
  //       text1: "Action required",
  //       text2:
  //         toastMessage || "Please fix the highlighted fields and try again",
  //     });
  //     return;
  //   }

  //   // ---------- FORM DATA (UNCHANGED) ----------
  //   const formData = new FormData();

  //   if (isRestaurantAndCatering) {
  //     formData.append("restaurant_percentage", restaurantPercentage!.value);
  //     formData.append("catering_percentage", cateringPercentage!.value);
  //   }

  //   formData.append("owner_full_name", ownerName);
  //   formData.append("restaurant_name", restaurantName);
  //   formData.append("email", email);
  //   formData.append("mobile_number", mobile);
  //   formData.append("whatsapp_number", whatsappSame ? mobile : whatsappNumber);
  //   formData.append("business_category", businessCategory.value);
  //   formData.append("is_veg", isVeg ? "1" : "0");
  //   formData.append("address", address);
  //   formData.append("building_complex_name", address || "NA");
  //   formData.append("latitude", latitude ?? "19.0760");
  //   formData.append("longitude", longitude ?? "72.8777");

  //   formData.append("working_days", JSON.stringify(workingDays));
  //   formData.append("opening_time", formatTime(openingTime));
  //   formData.append("closing_time", formatTime(closingTime));

  //   formData.append("shop_num", "NA");
  //   formData.append("floor", "0");
  //   formData.append("pincode", "400001");
  //   formData.append("landmark", "Near main road");

  //   appendIfExists(formData, "front_pic", mediaData?.images?.front);
  //   appendIfExists(formData, "right_angle_pic", mediaData?.images?.right);
  //   appendIfExists(formData, "left_angle_pic", mediaData?.images?.left);
  //   appendIfExists(formData, "kitchen_pic", mediaData?.images?.kitchen);
  //   appendIfExists(formData, "audio", mediaData?.audio);

  //   try {
  //     await addVendorBusinessInfo(formData);
  //     onSuccess();
  //   } catch (e: any) {
  //     Toast.show({
  //       type: "error",
  //       text1: "Save failed",
  //       text2: e?.response?.data?.message || "Something went wrong",
  //     });
  //   }
  // };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* BASIC DETAILS */}
      <Text style={styles.sectionTitle}>Basic Details</Text>

      <FloatingInput
        label="Owner’s Full Name"
        required
        value={ownerName}
        error={errors.ownerName}
        onChange={(v) => {
          setOwnerName(v);
          if (errors.ownerName)
            setErrors((e) => ({ ...e, ownerName: undefined }));
        }}
      />
      <FloatingInput
        label="Restaurant Name"
        required
        value={restaurantName}
        error={errors.restaurantName}
        onChange={(v) => {
          setRestaurantName(v);
          if (errors.restaurantName)
            setErrors((e) => ({ ...e, restaurantName: undefined }));
        }}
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
      <PrimaryButton
        title="More Details"
        fullWidth
        onPress={() => setOpen(true)}
      />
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
        error={errors.email}
        onChange={(v) => {
          setEmail(v);
          if (errors.email) setErrors((e) => ({ ...e, email: undefined }));
        }}
      />
      <Text style={styles.successText}>
        You will receive a verification email on this ID
      </Text>

      <FloatingInput
        label="Mobile Number"
        required
        keyboardType="phone-pad"
        value={mobile}
        error={errors.mobile}
        onChange={(v) => {
          setMobile(v);
          if (errors.mobile) setErrors((e) => ({ ...e, mobile: undefined }));
        }}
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
            value={whatsappNumber}
            error={errors.whatsapp}
            onChange={(v) => {
              setWhatsappNumber(v);
              if (errors.whatsapp)
                setErrors((e) => ({ ...e, whatsapp: undefined }));
            }}
          />
          <Text style={styles.successText}>
            We’ll send an OTP to verify this number
          </Text>
        </>
      )}

      <Divider />

      {/* BUSINESS CATEGORY */}
      <Text style={styles.sectionTitle}>Business Category</Text>
      <Text
        style={{
          color: Colors.textDark,
          fontFamily: fontStyle.medium,
          marginTop: 0,
          marginBottom: 8,
        }}
      >
        For Example: Restaurants & cafes
      </Text>
      <CommonDropdown
        label="Select Category"
        value={businessCategory}
        options={CATEGORY_OPTIONS}
        onSelect={(item) => setBusinessCategory(item)}
      />
      {/* <FloatingInput
        label="Business Category"
        required
        value={businessCategory}
        onChange={(e) => setBusinessCategory(e.nativeEvent.text)}
      /> */}

      {isRestaurantAndCatering && (
        <>
          <Divider />

          <Text style={styles.sectionTitle}>Business Percentage</Text>
          <Text style={styles.helperText}>
            Please select how your business is split
          </Text>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <CommonDropdown
                label="Restaurant %"
                value={restaurantPercentage}
                options={PERCENTAGE_OPTIONS}
                onSelect={setRestaurantPercentage}
              />
            </View>

            <View style={{ flex: 1 }}>
              <CommonDropdown
                label="Catering %"
                value={cateringPercentage}
                options={PERCENTAGE_OPTIONS}
                onSelect={setCateringPercentage}
              />
            </View>
          </View>
        </>
      )}

      <Divider />
      <Text style={styles.sectionTitle}>Food Type</Text>
      <View
        style={{
          flex: 1,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <SelectionItem
          type="radio"
          label="Pure Veg"
          selected={isVeg === true}
          onPress={() => setIsVeg(true)}
        />

        <SelectionItem
          type="radio"
          label="Non Veg"
          selected={isVeg === false}
          onPress={() => setIsVeg(false)}
        />
      </View>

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
          onChange={(t) => {
            setOpeningTime(t);
            if (timeError) setTimeError(null);
          }}
        />
        <TimeInput
          label="Closing Time"
          value={closingTime}
          onChange={(t) => {
            setClosingTime(t);
            if (timeError) setTimeError(null);
          }}
        />
      </View>
      {timeError && (
        <Text
          style={{ color: Colors.brandRed, fontSize: 12, marginBottom: 10 }}
        >
          {timeError}
        </Text>
      )}

      <AddressPickerModal
        visible={showAddressModal}
        onClose={() => setShowAddressModal(false)}
      />
      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        loading={actionLoading}
        onPress={() => handleSave()}
      />
      <RestaurantAddressModal
        visible={open}
        onClose={() => setOpen(false)}
        onSave={(data: any) => {
          setMediaData(data);
        }}
      />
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
    marginBottom: 0,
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
