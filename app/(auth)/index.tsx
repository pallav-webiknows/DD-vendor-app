import { FloatingInput } from "@/components/common/FloatingInput";
import { OtpInput } from "@/components/common/OtpInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import GradientScreen from "@/components/layout/ScreenLayout";
import { useField } from "@/hooks/useFields";
import { useAuthStore } from "@/store/auth.store";
import { Colors, fontStyle, Typography } from "@/theme";
import fcmTokenStorage from "@/utils/fcmTokenStorage";
import { maskPhone } from "@/utils/maskPhoneNumber";
import { Validators } from "@/utils/validator";

import { router } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Dimensions,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ms } from "react-native-size-matters";
import Toast from "react-native-toast-message";

type PhoneLoginStep = "PHONE" | "OTP";

const OTP_TIMER = 60;
const { width, height } = Dimensions.get("window");

const isSmallDevice = height < 700;
const horizontalPadding = width < 360 ? 12 : 16;
const cardRadius = width < 360 ? 28 : 36;

const TERMS_URL = "https://deardabba.com/vendor-terms-and-conditions";
const PRIVACY_URL = "https://deardabba.com/vendor-privacy-policy";
const DISCLAIMER_URL = "https://deardabba.com/vendor-disclaimer";

const OtpBasedLoginForm = ({
  setIsMpinLogin,
}: {
  setIsMpinLogin: (value: boolean) => void;
}) => {
  const phone = useField();
  const { t } = useTranslation();
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [step, setStep] = useState<PhoneLoginStep>("PHONE");
  const [timer, setTimer] = useState(OTP_TIMER);
  const [canResend, setCanResend] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  let RNOtpVerify: any = null;

  if (Platform.OS === "android") {
    try {
      RNOtpVerify = require("react-native-otp-verify").default;
    } catch (error) {
      console.log("react-native-otp-verify is not available:", error);
    }
  }

  const { sendOtp, authLoading, verifyOtp } = useAuthStore();

  const isPhoneValid = phone.value.trim().length === 10;
  const isOtpComplete = otp.every((d) => d !== "");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const loadToken = async () => {
      const savedToken = await fcmTokenStorage.getToken();
      setToken(savedToken);
    };
    loadToken();
  }, []);

  const startListening = async () => {
    // OTP auto-read is Android only
    if (Platform.OS !== "android" || !RNOtpVerify) {
      return;
    }

    try {
      RNOtpVerify.removeListener();

      await RNOtpVerify.getOtp();

      RNOtpVerify.addListener((message: any) => {
        const text =
          typeof message === "string" ? message : message?.message || "";

        const match = text.match(/\d{6}/);

        if (!match) return;

        const code = match[0];

        setOtp(code.split(""));

        RNOtpVerify.removeListener();
      });
    } catch (error) {
      console.log("OTP auto-read error:", error);
    }
  };
  const clearOtpTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startOtpTimer = useCallback(() => {
    clearOtpTimer();
    setTimer(OTP_TIMER);
    setCanResend(false);

    timerRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearOtpTimer();
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [clearOtpTimer]);

  useEffect(() => {
    return () => clearOtpTimer();
  }, [clearOtpTimer]);

  const handleSendOTP = async () => {
    const isValid = phone.validate(Validators.mobile);
    if (!isValid) return;

    try {
      await startListening();
      await sendOtp(phone.value.trim());

      Toast.show({
        type: "success",
        text1: "OTP Sent",
        text2: `OTP sent to ${maskPhone(phone.value)}`,
        visibilityTime: 2500,
      });

      setOtp(Array(6).fill(""));
      setStep("OTP");
      startOtpTimer();
    } catch (e: any) {
      Toast.show({
        type: "error",
        text1: "Failed to send OTP",
        text2: e?.response?.data?.message || "Please try again.",
        visibilityTime: 2500,
      });
    }
  };

  const handleVerifyOtp = useCallback(
    async (customOtp?: string) => {
      const finalOtp = customOtp ?? otp.join("");
      if (finalOtp.length !== 6 || isVerifyingOtp) return;

      try {
        setIsVerifyingOtp(true);

        await verifyOtp({
          phone: phone.value.trim(),
          otp: finalOtp,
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
      } finally {
        setIsVerifyingOtp(false);
      }
    },
    [isVerifyingOtp, otp, phone.value, token, verifyOtp],
  );

  const handleOtpChange = useCallback(
    (value: string[]) => {
      setOtp(value);
    },
    [handleVerifyOtp, isVerifyingOtp],
  );

  const handleResendOtp = async () => {
    if (!canResend) return;

    try {
      await startListening();
      await sendOtp(phone.value.trim());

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
        text2: e?.response?.data?.message || "Please try again later",
        visibilityTime: 2500,
      });
    }
  };

  useEffect(() => {
    return () => {
      if (Platform.OS === "android" && RNOtpVerify) {
        RNOtpVerify.removeListener();
      }
    };
  }, []);

  return (
    <View style={styles.loginWrapper}>
      <Text allowFontScaling={false} style={styles.title}>
        {t("get_started")}
      </Text>

      {step === "PHONE" && (
        <>
          <Text allowFontScaling={false} style={styles.subtitle}>
            {t("enter_mobile_continue")}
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
              const cleaned = text.replace(/[^\d]/g, "").slice(0, 10);
              phone.setValue(cleaned);
              if (phone.error) phone.setError(null);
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

          <View style={styles.otpBox}>
            <OtpInput
              length={6}
              value={otp}
              onChange={handleOtpChange}
              onComplete={handleVerifyOtp}
            />
          </View>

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
              loading={authLoading || isVerifyingOtp}
              disabled={!isOtpComplete || isVerifyingOtp}
              onPress={() => handleVerifyOtp()}
            />

            <PrimaryButton
              title={t("change_number")}
              fullWidth
              onPress={() => {
                clearOtpTimer();
                setOtp(Array(6).fill(""));
                setStep("PHONE");
              }}
            />
          </View>
          <Text allowFontScaling={false} style={styles.bottomText}>
            By continuing, I agree to
            <Text
              allowFontScaling={false}
              style={styles.termCondi}
              onPress={() => Linking.openURL(TERMS_URL)}
            >
              {t("terms_conditions")}
            </Text>
            {", "}
            <Text
              allowFontScaling={false}
              style={styles.termCondi}
              onPress={() => Linking.openURL(PRIVACY_URL)}
            >
              Privacy Policy
            </Text>
            {", and "}
            <Text
              allowFontScaling={false}
              style={styles.termCondi}
              onPress={() => Linking.openURL(DISCLAIMER_URL)}
            >
              {t("disclaimer")}
            </Text>
            {""} of DearDabba
          </Text>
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
      const message = e?.response?.data?.message || "Invalid Vendor ID or MPIN";
      setError(message);

      Toast.show({
        type: "error",
        text1: "Login Failed",
        text2: message,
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
        maxLength={10}
        returnKeyType="done"
        onSubmitEditing={handleMpinLogin}
        error={!isVendorValid && vendorID ? "Invalid Vendor ID" : undefined}
        onChange={(text) => {
          setVendorID(text);
          if (error) setError(null);
        }}
      />

      <View style={styles.otpBox}>
        <OtpInput
          length={4}
          value={mpin}
          secure
          onChange={(val) => {
            setMpin(val);
            if (error) setError(null);
          }}
        />
      </View>

      {error ? (
        <Text allowFontScaling={false} style={styles.errorText}>
          {error}
        </Text>
      ) : null}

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
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, () =>
      setIsKeyboardVisible(true),
    );
    const hideSub = Keyboard.addListener(hideEvent, () =>
      setIsKeyboardVisible(false),
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const cardMinHeight = useMemo(() => {
    if (isKeyboardVisible) return height * 0.76;
    if (isMpinLogin) return Math.max(460, height * 0.52);
    return Math.max(380, height * 0.46);
  }, [isKeyboardVisible, isMpinLogin]);

  return (
    <GradientScreen>
      <Pressable style={styles.flex} onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.container}>
            <View
              style={[
                styles.header,
                {
                  opacity: isKeyboardVisible ? 0 : 1,
                  height: isKeyboardVisible ? 0 : undefined,
                },
              ]}
            >
              <Image
                source={require("@/assets/png/logo.webp")}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>

            <View
              style={[
                styles.bottomCard,
                {
                  minHeight: cardMinHeight,
                  paddingHorizontal: horizontalPadding,
                  marginTop: isKeyboardVisible ? (isSmallDevice ? 40 : 120) : 0,
                },
              ]}
            >
              <ScrollView
                contentContainerStyle={styles.cardScrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode={
                  Platform.OS === "ios" ? "interactive" : "on-drag"
                }
              >
                {isMpinLogin ? (
                  <MPINBasedLoginForm onBack={() => setIsMpinLogin(false)} />
                ) : (
                  <OtpBasedLoginForm setIsMpinLogin={setIsMpinLogin} />
                )}
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Pressable>
    </GradientScreen>
  );
};

export default Index;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  container: {
    flex: 1,
    justifyContent: "space-between",
  },

  header: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  logo: {
    width: ms(300),
    height: ms(300),
  },

  bottomCard: {
    backgroundColor: Colors.textLight,
    borderTopLeftRadius: cardRadius,
    borderTopRightRadius: cardRadius,
    paddingTop: 14,
  },

  cardScrollContent: {
    flexGrow: 1,
    paddingBottom: 12,
  },

  loginWrapper: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    alignItems: "center",
    marginVertical: 8,
  },

  title: {
    fontSize: Math.min(Typography.h1, 30),
    color: Colors.textDark,
    fontFamily: fontStyle.bold,
    textTransform: "capitalize",
    textAlign: "center",
  },

  subtitle: {
    fontSize: Typography.body,
    color: Colors.gray600,
    marginTop: 8,
    marginBottom: 18,
    fontFamily: fontStyle.semiBold,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 6,
  },

  otpBox: {
    width: "100%",
    alignItems: "center",
    marginTop: 8,
  },

  buttonGroup: {
    marginTop: 20,
    gap: 12,
    width: "100%",
  },

  bottomText: {
    fontSize: 12,
    color: Colors.gray500,
    fontFamily: fontStyle.semiBold,
    textAlign: "center",
    marginTop: 18,
    textTransform: "capitalize",
    alignSelf: "center",
    maxWidth: 360,
  },

  termCondi: {
    color: Colors.primary,
    textDecorationLine: "underline",
    fontFamily: fontStyle.semiBold,
    fontSize: 12.5,
  },

  resendText: {
    marginTop: 14,
    fontSize: 14,
    color: Colors.gray600,
    fontFamily: fontStyle.medium,
    textAlign: "center",
  },

  resendBtn: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  errorText: {
    color: Colors.brandRed,
    marginTop: 10,
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
    textAlign: "center",
    width: "100%",
  },
});
