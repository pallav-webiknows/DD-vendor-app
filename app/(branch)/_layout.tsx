import { Stack, Redirect } from "expo-router";
import { useAuthStore } from "@/store/auth.store";

export default function BranchLayout() {
  const { token, hydrated } = useAuthStore();

  // wait for hydrate
  if (!hydrated) return null;

  // 🚨 protect all branch routes
  if (!token) {
    return <Redirect href="/(auth)" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
