import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Linking,
  Dimensions,
} from "react-native";
import React, { useEffect, useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { useProfileManagementStore } from "@/store/profile.store";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { usePreventScreenCapture } from "expo-screen-capture";
import { fs } from "@/utils/scale";

const BASE_URL = process.env.EXPO_PUBLIC_IMAGE_API_URL;

/* ---------------- FIELD ---------------- */

const Field = ({ label, value }) => {
  if (!value) return null;

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
};

/* ---------------- DOCUMENT ---------------- */

const DocumentPreview = ({ label, url }) => {
  if (!url) return null;

  const fullUrl = BASE_URL + url.replace(/\\/g, "/");

  const isImage =
    fullUrl.includes(".png") ||
    fullUrl.includes(".jpg") ||
    fullUrl.includes(".jpeg");

  return (
    <TouchableOpacity
      style={styles.docContainer}
      onPress={() => Linking.openURL(fullUrl)}
    >
      <Text style={styles.docLabel}>{label}</Text>

      {isImage ? (
        <Image source={{ uri: fullUrl }} style={styles.docImage} />
      ) : (
        <View style={styles.pdfBox}>
          <Ionicons name="document-text-outline" size={40} color="#ff8c00" />
          <Text style={styles.pdfText}>Open Document</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

/* ---------------- SECTION ---------------- */

const Section = ({ title, icon, open, onPress, children }) => {
  return (
    <View style={styles.section}>
      <TouchableOpacity style={styles.sectionHeader} onPress={onPress}>
        <View style={styles.sectionTitleRow}>
          <Ionicons name={icon} size={18} color="#333" />
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>

        <Ionicons
          name={open ? "chevron-up-outline" : "chevron-down-outline"}
          size={20}
          color="#333"
        />
      </TouchableOpacity>

      {open && <View style={styles.sectionBody}>{children}</View>}
    </View>
  );
};

/* ---------------- MAIN SCREEN ---------------- */

const EditProfile = () => {
  const {
    businessData,
    legalData,
    bankData,
    brandingData,
    getBusinessInfo,
    getLegalDocumentation,
    getBankPayment,
    getBranding,
  } = useProfileManagementStore();

  const [open, setOpen] = useState("business");
  usePreventScreenCapture();

  useEffect(() => {
    getBusinessInfo();
    getLegalDocumentation();
    getBankPayment();
    getBranding();
  }, []);

  const business = businessData?.data;
  const legal = legalData?.data?.legalDocs;
  const bank = bankData?.data?.paymentDetails;
  const branding = brandingData?.data;

  return (
    <GradientScreen>
      <CommonHeader
        title="Your Details"
        onBackPress={() => router.push("/(tabs)/profile")}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* BUSINESS INFO */}

        <Section
          title="Business Information"
          icon="business-outline"
          open={open === "business"}
          onPress={() => setOpen(open === "business" ? "" : "business")}
        >
          <Field
            label="Owner Name"
            value={business?.businessInfo?.owner_full_name}
          />
          <Field
            label="Restaurant Name"
            value={business?.businessInfo?.restaurant_name}
          />
          <Field label="Email" value={business?.businessInfo?.email} />
          <Field label="Mobile" value={business?.businessInfo?.mobile_number} />
          <Field
            label="Category"
            value={business?.businessInfo?.business_category}
          />

          <Field label="Shop No" value={business?.addressDetails?.shop_num} />
          <Field
            label="Building"
            value={business?.addressDetails?.building_complex_name}
          />
          <Field label="Pincode" value={business?.addressDetails?.pincode} />

          <DocumentPreview
            label="Front Shop Image"
            url={business?.addressDetails?.front_pic_url}
          />
        </Section>

        {/* LEGAL DOC */}

        <Section
          title="Legal Documentation"
          icon="document-text-outline"
          open={open === "legal"}
          onPress={() => setOpen(open === "legal" ? "" : "legal")}
        >
          <Field label="PAN Number" value={legal?.pan_number} />
          <Field label="GSTIN" value={legal?.gstin} />

          <DocumentPreview
            label="Food Safety License"
            url={legal?.food_safety_license_url}
          />

          <DocumentPreview
            label="Trade License"
            url={legal?.trade_license_url}
          />

          <DocumentPreview
            label="Owner ID Proof"
            url={legal?.owner_id_proof_url}
          />
        </Section>

        {/* BANK */}

        <Section
          title="Bank & Payment Setup"
          icon="card-outline"
          open={open === "bank"}
          onPress={() => setOpen(open === "bank" ? "" : "bank")}
        >
          <Field label="Account Holder" value={bank?.account_holder_name} />
          <Field label="Account Number" value={bank?.account_number} />
          <Field label="IFSC Code" value={bank?.ifsc_code} />
          <Field label="Bank Name" value={bank?.bank_name} />
        </Section>

        {/* BRANDING */}

        <Section
          title="Branding"
          icon="pricetag-outline"
          open={open === "branding"}
          onPress={() => setOpen(open === "branding" ? "" : "branding")}
        >
          <DocumentPreview label="Brand Logo" url={branding?.brandLogoUrl} />
        </Section>
      </ScrollView>
    </GradientScreen>
  );
};

export default EditProfile;
const styles = StyleSheet.create({
  container: {
    padding: 16,
  },

  section: {
    backgroundColor: "#fff",
    borderRadius: 14,
    marginBottom: 14,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },

  sectionHeader: {
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  sectionTitle: {
    fontSize: fs(16),
    fontWeight: "600",
  },

  sectionBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },

  field: {
    backgroundColor: "#f6f6f6",
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
  },

  label: {
    fontSize: fs(12),
    color: "#888",
  },

  value: {
    fontSize: fs(15),
    fontWeight: "600",
    marginTop: 2,
  },

  docContainer: {
    marginTop: 14,
  },

  docLabel: {
    fontSize: fs(13),
    fontWeight: "600",
    marginBottom: 6,
  },

  docImage: {
    width: "100%",
    height: 160,
    borderRadius: 10,
    resizeMode: "cover",
  },

  pdfBox: {
    height: 120,
    borderRadius: 10,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },

  pdfText: {
    marginTop: 6,
    fontSize: fs(13),
    color: "#555",
  },
});
