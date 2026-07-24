import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const vendorApi = {
  get_vendor_data: () => api.get(ENDPOINTS.VENDOR.GET_VENDOR_PROFILE),
  get_vendor_branches: () => api.get(ENDPOINTS.VENDOR.GET_VENDOR_BRANCH),

  get_vendor_dashboard: (
    branchId: number,
    filter: "daily" | "weekly" | "monthly" | "yearly" = "monthly",
    dashboardFor: string = "restaurant",
  ) =>
    api.get(
      ENDPOINTS.VENDOR.GET_VENDOR_DASHBOARD(branchId, filter, dashboardFor),
    ),
};
