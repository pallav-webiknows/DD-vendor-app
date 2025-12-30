import { FloatingInput } from "@/components/common/FloatingInput";
import { OtpInput } from "@/components/common/OtpInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import GradientScreen from "@/components/layout/ScreenLayout";
import { ToastUI } from "@/components/toast/toastUi";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { Colors, fontStyle, Typography } from "@/theme";
import { maskPhone } from "@/utils/maskPhoneNumber";
import { showToast } from "@/utils/toast";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  View
} from "react-native";
import Toast from "react-native-toast-message";

type PhoneLoginStep = "PHONE" | "OTP" | "TERMS";
type MpinLoginStep = "MPIN" | "TERMS";

const OtpBasedLoginForm = ({ setIsMpinLogin }: any) => {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [step, setStep] = useState<PhoneLoginStep>("PHONE");

  const isPhoneValid = phone.length >= 10;
  const isOtpComplete = otp.every(d => d !== "");

  return (
    <View style={styles.loginWrapper}>
      <Text style={styles.title}>Get Started</Text>

      {step === "PHONE" && (
        <>
          <Text style={styles.subtitle}>
            Enter your mobile number to continue
          </Text>

          <FloatingInput
            label="Phone Number"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            required
          />

          <View style={styles.buttonGroup}>
            <PrimaryButton
              title="Send OTP"
              fullWidth
              disabled={!isPhoneValid}
              onPress={() => setStep("OTP")}
            />

            <PrimaryButton
              title="Continue with MPIN"
              fullWidth
              onPress={() => setIsMpinLogin(true)}
            />
          </View>
        </>
      )}

      {step === "OTP" && (
        <>
          <Text style={styles.subtitle}>
            Enter the OTP sent to {maskPhone(phone)}
          </Text>

          <OtpInput
            length={6}
            value={otp}
            onChange={setOtp}

          />

          <View style={styles.buttonGroup}>
            <PrimaryButton
              title="Continue"
              fullWidth
              disabled={!isOtpComplete}
              onPress={() => router.push("/(auth)/termCondition")}
            />

            <PrimaryButton
              title="Change number"
              fullWidth
              onPress={() => setStep("PHONE")}
            />
          </View>
        </>
      )}


    </View>
  );
};


const MPINBasedLoginForm = ({ onBack }: { onBack: () => void }) => {
  const [vendorID, setVendorID] = useState("");
  const [mpin, setMpin] = useState(Array(4).fill(""));
  const [step, setStep] = useState<MpinLoginStep>("MPIN");

  const isMpinComplete = mpin.every(d => d !== "");
  const isVendorValid = vendorID.length > 3;

const showMsg =()=>{
Toast.show({
  type: "success",   
  text1: "Step completed 🎉",
  text2: "You earned 20 points",
})
}
  return (
    <View style={styles.loginWrapper}>
      <Text style={styles.title}>Get Started</Text>

      {step === "MPIN" && (
        <>
          <Text style={styles.subtitle}>
            Enter your Vendor ID and MPIN
          </Text>

          <FloatingInput
            label="Vendor ID"
            value={vendorID}
            onChangeText={setVendorID}
          />

          <OtpInput
            length={4}
            value={mpin}
            onChange={setMpin}
            secure
          />

          <View style={styles.buttonGroup}>
            <PrimaryButton
              title="Continue"
              fullWidth
              disabled={!isVendorValid || !isMpinComplete}
              onPress={() => router.push("/(auth)/termCondition")}
            />

            <PrimaryButton
              title="Use OTP instead"
              fullWidth
              onPress={onBack}
            />
          </View>
        </>
      )}


    </View>
  );
};


const Index = () => {
  const [isMpinLogin, setIsMpinLogin] = useState(false);

  return (
    <GradientScreen>
      {/* Header */}
      <View style={styles.header}>
        <Image
          source={require("@/assets/png/AppLogo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Bottom Drawer */}
      <BottomDrawer heightPercent={isMpinLogin ? 0.64 : 0.50}>
        {isMpinLogin ? (<MPINBasedLoginForm onBack={() => setIsMpinLogin(false)} />)
          : (<OtpBasedLoginForm setIsMpinLogin={setIsMpinLogin} />)}

        <Text style={styles.bottomText}>
          By continuing, you agree to DearDabba’s{" "}
          <Text style={styles.termCondi}>Terms & Conditions</Text>
        </Text>
      </BottomDrawer>
    </GradientScreen>
  );
}

export default Index

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginTop: 48,
  },
  logo: {
    width: 280,
    height: 280,
  },

  /* Form */
  loginWrapper: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    alignItems: "center",
    marginVertical: 16,
  },

  title: {
    fontSize: 28,
    color: Colors.textDark,
    fontFamily: fontStyle.bold,
    textTransform: "capitalize"
  },

  subtitle: {
    fontSize: Typography.h3,
    color: Colors.textDark,
    marginTop: 6,
    fontFamily: fontStyle.semiBold,
    marginBottom: 20,
  },

  buttonGroup: {
    marginTop: 18,
    gap: 14,
    width: "100%"
  },

  /* Terms */
  bottomText: {
    marginTop: 18,
    fontSize: Typography.small,
    color: Colors.gray600,
    fontFamily: fontStyle.semiBold,
    textAlign: "center",
    lineHeight: 24,
  },

  termCondi: {
    color: Colors.primary,
    textDecorationLine: "underline",
  },
});
