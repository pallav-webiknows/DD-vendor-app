import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const onboardApi = {
  getOnboardStatus: () => api.get(ENDPOINTS.VENDOR_ONBOARD.GET_ONBOARD_STATUS),
  getAllWorkingModes: () =>
    api.get(ENDPOINTS.ALL_WORKING_MODE.GET_ALL_MODE_OPTIONS),
  add_vendor_working_mode: (payload: { mode_id: number; option_id: number }) =>
    api.post(ENDPOINTS.WORKING_MODE.SET_VENDOR_WORKING_MODE, payload),
  getSelectedWorkingMode: () =>
    api.get(ENDPOINTS.WORKING_MODE.GET_SELECTED_MODE),
  add_vendor_MPIN: (payload: { mpin: number }) =>
    api.post(ENDPOINTS.VENDOR_ONBOARD.ADD_MPIN, payload),
  get_vendor_mpin_satus: () =>
    api.get(ENDPOINTS.VENDOR_ONBOARD.GET_MPIN_DETAILS),
};
