import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const authApi = {
  login: (payload: { email: string; password: string }) =>
    api.post(ENDPOINTS.AUTH.LOGIN, payload),

  register: (payload: {
    name: string;
    email: string;
    password: string;
  }) => api.post(ENDPOINTS.AUTH.REGISTER, payload),
};
