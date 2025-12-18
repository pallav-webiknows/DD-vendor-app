export const ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
  },
  VENDOR: {
    PROFILE: "/vendor/profile",
    ONBOARDING: "/vendor/onboarding",
    STATUS: "/vendor/status",
  },
  ORDERS: {
    LIST: "/orders",
    DETAIL: (id: string) => `/orders/${id}`,
  },
};
