import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { Colors, fontStyle, Typography } from "@/theme";
import UploadButton from "@/components/common/UploadFile";
import { PrimaryButton } from "@/components/common/primaryButton";
type StepFormProps = {
  onSuccess: () => void;
};
const BrandingForm = ({ onSuccess }: StepFormProps) => {
  const [logo, setLogo] = useState<any>(null);

  const handleProceed = () => {
    const payload = {
      brandLogo: logo,
    };
    onSuccess();
    console.log("Branding Payload:", payload);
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
          iconName="document-text-outline"
          iconColor={Colors.primary}
          onPick={setLogo}
          textColor={Colors.primary}
        />
      </View>

      <PrimaryButton
        title="Proceed"
        fullWidth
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
});
