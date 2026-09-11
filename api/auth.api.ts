import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const authApi = {
  login_register: (payload: { mobile_number: string }) =>
    api.post(ENDPOINTS.AUTH.LOGIN_REGISTER, payload),
  verifyOtp: (payload: {
    mobile_number: string;
    otp: string;
    fcm_token: string;
    sessionId: string;
    isRegistered: boolean;
  }) => api.post(ENDPOINTS.AUTH.VERIFY_OTP, payload),

  sendEmailOtp: (payload) => api.post(ENDPOINTS.AUTH.EMAIL_OTP, payload),
  verifyEmailOtp: (payload) =>
    api.post(ENDPOINTS.AUTH.VERIFY_EMAIL_OTP, payload),

  accept_term_condition: (payload: {
    vendor_id: number;
    terms_accepted: boolean;
  }) => api.post(ENDPOINTS.AUTH.TERM_CONDITION, payload),
  get_term_status: (id: number) =>
    api.get(ENDPOINTS.AUTH.GET_TERM_CONDITION(id)),
  login_with_mpin: (payload: { id: string; mpin: number }) =>
    api.post(ENDPOINTS.AUTH.LOGIN_WITH_MPIN, payload),

  getAppVersion: () => api.get(ENDPOINTS.GET_APP_VERSION),
};
