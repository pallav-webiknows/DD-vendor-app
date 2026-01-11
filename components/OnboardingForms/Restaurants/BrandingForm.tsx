import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Image } from "react-native";
import { Colors, fontStyle, Typography } from "@/theme";
import UploadButton from "@/components/common/UploadFile";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";

type StepFormProps = {
  onSuccess: () => void;
};

const BrandingForm = ({ onSuccess }: StepFormProps) => {
  const [logo, setLogo] = useState<any>(null);

  const {
    addVendorBranding,
    actionLoading,
    brandingLogo,
    getVendorBrandingStatus,
  } = useOnboardingStore();

  /* ---------------- FETCH EXISTING BRANDING ---------------- */
  useEffect(() => {
    getVendorBrandingStatus();
  }, []);

  /* ---------------- NORMALIZE IMAGE URI (SINGLE SOURCE OF TRUTH) ---------------- */
  const previewUri = useMemo(() => {
    if (logo?.uri) return logo.uri;
    if (logo?.assets?.[0]?.uri) return logo.assets[0].uri;
    if (typeof logo === "string") return logo;
    if (brandingLogo) return brandingLogo;
    return null;
  }, [logo, brandingLogo]);

  /* ---------------- SUBMIT ---------------- */
  const handleProceed = async () => {
    // ✅ ALWAYS validate against what user actually sees
    if (!previewUri) {
      alert("Please upload your brand logo");
      return;
    }
    if (logo?.size > 5 * 1024 * 1024) {
      alert("Please select image under 5MB");
      return;
    }
    try {
      // Upload only if user selected a new image
      if (logo) {
        console.log(logo);
        await addVendorBranding(logo);
      }
      onSuccess();
    } catch (e: any) {
      alert(e?.response?.data?.message || "Failed to upload brand logo");
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Upload Your Brand Outlet Logo</Text>
        <Text style={styles.subtitle}>Upload your logo for maximum reach</Text>

        <UploadButton
          label="Upload here"
          bgColor={Colors.lightBackground}
          iconName="camera-outline"
          iconColor={Colors.primary}
          onPick={setLogo}
          textColor={Colors.primary}
        />

        {/* -------- IMAGE PREVIEW -------- */}
        {previewUri && (
          <Image source={{ uri: previewUri }} style={styles.preview} />
        )}
      </View>

      <PrimaryButton
        title="Proceed"
        fullWidth
        loading={actionLoading}
        disabled={!previewUri} // ✅ prevents race condition
        onPress={handleProceed}
        style={styles.button}
      />
    </ScrollView>
  );
};

export default BrandingForm;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "space-between",
    backgroundColor: Colors.textLight,
  },
  card: {
    backgroundColor: Colors.textLight,
    borderRadius: 16,
    marginTop: 16,
  },
  title: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginVertical: 4,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: fontStyle.regular,
    color: Colors.gray600,
    marginBottom: 16,
  },
  button: {
    marginTop: 30,
  },
  preview: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    resizeMode: "contain",
    marginBottom: 16,
    backgroundColor: Colors.lightBackground,
  },
});
