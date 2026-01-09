import { Redirect, Slot } from "expo-router";
import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";

export default function LanguageGateLayout() {
  const [ready, setReady] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);

  useEffect(() => {
    (async () => {
      const lang = await SecureStore.getItemAsync("LANGUAGE");
      setHasLanguage(!!lang);
      setReady(true);
    })();
  }, []);

  if (!ready) return null;

  // 🚫 Block access forever after selection
  if (hasLanguage) {
    return <Redirect href="/(auth)" />;
  }

  return <Slot />;
}
