import { api, uploadApi } from "./client";
import { ENDPOINTS } from "./endpoints";

export const onboardApi = {
  getOnboardStatus: () => api.get(ENDPOINTS.VENDOR_ONBOARD.GET_ONBOARD_STATUS),
  getAllWorkingModes: () =>
    api.get(ENDPOINTS.ALL_WORKING_MODE.GET_ALL_MODE_OPTIONS),
  add_vendor_working_mode: (payload: { mode_id: number; option_id: number }) =>
    api.post(ENDPOINTS.WORKING_MODE.SET_VENDOR_WORKING_MODE, payload),
  getSelectedWorkingMode: () =>
    api.get(ENDPOINTS.WORKING_MODE.GET_SELECTED_MODE),
  delete_vendor_workingMode: (id: number) =>
    api.delete(ENDPOINTS.WORKING_MODE.DELETE_SELECTED_MODE(id)),
  add_vendor_MPIN: (payload: { mpin: number }) =>
    api.post(ENDPOINTS.VENDOR_ONBOARD.ADD_MPIN, payload),
  get_vendor_mpin_satus: () =>
    api.get(ENDPOINTS.VENDOR_ONBOARD.GET_MPIN_DETAILS),
  add_vendor_payment: (payload: any) =>
    api.post(ENDPOINTS.VENDOR_ONBOARD.ADD_PAYMENT_DETAILS, payload),
  get_payment_status: () =>
    api.get(ENDPOINTS.VENDOR_ONBOARD.GET_PAYMENT_DETAILS),
  add_vendor_branding: (payload: FormData) =>
    uploadApi.post(ENDPOINTS.VENDOR_ONBOARD.ADD_BRANDING_DETAILS, payload),

  get_branding_status: () =>
    api.get(ENDPOINTS.VENDOR_ONBOARD.GET_BRANDING_DETAILS),
  add_vendor_legal_docs: (payload: FormData) =>
    uploadApi.post(ENDPOINTS.VENDOR_ONBOARD.ADD_LEGAL_DOC, payload),

  get_vendor_legal_docs: () => api.get(ENDPOINTS.VENDOR_ONBOARD.GET_LEGAL_DOC),

  add_vendor_BusinessInfo: (payload: FormData) =>
    api.post(ENDPOINTS.VENDOR_ONBOARD.ADD_BUSINESS_INFO, payload, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),
  add_csv_Branch: (payload: any) =>
    api.post(ENDPOINTS.VENDOR_ONBOARD.ADD_CSV_BASED_BRANCH, payload, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),
  add_excle_Branch: (payload: any) =>
    api.post(ENDPOINTS.VENDOR_ONBOARD.ADD_EXCEL_BRANCH, payload, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),
  get_vendor_BusinessInfo: () =>
    api.get(ENDPOINTS.VENDOR_ONBOARD.GET_BUSINESS_INFO),
  add_vendor_Branches: (payload: any) =>
    api.post(ENDPOINTS.VENDOR_ONBOARD.ADD_BRANCH_DETAILS, payload),
  get_vendor_Branches: () =>
    api.get(ENDPOINTS.VENDOR_ONBOARD.GET_BRANCH_DETAILS),
  add_vendor_MenuSetup: (payload: FormData) =>
    uploadApi.post(ENDPOINTS.VENDOR_ONBOARD.ADD_MENU_INFO, payload),
  get_vendor_MenuSetup: () => api.get(ENDPOINTS.VENDOR_ONBOARD.GET_MENU_INFO),
  delete_vendor_onboard_data: (id: number) =>
    api.delete(ENDPOINTS.VENDOR_ONBOARD.DELETE_ONBOARD_DATA(id)),
};
