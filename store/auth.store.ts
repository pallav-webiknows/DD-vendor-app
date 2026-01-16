import { create } from "zustand";
import { authApi, vendorApi } from "@/api";
import { saveToken, getToken, removeToken } from "@/utils/storage";

interface User {
  id: number;
  name: string | null;
  email: string | null;
  mobile_number: string;
  isVerified: number;
  isAdminVerified: number;
  terms_accepted: number;
  onboarding_completed: number;
}

interface AuthState {
  token: string | null;
  user: User | null;
  loading: boolean;
  hydrated: boolean;
  isRegistered: boolean | null;

  isAuthReady: () => boolean;
  hydrate: () => Promise<void>;
  sendOtp: (phone: string) => Promise<void>;
  verifyOtp: (payload: { phone: string; otp: string }) => Promise<void>;
  loginWithMpin: (payload: { id: string; mpin: number }) => Promise<any>;
  fetchVendorProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  loading: false,
  hydrated: false,
  isRegistered: null,

  isAuthReady: () => {
    const { hydrated, token, user } = get();
    if (!hydrated) return false;
    if (!token) return true; // unauthenticated but ready
    return Boolean(user); // authenticated AND profile loaded
  },

  hydrate: async () => {
    try {
      const token = await getToken();

      if (!token) {
        set({ token: null, user: null, hydrated: true });
        return;
      }

      set({ token, hydrated: true });

      await get().fetchVendorProfile();
    } catch (e) {
      await removeToken();
      set({
        token: null,
        user: null,
        hydrated: true, // ✅ CRITICAL
      });
    }
  },

  sendOtp: async (phone) => {
    try {
      set({ loading: true });

      const res = await authApi.login_register({
        mobile_number: phone,
      });

      set({
        isRegistered: res.data.isRegistered ?? null,
        loading: false,
      });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  verifyOtp: async ({ phone, otp }) => {
    const { isRegistered } = get();

    try {
      set({ loading: true });

      const res = await authApi.verifyOtp({
        mobile_number: phone,
        otp,
        fcm_token: "dummy-one",
        sessionId: "dummy",
        isRegistered: !!isRegistered,
      });

      await saveToken(res.data.token);
      set({ token: res.data.token, isRegistered: null });

      // 🔥 IMPORTANT
      await get().fetchVendorProfile();

      set({ loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  fetchVendorProfile: async () => {
    try {
      set({ loading: true });
      const res = await vendorApi.get_vendor_data();
      set({
        user: res.data.data,
        loading: false,
      });
    } catch (e: any) {
      console.log("❌ Failed to fetch vendor profile", e);

      if (e?.response?.status === 401) {
        // Token invalid / expired
        await removeToken();
        set({ token: null, user: null });
      }

      set({ loading: false });
      throw e;
    }
  },
  loginWithMpin: async (payload: { id: string; mpin: number }) => {
    try {
      set({ loading: true });
      const res = await authApi.login_with_mpin(payload);
      await saveToken(res.data.token);
      set({
        token: res.data.token,
      });
      const profileRes = await vendorApi.get_vendor_data();

      set({
        user: profileRes.data.data,
        loading: false,
      });
      return res.data;
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  logout: async () => {
    await removeToken();
    set({
      token: null,
      user: null,
      isRegistered: null,
      hydrated: true,
    });
  },
}));
