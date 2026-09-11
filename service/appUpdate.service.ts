import { authApi } from "@/api";
import {
  getCurrentAppVersion,
  getCurrentPlatform,
  isVersionGreater,
} from "@/utils/appVersion";

export async function checkForAppUpdate() {
  const currentVersion = getCurrentAppVersion();
  const platform = getCurrentPlatform();

  const response = await authApi.getAppVersion();
  console.log(response);
  const result = response.data.data;

  if (!result?.length) {
    throw new Error("App version data not available");
  }
  const versionData = result[0].version_data;

  if (!versionData) {
    throw new Error("Version data not available");
  }

  const platformData = versionData[platform];

  if (!platformData) {
    throw new Error(`Version information not available for ${platform}`);
  }

  const latestVersion = platformData.version;
  const appUrl = platformData.app_url;
  const forceUpdate = platformData.force_update ?? false;
  console.log(forceUpdate);
  const updateAvailable = isVersionGreater(latestVersion, currentVersion);

  return {
    updateAvailable,
    forceUpdate: updateAvailable && forceUpdate,
    currentVersion,
    latestVersion,
    appUrl,
  };
}
