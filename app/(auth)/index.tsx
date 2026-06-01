import { FloatingInput } from "@/components/common/FloatingInput";
import { OtpInput } from "@/components/common/OtpInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import GradientScreen from "@/components/layout/ScreenLayout";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { useField } from "@/hooks/useFields";

import { useAuthStore } from "@/store/auth.store";
import { Colors, fontStyle, Typography } from "@/theme";
import fcmTokenStorage from "@/utils/fcmTokenStorage";
import { maskPhone } from "@/utils/maskPhoneNumber";
import { Validators } from "@/utils/validator";

import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Dimensions,
  Image,
  Keyboard,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ms } from "react-native-size-matters";
import Toast from "react-native-toast-message";

type PhoneLoginStep = "PHONE" | "OTP" | "TERMS";
type MpinLoginStep = "MPIN" | "TERMS";
const OTP_TIMER = 60;
const OtpBasedLoginForm = ({ setIsMpinLogin }: any) => {
  const phone = useField();
  const { t } = useTranslation();
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [step, setStep] = useState<PhoneLoginStep>("PHONE");
  const [timer, setTimer] = useState(OTP_TIMER);
  const [canResend, setCanResend] = useState(false);
  const isPhoneValid = phone.value.length === 10;
  const { sendOtp, authLoading, verifyOtp } = useAuthStore();
  const isOtpComplete = otp.every((d) => d !== "");
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const loadToken = async () => {
      const t = await fcmTokenStorage.getToken();
      setToken(t);
    };

    loadToken();
  }, []);
  const handleSendOTP = async () => {
    const isValid = phone.validate(Validators.mobile);
    if (!isValid) return;
    try {
      await sendOtp(phone.value);
      Toast.show({
        type: "success",
        text1: "OTP Sent",
        text2: `OTP sent to ${maskPhone(phone.value)}`,
        visibilityTime: 2500,
      });

      setStep("OTP");
      startOtpTimer();
    } catch (e) {
      console.log(e);
      Toast.show({
        type: "error",
        text1: "Failed to send OTP",
        text2: `${e}` || "Please Try again.",
        visibilityTime: 2500,
      });
    }
  };
  const handleVerifyOtp = async () => {
    if (!isOtpComplete) return;

    try {
      await verifyOtp({
        phone: phone.value,
        otp: otp.join(""),
        fcm_token: token ?? "",
      });
      Toast.show({
        type: "success",
        text1: "Login Successful",
        text2: "Welcome back 👋",
        visibilityTime: 2500,
      });
      router.replace("/_redirect");
    } catch (e: any) {
      Toast.show({
        type: "error",
        text1: "Invalid OTP",
        text2: e?.response?.data?.message || "Please enter correct OTP",
        visibilityTime: 2500,
      });
    }
  };

  useEffect(() => {
    if (isOtpComplete) {
      handleVerifyOtp();
    }
  }, [otp]);

  useEffect(() => {
    if (step !== "OTP") return;

    if (timer === 0) {
      setCanResend(true);
      return;
    }

    const interval = setInterval(() => {
      setTimer((t) => t - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer, step]);

  const startOtpTimer = () => {
    setTimer(OTP_TIMER);
    setCanResend(false);
  };
  const handleResendOtp = async () => {
    if (!canResend) return;

    try {
      await sendOtp(phone.value);
      Toast.show({
        type: "info",
        text1: "OTP Resent",
        text2: "Check your phone",
        visibilityTime: 2500,
      });
      setOtp(Array(6).fill(""));
      startOtpTimer();
    } catch (e: any) {
      Toast.show({
        type: "error",
        text1: "Resend Failed",
        text2: "Please try again later",
        visibilityTime: 2500,
      });
    }
  };

  return (
    <View style={styles.loginWrapper}>
      <Text allowFontScaling={false} style={styles.title}>
        {t("get_started")}
      </Text>

      {step === "PHONE" && (
        <>
          <Text allowFontScaling={false} style={styles.subtitle}>
            {t("enter_mobile_continue", { phone: maskPhone(phone.value) })}
          </Text>

          <FloatingInput
            label={t("phone_number")}
            keyboardType="phone-pad"
            value={phone.value}
            maxLength={10}
            error={phone.error ?? undefined}
            returnKeyType="done"
            onSubmitEditing={handleSendOTP}
            onChange={(text) => {
              phone.setValue(text);
              if (phone.error) phone.setError(null);
              if (text.length <= 10) {
                if (phone.error) phone.setError(null);
              }
            }}
            required
          />

          <View style={styles.buttonGroup}>
            <PrimaryButton
              title={t("continue")}
              fullWidth
              loading={authLoading}
              disabled={!isPhoneValid}
              onPress={handleSendOTP}
            />

            <PrimaryButton
              title={t("continue_with_mpin")}
              fullWidth
              onPress={() => setIsMpinLogin(true)}
            />
          </View>
        </>
      )}

      {step === "OTP" && (
        <>
          <Text allowFontScaling={false} style={styles.subtitle}>
            {t("enter_otp_sent", { phone: maskPhone(phone.value) })}
          </Text>

          <OtpInput length={6} value={otp} onChange={setOtp} />
          <Text allowFontScaling={false} style={styles.resendText}>
            {canResend ? (
              <Text onPress={handleResendOtp} style={styles.resendBtn}>
                {t("resend_otp")}
              </Text>
            ) : (
              `Resend OTP in ${timer}s`
            )}
          </Text>

          <View style={styles.buttonGroup}>
            <PrimaryButton
              title={t("continue")}
              fullWidth
              loading={authLoading}
              disabled={!isOtpComplete}
              onPress={handleVerifyOtp}
            />

            <PrimaryButton
              title={t("change_number")}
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
  const { t } = useTranslation();
  const [mpin, setMpin] = useState<string[]>(Array(4).fill(""));
  const [error, setError] = useState<string | null>(null);

  const { loginWithMpin, authLoading } = useAuthStore();

  const isVendorValid = vendorID.trim().length >= 1;
  const isMpinComplete = mpin.every((d) => d !== "");

  const handleMpinLogin = async () => {
    setError(null);

    if (!isVendorValid) {
      setError("Invalid Vendor ID");
      return;
    }

    if (!isMpinComplete) {
      setError("Please enter 4-digit MPIN");
      return;
    }

    try {
      await loginWithMpin({
        id: vendorID.trim(),
        mpin: Number(mpin.join("")),
      });
      Toast.show({
        type: "success",
        text1: "Login Successful",
        text2: "Welcome back 👋",
        visibilityTime: 2500,
      });

      router.replace("/_redirect");
    } catch (e: any) {
      setError(e?.response?.data?.message || "Invalid Vendor ID or MPIN");
      Toast.show({
        type: "error",
        text1: "Login Failed",
        text2: e?.response?.data?.message || "Invalid Vendor ID or MPIN",
        visibilityTime: 2500,
      });
    }
  };
  return (
    <View style={styles.loginWrapper}>
      <Text allowFontScaling={false} style={styles.title}>
        {t("get_started")}
      </Text>

      <Text allowFontScaling={false} style={styles.subtitle}>
        {t("enter_vendor_mpin")}
      </Text>
      <FloatingInput
        label={t("vendor_id")}
        value={vendorID}
        required
        error={!isVendorValid && vendorID ? "Invalid Vendor ID" : undefined}
        onChange={setVendorID}
      />

      <OtpInput
        length={4}
        value={mpin}
        secure
        onChange={(val) => {
          setMpin(val);
          if (error) setError(null);
        }}
      />

      {error && (
        <Text
          allowFontScaling={false}
          style={{ color: Colors.brandRed, marginTop: 8 }}
        >
          {error}
        </Text>
      )}

      <View style={styles.buttonGroup}>
        <PrimaryButton
          title={t("continue")}
          fullWidth
          loading={authLoading}
          disabled={!isVendorValid || !isMpinComplete}
          onPress={handleMpinLogin}
        />

        <PrimaryButton
          title={t("use_otp_instead")}
          fullWidth
          onPress={onBack}
        />
      </View>
    </View>
  );
};

const Index = () => {
  const [isMpinLogin, setIsMpinLogin] = useState(false);
  const { t } = useTranslation();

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
      <BottomDrawer heightPercent={isMpinLogin ? 0.65 : 0.6}>
        {isMpinLogin ? (
          <MPINBasedLoginForm onBack={() => setIsMpinLogin(false)} />
        ) : (
          <OtpBasedLoginForm setIsMpinLogin={setIsMpinLogin} />
        )}

        <Text allowFontScaling={false} style={styles.bottomText}>
          {t("agree_terms")}
          <TouchableOpacity
            onPress={() => router.push("/(auth)/termCondition")}
          >
            <Text allowFontScaling={false} style={styles.termCondi}>
              {t("terms_conditions")}
            </Text>
          </TouchableOpacity>
        </Text>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default Index;
const { width } = Dimensions.get("window");
const styles = StyleSheet.create({
  header: {
    paddingTop: 40,
    paddingBottom: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: Math.min(width * 0.6, 340),
    height: Math.min(width * 0.6, 340),
  },

  /* Form */
  loginWrapper: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    alignItems: "center",
    marginVertical: 8,
  },

  title: {
    fontSize: Typography.h1,
    color: Colors.textDark,
    fontFamily: fontStyle.bold,
    textTransform: "capitalize",
  },

  subtitle: {
    fontSize: Typography.body,
    color: Colors.gray600,
    marginTop: 6,
    fontFamily: fontStyle.semiBold,
  },

  buttonGroup: {
    marginTop: 18,
    gap: 14,
    width: "100%",
  },

  /* Terms */
  bottomText: {
    fontSize: Typography.small,
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
    textAlign: "center",
    textTransform: "capitalize",
  },

  termCondi: {
    color: Colors.primary,
    textDecorationLine: "underline",
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.body,
    paddingVertical: 10,
  },
  resendText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.brandRed,
    fontFamily: fontStyle.medium,
  },

  resendBtn: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },
});
