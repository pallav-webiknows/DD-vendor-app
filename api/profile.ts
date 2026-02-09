import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const profileFlow = {
  get_busnessInfo: () => api.get(ENDPOINTS.PROFILE_MANAGEMENT.GET_BUSNESSINFO),
};
