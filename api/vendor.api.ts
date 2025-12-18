import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const vendorApi = {
  getProfile: () => api.get(ENDPOINTS.VENDOR.PROFILE),

  submitOnboarding: (data: any) =>
    api.post(ENDPOINTS.VENDOR.ONBOARDING, data),

  getStatus: () => api.get(ENDPOINTS.VENDOR.STATUS),
};
