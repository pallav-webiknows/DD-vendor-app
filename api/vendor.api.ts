import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const vendorApi = {
  get_vendor_data: () => api.get(ENDPOINTS.VENDOR.GET_VENDOR_PROFILE),
  get_vendor_branches: () => api.get(ENDPOINTS.VENDOR.GET_VENDOR_BRANCH),
};
