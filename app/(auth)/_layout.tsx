import { Redirect, Slot } from "expo-router";
import { useAuthStore } from "@/store/auth.store";

export default function AuthLayout() {
  const { token, hydrated } = useAuthStore();

  // ⏳ wait for hydration
  if (!hydrated) return null;

  // 🔐 already logged in → leave auth flow
  if (token) {
    return <Redirect href="/(onboarding)/onboardStep1" />;
  }

  // 🚪 allow login / otp / terms screens
  return <Slot />;
}
