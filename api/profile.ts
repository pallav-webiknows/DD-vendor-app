import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const profileFlow = {
  get_busnessInfo: () => api.get(ENDPOINTS.PROFILE_MANAGEMENT.GET_BUSNESSINFO),
  get_legalDocumentation: () =>
    api.get(ENDPOINTS.PROFILE_MANAGEMENT.GET_LEGAL_DOCUMENTATION),
  get_bankPayment: () => api.get(ENDPOINTS.PROFILE_MANAGEMENT.GET_BANK_PAYMENT),
  get_branding: () => api.get(ENDPOINTS.PROFILE_MANAGEMENT.GET_BRANDING),
  share_App_feedback: (payload: any) =>
    api.post(ENDPOINTS.VENDOR_PROFILE_MANAGEMENT.SHARE_APP_FEEDBACK, payload),
  update_workingDays: (payload: any) =>
    api.put(ENDPOINTS.VENDOR_PROFILE_MANAGEMENT.UPDATE_WORKING_DAYS, payload),
};
