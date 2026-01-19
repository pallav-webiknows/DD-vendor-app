const vendorApi = "/vendors";
export const ENDPOINTS = {
  //first step for any vendor ======
  AUTH: {
    LOGIN_REGISTER: `${vendorApi}/login-or-register`,
    VERIFY_OTP: `${vendorApi}/verify-otp`,
    TERM_CONDITION: `${vendorApi}/accept-terms`,
    GET_TERM_CONDITION: (id: number) => `${vendorApi}/accept-terms/${id}`,
    LOGIN_WITH_MPIN: `${vendorApi}/mpin/login`,
  },

  // 2nd step must for any vendor ======
  WORKING_MODE: {
    SET_VENDOR_WORKING_MODE: `/working-modes/vendor`,
    GET_SELECTED_MODE: `/working-modes/vendor`,
    DELETE_SELECTED_MODE: (id: number) => `/working-modes/vendor/${id}`,
  },
  // 3rd step must for any vendor

  VENDOR_ONBOARD: {
    ADD_BUSINESS_INFO: `${vendorApi}/business-information`,
    ADD_MENU_INFO: `${vendorApi}/add-menu-setup`,
    ADD_BRANCH_DETAILS: `${vendorApi}/branch/create`,
    ADD_LEGAL_DOC: `${vendorApi}/legal-documentation`,
    ADD_PAYMENT_DETAILS: `${vendorApi}/bank-payment-setup`,
    ADD_BRANDING_DETAILS: `${vendorApi}/branding`,
    ADD_MPIN: `${vendorApi}/satup-mpin`,
    GET_BUSINESS_INFO: `${vendorApi}/business-information`,
    GET_MENU_INFO: `${vendorApi}/menu-setup`,
    GET_BRANCH_DETAILS: `${vendorApi}/branches`,
    GET_LEGAL_DOC: `${vendorApi}/legal-documentation`,
    GET_PAYMENT_DETAILS: `${vendorApi}/bank-payment`,
    GET_BRANDING_DETAILS: `${vendorApi}/branding`,
    GET_MPIN_DETAILS: `${vendorApi}/mpin-status`,
    GET_ONBOARD_STATUS: `${vendorApi}/onboarding-status`,
  },

  ALL_WORKING_MODE: {
    GET_MAIN_WORKING_OPTION: `/working-modes`,
    GET_SUB_WORKING_OPTION: (id: number) => `/working-modes/options/${id}`,
    GET_ALL_MODE_OPTIONS: `/working-modes/with-options`,
  },

  VENDOR: {
    GET_VENDOR_PROFILE: `${vendorApi}/vendor`,
    GET_VENDOR_BRANCH: `${vendorApi}/branches`,
  },
};
