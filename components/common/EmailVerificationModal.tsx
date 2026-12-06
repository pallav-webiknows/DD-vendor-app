import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Colors, fontStyle, Typography } from "@/theme";
import { OtpInput } from "@/components/common/OtpInput";
import { fs, lh } from "@/utils/scale";

type VerificationType = "user" | "vendor" | "rider";

type SendOtpResponse = {
  success: boolean;
  message?: string;
  session_id?: string;
};

type VerifyOtpResponse = {
  success: boolean;
  message?: string;
};

type EmailVerificationModalProps = {
  visible: boolean;
  initialEmail?: string;
  type?: VerificationType;

  onClose: () => void;

  onVerified: (email: string) => void;

  sendEmailOtp: (
    email: string,
    type: VerificationType,
  ) => Promise<SendOtpResponse>;

  verifyEmailOtp: (
    email: string,
    type: VerificationType,
    otp: string,
    sessionId: string,
  ) => Promise<VerifyOtpResponse>;
};

const OTP_LENGTH = 6;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EmailVerificationModal = ({
  visible,
  initialEmail = "",
  type = "vendor",
  onClose,
  onVerified,
  sendEmailOtp,
  verifyEmailOtp,
}: EmailVerificationModalProps) => {
  const [step, setStep] = useState<"email" | "otp" | "success">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [sessionId, setSessionId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  useEffect(() => {
    if (!visible) {
      Keyboard.dismiss();
      setKeyboardHeight(0);
      return;
    }

    setStep("email");
    setEmail(initialEmail.trim().toLowerCase());
    setOtp(Array(OTP_LENGTH).fill(""));
    setSessionId("");
    setError("");
    setLoading(false);
  }, [visible, initialEmail]);

  /**
   * Listen for native keyboard events.
   *
   * iOS:
   *   keyboardWillShow / keyboardWillHide
   *
   * Android:
   *   keyboardDidShow / keyboardDidHide
   */
  useEffect(() => {
    const keyboardShowEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";

    const keyboardHideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSubscription = Keyboard.addListener(
      keyboardShowEvent,
      (event) => {
        if (!visible) return;

        setKeyboardHeight(event.endCoordinates.height);
      },
    );

    const hideSubscription = Keyboard.addListener(keyboardHideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, [visible]);

  /**
   * SEND EMAIL OTP
   */
  const handleSendOtp = async () => {
    if (loading) return;
    const value = email.trim().toLowerCase();

    if (!value) {
      setError("Please enter your email address.");
      return;
    }

    if (!EMAIL_REGEX.test(value)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Hide keyboard before changing the screen.
      Keyboard.dismiss();

      const response = await sendEmailOtp(value, type);

      if (!response?.success) {
        setError(response?.message || "Unable to send verification code.");
        return;
      }

      if (!response?.session_id) {
        setError("Unable to start email verification.");
        return;
      }

      setSessionId(response.session_id);
      setEmail(value);
      setOtp(Array(OTP_LENGTH).fill(""));

      setStep("otp");
    } catch (error: any) {
      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to send verification code.",
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * VERIFY EMAIL OTP
   */
  const handleVerifyOtp = async () => {
    if (loading) return;
    const otpValue = otp.join("");

    if (otpValue.length !== OTP_LENGTH) {
      setError(`Please enter the ${OTP_LENGTH}-digit code.`);
      return;
    }

    if (!sessionId) {
      setError("Verification session expired. Please request a new code.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await verifyEmailOtp(email, type, otpValue, sessionId);

      if (!response?.success) {
        setError(response?.message || "Invalid verification code.");

        setOtp(Array(OTP_LENGTH).fill(""));
        return;
      }

      Keyboard.dismiss();
      setKeyboardHeight(0);

      setStep("success");
    } catch (error: any) {
      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to verify email.",
      );

      setOtp(Array(OTP_LENGTH).fill(""));
    } finally {
      setLoading(false);
    }
  };

  /**
   * FINAL DONE
   */
  const handleDone = () => {
    Keyboard.dismiss();
    setKeyboardHeight(0);

    onVerified(email);
    onClose();
  };

  /**
   * CLOSE
   */
  const handleClose = () => {
    if (loading) return;

    Keyboard.dismiss();
    setKeyboardHeight(0);

    setOtp(Array(OTP_LENGTH).fill(""));
    setSessionId("");
    setError("");

    onClose();
  };

  /**
   * EMAIL STEP
   */
  const renderEmailStep = () => {
    return (
      <>
        <Text style={styles.label}>Email address</Text>

        <TextInput
          value={email}
          onChangeText={(value) => {
            setEmail(value.replace(/\s/g, "").toLowerCase());
            setError("");
          }}
          placeholder="Enter your email"
          placeholderTextColor={Colors.gray600}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          editable={!loading}
          returnKeyType="done"
          onSubmitEditing={handleSendOtp}
          style={[styles.input, error && styles.inputError]}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleSendOtp}
          disabled={loading}
          style={[styles.button, loading && styles.disabled]}
        >
          {loading ? (
            <ActivityIndicator size="small" color={Colors.textLight} />
          ) : (
            <Text style={styles.buttonText}>Send verification code</Text>
          )}
        </TouchableOpacity>
      </>
    );
  };

  /**
   * OTP STEP
   */
  const renderOtpStep = () => {
    const otpValue = otp.join("");

    return (
      <>
        <OtpInput
          length={OTP_LENGTH}
          value={otp}
          onChange={(value) => {
            setOtp(value);
            setError("");
          }}
          inputLabel="Verification code"
          autoFocus
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleVerifyOtp}
          disabled={loading || otpValue.length !== OTP_LENGTH}
          style={[
            styles.button,
            (loading || otpValue.length !== OTP_LENGTH) && styles.disabled,
          ]}
        >
          {loading ? (
            <ActivityIndicator size="small" color={Colors.textLight} />
          ) : (
            <Text style={styles.buttonText}>Verify email</Text>
          )}
        </TouchableOpacity>
      </>
    );
  };

  /**
   * SUCCESS STEP
   */
  const renderSuccessStep = () => {
    return (
      <View style={styles.success}>
        <View style={styles.successIcon}>
          <Text style={styles.check}>✓</Text>
        </View>

        <Text style={styles.successTitle}>Email verified</Text>

        <Text style={styles.successMessage}>
          Your email address has been verified successfully.
        </Text>

        <View style={styles.verifiedEmail}>
          <Text numberOfLines={1} style={styles.emailText}>
            {email}
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleDone}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Done</Text>
        </TouchableOpacity>
      </View>
    );
  };

  /**
   * HEADER
   */
  const renderHeader = () => {
    if (step === "success") {
      return null;
    }

    return (
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>
            {step === "email" ? "Verify your email" : "Enter verification code"}
          </Text>

          <Text style={styles.subtitle}>
            {step === "email"
              ? "We'll send a verification code to your email."
              : "Enter the code sent to your email address."}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleClose}
          disabled={loading}
          style={styles.close}
        >
          <Text style={styles.closeText}>×</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      presentationStyle="overFullScreen"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        {/* Backdrop */}
        <Pressable style={StyleSheet.absoluteFill} onPress={Keyboard.dismiss} />
        <View
          style={[
            styles.sheet,
            keyboardHeight > 0 && {
              marginBottom: keyboardHeight,
            },
          ]}
        >
          {renderHeader()}

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={
              Platform.OS === "ios" ? "interactive" : "on-drag"
            }
            showsVerticalScrollIndicator={false}
            bounces={false}
            nestedScrollEnabled
          >
            {step === "email" && renderEmailStep()}

            {step === "otp" && renderOtpStep()}

            {step === "success" && renderSuccessStep()}
          </ScrollView>

          {step !== "success" && (
            <TouchableOpacity
              onPress={handleClose}
              disabled={loading}
              style={styles.cancel}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default EmailVerificationModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  sheet: {
    width: "100%",
    maxHeight: "90%",
    backgroundColor: Colors.textLight,

    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,

    overflow: "hidden",

    paddingTop: 20,
    paddingHorizontal: 10,
    paddingBottom: 20,
  },

  scroll: {
    flexGrow: 0,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },

  /**
   * HEADER
   */
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    marginBottom: 8,
  },

  headerContent: {
    flex: 1,
    paddingRight: 12,
  },

  title: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  subtitle: {
    marginTop: 5,
    fontSize: Typography.small,
    lineHeight: lh(20),
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
  },

  close: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F4F6",
  },

  closeText: {
    fontSize: fs(27),
    lineHeight: lh(30),
    color: Colors.textDark,
  },

  /**
   * EMAIL INPUT
   */
  label: {
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginBottom: 8,
  },

  input: {
    width: "100%",
    minHeight: 52,
    borderWidth: 1,
    borderColor: "#D9DDE3",
    borderRadius: 13,
    paddingHorizontal: 15,
    fontSize: fs(16),
    color: Colors.textDark,
    fontFamily: fontStyle.regular,
    backgroundColor: "#FAFAFA",
  },

  inputError: {
    borderColor: Colors.brandRed,
  },

  error: {
    marginTop: 7,
    fontSize: Typography.small,
    lineHeight: lh(18),
    color: Colors.brandRed,
    fontFamily: fontStyle.regular,
  },

  /**
   * BUTTON
   */
  button: {
    width: "100%",
    minHeight: 52,
    marginTop: 18,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
  },

  disabled: {
    opacity: 0.5,
  },

  buttonText: {
    color: Colors.textLight,
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
  },

  /**
   * OTP EMAIL SUMMARY
   */
  emailSummary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",

    minHeight: 62,

    paddingHorizontal: 14,
    paddingVertical: 11,

    borderRadius: 13,
    backgroundColor: "#F5F7FA",

    marginBottom: 4,
  },

  emailSummaryContent: {
    flex: 1,
    paddingRight: 12,
  },

  smallLabel: {
    fontSize: fs(12),
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
    marginBottom: 3,
  },

  emailText: {
    fontSize: fs(14),
    color: Colors.textDark,
    fontFamily: fontStyle.medium,
  },

  changeText: {
    fontSize: fs(13),
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  /**
   * CANCEL
   */
  cancel: {
    alignSelf: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
  },

  cancelText: {
    fontSize: Typography.small,
    color: Colors.gray600,
    fontFamily: fontStyle.medium,
  },

  /**
   * SUCCESS
   */
  success: {
    alignItems: "center",
    paddingVertical: 10,
  },

  successIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EAF8EF",
  },

  check: {
    fontSize: fs(38),
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  successTitle: {
    marginTop: 16,
    fontSize: fs(22),
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
  },

  successMessage: {
    marginTop: 7,
    maxWidth: 320,
    textAlign: "center",
    fontSize: Typography.small,
    lineHeight: lh(20),
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
  },

  verifiedEmail: {
    width: "100%",
    minHeight: 48,
    marginTop: 20,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5F7FA",
  },
});
