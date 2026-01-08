
const vendorApi ='/vendors'
export const ENDPOINTS = {
  //first step for any vendor ======
  AUTH: {
    LOGIN_REGISTER: `${vendorApi}/login-or-register`,
    VERIFY_OTP :`${vendorApi}/verify-otp`,
    TERM_CONDITION:`${vendorApi}/accept-terms`,
    GET_TERM_CONDITION:(id:number)=>`${vendorApi}/accept-terms/${id}`,
    LOGIN_WITH_MPIN:`${vendorApi}/mpin/login`,
    GET_VENDOR_BY_ID:``
  },

  // 2nd step must for any vendor ======
  WORKING_MODE :{
     SET_VENDOR_WORKING_MODE:`/working-modes/vendor`,
     GET_SELECTED_MODE:`/working-modes/vendor`,
     DELETE_SELECTED_MODE:(id:number)=>`/working-modes/vendor/${id}`,
  },
// 3rd step must for any vendor  

VENDOR_ONBOARD :{
  ADD_BUSINESS_INFO:``,
  ADD_MENU_INFO:``,
  ADD_BRANCH_DETAILS:``,
  ADD_LEGAL_DOC:``,
  ADD_PAYMENT_DETAILS:``,
  ADD_BRANDING_DETAILS:``,
  ADD_MPIN:``,
  GET_BUSINESS_INFO:``,
  GET_MENU_INFO:``,
  GET_BRANCH_DETAILS:``,
  GET_LEGAL_DOC:``,
  GET_PAYMENT_DETAILS:``,
  GET_BRANDING_DETAILS:``,
  GET_MPIN_DETAILS:``,
  GET_ONBOARD_STATUS:`${vendorApi}/onboarding-status`
},

ALL_WORKING_MODE:{
  GET_MAIN_WORKING_OPTION:`/working-modes`,
  GET_SUB_WORKING_OPTION:(id:number)=>`/working-modes/options/${id}`,
  GET_ALL_MODE_OPTIONS:`/working-modes/with-options`,
},


  VENDOR: {
    GET_VENDOR_PROFILE: `${vendorApi}/vendor`,
  },
  // ORDERS: {
  //   LIST: `/orders`,
  //   DETAIL: (id: string) => `/orders/${id}`,
  // },
};
