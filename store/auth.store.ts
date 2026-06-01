import { create } from "zustand";
import { authApi, vendorApi } from "@/api";
import { saveToken, getToken, removeToken, clearBranch } from "@/utils/storage";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { disconnectVendorSocket } from "@/service/socket";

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
  otpSessionId: string | null;
  authLoading: boolean;
  profileLoading: boolean;
  hydrated: boolean;
  isRegistered: boolean | null;
  profileFetched: boolean;
  isAuthReady: () => boolean;
  hydrate: () => Promise<void>;
  sendOtp: (phone: string) => Promise<void>;
  verifyOtp: (payload: {
    phone: string;
    otp: string;
    fcm_token: string;
  }) => Promise<void>;
  loginWithMpin: (payload: { id: string; mpin: number }) => Promise<any>;
  fetchVendorProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  authLoading: false,
  profileLoading: false,
  hydrated: false,
  otpSessionId: null,
  isRegistered: null,
  profileFetched: false,

  isAuthReady: () => {
    const { hydrated, token, profileFetched } = get();
    if (!hydrated) return false;
    if (!token) return true;
    return profileFetched;
  },

  hydrate: async () => {
    try {
      const token = await getToken();

      if (!token) {
        set({ token: null, user: null, hydrated: true, profileFetched: true });
        return;
      }

      set({ token, profileFetched: false });

      await get().fetchVendorProfile();

      set({ hydrated: true, profileFetched: true });
    } catch {
      await removeToken();
      set({
        token: null,
        user: null,
        hydrated: true,
        profileFetched: true,
      });
    }
  },

  sendOtp: async (phone) => {
    try {
      set({ authLoading: true });

      const res = await authApi.login_register({
        mobile_number: phone,
      });

      set({
        isRegistered: res.data.isRegistered ?? null,
        otpSessionId: res.data.otpSessionId,
        authLoading: false,
      });
    } catch (e) {
      set({ authLoading: false, otpSessionId: null });
      throw e;
    }
  },

  verifyOtp: async ({ phone, otp, fcm_token }) => {
    const { isRegistered, otpSessionId } = get();
    if (!otpSessionId) {
      throw new Error("Session expired. Please resend OTP.");
    }
    try {
      set({ authLoading: true });

      const res = await authApi.verifyOtp({
        mobile_number: phone,
        otp,
        fcm_token: fcm_token,
        sessionId: otpSessionId,
        isRegistered: !!isRegistered,
      });

      await saveToken(res.data.token);
      set({ token: res.data.token, isRegistered: null, otpSessionId: null });

      // 🔥 IMPORTANT
      await get().fetchVendorProfile();

      set({ authLoading: false, profileFetched: true });
    } catch (e) {
      set({ authLoading: false });
      throw e;
    }
  },

  fetchVendorProfile: async () => {
    try {
      set({ profileLoading: true });
      const res = await vendorApi.get_vendor_data();

      set({
        user: res.data.data,
        profileLoading: false,
      });
    } catch (e: any) {
      if (e?.response?.status === 401) {
        // Token invalid / expired
        await removeToken();
        set({ token: null, user: null });
      }

      set({ profileLoading: false });
    } finally {
      set({ profileFetched: true });
    }
  },
  loginWithMpin: async (payload: { id: string; mpin: number }) => {
    try {
      set({ authLoading: true });
      const res = await authApi.login_with_mpin(payload);
      await saveToken(res.data.token);
      set({
        token: res.data.token,
      });
      const profileRes = await vendorApi.get_vendor_data();

      set({
        user: profileRes.data.data,
        authLoading: false,
        profileFetched: true,
      });
      return res.data;
    } catch (e) {
      set({ authLoading: false });
      throw e;
    }
  },

  logout: async () => {
    await removeToken();
    disconnectVendorSocket();
    await clearBranch();
    await AsyncStorage.clear();
    set({
      token: null,
      user: null,
      isRegistered: null,
      hydrated: true,
      profileFetched: false,
      authLoading: false,
      profileLoading: false,
      otpSessionId: null,
    });
  },
}));
