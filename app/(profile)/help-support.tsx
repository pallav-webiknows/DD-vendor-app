import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";

import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";

import { Colors, Spacing, Typography, fontStyle } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useProfileManagementStore } from "@/store/profile.store";
import Toast from "react-native-toast-message";
import ConfirmModal from "@/components/ui/ConfirmModel";
import { lh } from "@/utils/scale";

/* ---------------- DATA ---------------- */

const helpMenu = [
  "DearDabba Management",
  "Help Center",
  "Check updates",
  "Share feedback",
];

const helpTopics = [
  "Chat With Us",
  "Orders & Delivery",
  "Payments & Refunds",
  "Account & Profile",
  "Discounts & Offers",
  "Restaurants & Menu",
  "Customer Support",
];

const faqData = [
  {
    q: "How do I place an order?",
    a: "Open the app, browse restaurants, select items, add them to cart and proceed to checkout.",
  },
  {
    q: "How can I track my order?",
    a: "You can track your order in real-time from the Orders section of the app.",
  },
  {
    q: "What if my order is late?",
    a: "If your order is delayed, you can contact the restaurant or reach out to support.",
  },
  {
    q: "Can I cancel my order?",
    a: "Orders can be cancelled before the restaurant starts preparing them.",
  },
  {
    q: "What happens if I receive the wrong order?",
    a: "Please contact support immediately so we can resolve the issue.",
  },
];

/* ---------------- SCREEN ---------------- */

export default function HelpSupport() {
  const [screen, setScreen] = useState<"menu" | "topics" | "faq" | "feedback">(
    "menu",
  );
  const [activeFAQ, setActiveFAQ] = useState<number | null>(0);
  const [question, setQuestion] = useState("");
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState<any>({});
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const { shareAppFeedback, loading } = useProfileManagementStore();

  /* ---------------- VALIDATION ---------------- */

  const validateFeedback = () => {
    const errors: any = {};

    const emailValue = email.trim();
    const feedbackValue = feedback.trim();

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue);

    const isPhone = /^[6-9]\d{9}$/.test(emailValue);

    if (!emailValue) {
      errors.email = "Email or phone is required";
    } else if (!isEmail && !isPhone) {
      errors.email = "Enter a valid email or phone number";
    }

    if (!feedbackValue) {
      errors.feedback = "Feedback is required";
    } else if (feedbackValue.length < 10) {
      errors.feedback = "Please enter at least 10 characters";
    } else if (feedbackValue.length > 500) {
      errors.feedback = "Feedback cannot exceed 500 characters";
    }

    if (rating < 1 || rating > 5) {
      errors.rating = "Please rate your experience";
    }

    setErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleFeedbackSubmit = async () => {
    if (!validateFeedback()) return;

    try {
      await shareAppFeedback({
        message: feedback.trim(),
        rating,
        email_or_phone: email.trim(),
        feedbacker_type: "vendor",
      });

      Toast.show({
        type: "success",
        text1: "Feedback Submitted 🎉",
        text2: "Thanks for helping us improve!",
      });
      // reset form
      setEmail("");
      setFeedback("");
      setRating(0);
    } catch (e: any) {
      const message =
        e?.response?.data?.message ||
        e?.message ||
        "Something went wrong. Please try again.";

      Toast.show({
        type: "error",
        text1: "Submission Failed",
        text2: message,
      });
    }
  };

  const handleQuestionSubmit = () => {
    if (!question.trim()) {
      Alert.alert("Please enter your question");
      return;
    }

    Alert.alert("Question Sent", "Our support team will contact you soon.");
    setQuestion("");
  };

  /* ---------------- RENDERERS ---------------- */

  const renderMenu = () => (
    <View>
      {helpMenu.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={styles.card}
          onPress={() => {
            if (item === "Help Center") {
              setScreen("topics");
            } else if (item === "Share feedback") {
              setScreen("feedback");
            } else if (item === "Check updates") {
              setShowUpdateModal(true);
            }
          }}
        >
          <Text style={styles.cardText}>{item}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderTopics = () => (
    <View>
      {helpTopics.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={styles.card}
          onPress={() => setScreen("faq")}
        >
          <Text style={styles.cardText}>{item}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderFAQ = () => (
    <View>
      {faqData.map((item, index) => {
        const open = activeFAQ === index;

        return (
          <View key={index} style={styles.faqItem}>
            <TouchableOpacity
              style={styles.row}
              onPress={() => setActiveFAQ(open ? null : index)}
            >
              <Text style={styles.question}>
                {index + 1}. {item.q}
              </Text>

              <Ionicons
                name={open ? "remove-circle-outline" : "add-circle-outline"}
                size={22}
                color={Colors.primary}
              />
            </TouchableOpacity>

            {open && <Text style={styles.answer}>{item.a}</Text>}
          </View>
        );
      })}

      <Text style={styles.askTitle}>Didn't find your question?</Text>

      <FloatingInput
        label="Ask your question"
        value={question}
        onChange={setQuestion}
        multiline
      />

      <PrimaryButton title="Send" fullWidth onPress={handleQuestionSubmit} />
    </View>
  );

  const renderFeedback = () => (
    <View>
      <Text style={styles.feedbackTitle}>Share Your Feedback With Us</Text>

      <FloatingInput
        label="Email or Phone"
        value={email}
        onChange={setEmail}
        error={errors.email}
      />

      <FloatingInput
        label="Share feedback"
        type="message"
        value={feedback}
        onChange={setFeedback}
        error={errors.feedback}
        multiline
      />

      <Text style={styles.rateTitle}>Rate your experience</Text>

      <View style={styles.starRow}>
        {[1, 2, 3, 4, 5].map((i) => (
          <TouchableOpacity key={i} onPress={() => setRating(i)}>
            <Ionicons
              name={i <= rating ? "star" : "star-outline"}
              size={34}
              color={"#ffd117"}
            />
          </TouchableOpacity>
        ))}
      </View>

      {errors.rating && <Text style={styles.errorText}>{errors.rating}</Text>}

      <PrimaryButton
        title="Send"
        fullWidth
        loading={loading}
        onPress={handleFeedbackSubmit}
      />
    </View>
  );

  /* ---------------- UI ---------------- */

  return (
    <GradientScreen>
      <CommonHeader
        title={
          screen === "menu"
            ? "Help & Support"
            : screen === "topics"
              ? "Help Center"
              : screen === "faq"
                ? "Help Center"
                : "Share feedback"
        }
        onBackPress={() => {
          if (screen === "faq") {
            setScreen("topics");
            return;
          }

          if (screen === "topics") {
            setScreen("menu");
            return;
          }

          if (screen === "feedback") {
            setScreen("menu");
            return;
          }

          // if already at menu → go back to previous page
          router.push("/(tabs)/profile");
        }}
      />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {screen === "menu" && renderMenu()}
        {screen === "topics" && renderTopics()}
        {screen === "faq" && renderFAQ()}
        {screen === "feedback" && renderFeedback()}
      </ScrollView>
      <ConfirmModal
        visible={showUpdateModal}
        title="You're Up to Date 🎉"
        description="You're already on the latest version of DearDabba Vendor.
New features, performance improvements, and bug fixes will be delivered automatically. We'll notify you as soon as an update is available."
        image={require("@/assets/png/upload.png")} // or success/info image
        confirmText="Got it"
        onConfirm={() => setShowUpdateModal(false)}
      />
    </GradientScreen>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    paddingBottom: 80,
  },

  card: {
    backgroundColor: "#F4F4F4",
    borderRadius: 14,
    padding: 18,
    marginBottom: Spacing.md,
  },

  cardText: {
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },

  faqItem: {
    marginBottom: 18,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  question: {
    flex: 1,
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    paddingRight: 10,
  },

  answer: {
    marginTop: 10,
    color: Colors.gray600,
    lineHeight: lh(22),
  },

  askTitle: {
    textAlign: "center",
    marginVertical: 20,
    color: Colors.gray600,
  },

  feedbackTitle: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
    marginBottom: 20,
  },

  rateTitle: {
    marginTop: 20,
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
  },

  starRow: {
    flexDirection: "row",
    marginVertical: 20,
    gap: 10,
  },

  errorText: {
    color: Colors.brandRed,
    marginBottom: 10,
  },
});
