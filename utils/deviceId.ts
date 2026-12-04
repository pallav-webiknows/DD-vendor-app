import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";

const INSTALLATION_ID_KEY = "app_installation_id";

// Prevent multiple simultaneous ID generations
let installationIdPromise: Promise<string> | null = null;

export const getInstallationId = async () => {
  try {
    if (installationIdPromise) {
      return await installationIdPromise;
    }

    installationIdPromise = (async () => {
      // Check existing installation ID
      let installationId = await SecureStore.getItemAsync(INSTALLATION_ID_KEY);

      // Generate only if it doesn't exist
      if (!installationId) {
        installationId = Crypto.randomUUID();

        await SecureStore.setItemAsync(INSTALLATION_ID_KEY, installationId);
      }

      return installationId;
    })();

    return await installationIdPromise;
  } catch (error) {
    installationIdPromise = null;

    console.error("Installation ID error:", error);

    throw error;
  }
};
