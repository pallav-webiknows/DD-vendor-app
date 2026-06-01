import { PrimaryButton } from "@/components/common/primaryButton";
import CommonHeader from "@/components/common/stackHeader";
import GradientScreen from "@/components/layout/ScreenLayout";
import { useAuthStore } from "@/store/auth.store";
import { useComplianceStore } from "@/store/compliance.store";
import { Colors, fontStyle, Typography } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

const TermCondition = () => {
  const [accepted, setAccepted] = useState(false);
  const {
  fetchTermStatus,
  acceptTermCondition,
  loading,
  termsAccepted,
} = useComplianceStore();
  const { token, user,logout } =useAuthStore();
  const { t } = useTranslation();

 const handleProceed = async () => {
  if (!accepted) return;

  try {
    // STEP 1: accept terms
    const acceptedSuccess = await acceptTermCondition();

    if (!acceptedSuccess) {
      Toast.show({
        type: "error",
        text1: "Failed to accept terms",
        text2: "Please Login or Sign up again to Accept The Terms.",
      });
      return;
    }

    // STEP 2: verify from GET API
    const latestStatus = await fetchTermStatus();

    console.log("Verified Terms Status:", latestStatus);

    // STEP 3: move only if backend confirms
    if (latestStatus) {
      router.replace("/(onboarding)/onboardStep1");
    } else {
      Toast.show({
        type: "error",
        text1: "Terms verification failed",
        text2: "Please try again.",
      });
    }
  } catch (e) {
    console.log(e);

    Toast.show({
      type: "error",
      text1: "Failed to accept terms",
      text2: "Please try again.",
    } );
  }
};
console.log(token, user, termsAccepted);

useEffect(() => {
  if (termsAccepted) {
    router.replace("/(onboarding)/onboardStep1");
  } else {
    // fetch latest status from backend to ensure sync
    fetchTermStatus();
  } 
}, []);
const BackPressHandler = async () => {
  if(token || user) {
    await  logout();
    router.replace("/(auth)");
  }
};

  return (
    <GradientScreen>
      <CommonHeader title={t("terms_conditions")} onBackPress={()=>BackPressHandler()} />
      <View style={styles.container}>
        {/* Content */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Text allowFontScaling={false} style={styles.text}>
            <Text allowFontScaling={false} style={styles.sectionTitle}>
              1. Introduction{"\n"}
            </Text>
            Welcome To [Company Name]. By Joining Our Food Delivery Team, You
            Agree To Comply With The Following Terms And Conditions. These
            Guidelines Ensure Smooth Operations And Customer Satisfaction.
            {"\n\n"}
            <Text allowFontScaling={false} style={styles.sectionTitle}>
              2. Eligibility{"\n"}
            </Text>
            All Delivery Partners Must Be At Least 18 Years Old.{"\n"}A Valid
            Driver’s License And Necessary Permits Are Required.{"\n"}A
            Smartphone With The Company’s Delivery App Installed Is Mandatory.
            {"\n\n"}
            <Text allowFontScaling={false} style={styles.sectionTitle}>
              3. Responsibilities{"\n"}
            </Text>
            Deliver Orders Promptly And In Good Condition.{"\n"}
            Follow Hygiene And Safety Standards.{"\n"}
            Maintain Professional Behavior With Customers And Restaurant
            Partners.
            {"\n\n"}
            <Text allowFontScaling={false} style={styles.sectionTitle}>
              4. Payment & Incentives{"\n"}
            </Text>
            Payment Is Processed Weekly/Monthly Based On Completed Deliveries.
            {"\n"}
            Incentives And Bonuses May Be Offered Based On Performance.
            {"\n\n"}
            <Text allowFontScaling={false} style={styles.sectionTitle}>
              5. Code Of Conduct{"\n"}
            </Text>
            No Tampering With Food Or Order Packaging.{"\n"}
            Respectful Communication With Customers And Vendors.{"\n"}
            No Involvement In Fraudulent Activities.
            {"\n\n"}
            <Text allowFontScaling={false} style={styles.sectionTitle}>
              6. Termination Policy{"\n"}
            </Text>
            Violation Of Company Policies May Result In Suspension Or
            Termination.
            {"\n"}
            Consistently Poor Performance May Lead To Contract Termination.
            {"\n\n"}
            <Text allowFontScaling={false} style={styles.sectionTitle}>
              7. Liability & Insurance{"\n"}
            </Text>
            The Company Is Not Liable For Personal Injuries Or Accidents.{"\n"}
            Delivery Partners Must Ensure Their Vehicle Is Insured And
            Roadworthy.
            {"\n\n"}
            <Text allowFontScaling={false} style={styles.sectionTitle}>
              8. Amendments{"\n"}
            </Text>
            The Company Reserves The Right To Update These Terms At Any Time.
            Continued Participation Implies Acceptance Of Any Changes.
            {"\n\n"}
            For Further Queries, Contact [Support Email / Phone].
          </Text>
        </ScrollView>

        {/* Agreement */}
        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setAccepted(!accepted)}
          activeOpacity={0.8}
        >
          <Ionicons
            name={accepted ? "checkbox" : "square-outline"}
            size={22}
            color={accepted ? Colors.primary : Colors.gray600}
          />
          <Text style={styles.checkboxText}>
            I Agree Above Terms & Condition
          </Text>
        </TouchableOpacity>

        {/* CTA */}
        <PrimaryButton
          title={t("proceed")}
          fullWidth
          disabled={!accepted}
          loading={loading}
          onPress={handleProceed}
        />
      </View>
    </GradientScreen>
  );
};

export default TermCondition;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },

  headerTitle: {
    textAlign: "center",
    fontSize: Typography.h2,
    fontFamily: fontStyle.bold,
    color: Colors.textLight,
    marginBottom: 12,
  },

  scrollContent: {
    paddingBottom: 24,
  },

  draft: {
    textAlign: "center",
    fontSize: Typography.h3,
    fontFamily: fontStyle.bold,
    color: Colors.textLight,
    marginBottom: 16,
  },

  sectionTitle: {
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  text: {
    fontSize: Typography.small,
    color: Colors.textDark,
    lineHeight: 22,
  },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 16,
    gap: 8,
  },

  checkboxText: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },
});
