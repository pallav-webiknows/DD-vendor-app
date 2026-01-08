import { create } from "zustand";
import { authApi, vendorApi } from "@/api";
import { saveToken, getToken, removeToken } from "@/utils/storage";
import { setAuthToken } from "@/utils/authToken";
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

  hydrate: () => Promise<void>;
  sendOtp: (phone: string) => Promise<void>;
  verifyOtp: (payload: { phone: string; otp: string }) => Promise<void>;
  fetchVendorProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  loading: false,
  hydrated: false,
  isRegistered: null,

  // 🔑 Restore session on app start
  hydrate: async () => {
    try {
      const token = await getToken();

      if (!token) {
        set({ token: null, hydrated: true });
        return;
      }
      setAuthToken(token);
      set({ token });

      // 🔥 fetch vendor profile using token
      await get().fetchVendorProfile();

      set({ hydrated: true });
    } catch (e) {
      console.log("Auth hydrate failed:", e);
      setAuthToken(null);
      await removeToken();
      set({ token: null, user: null, hydrated: true });
    }
  },

  // 📲 SEND OTP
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

  // 🔐 VERIFY OTP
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
      setAuthToken(res.data.token);

      set({
        token: res.data.token,
        user: res.data.vendor,
        loading: false,
        isRegistered: null,
      });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  // 👤 Fetch vendor profile (used on hydrate)
  fetchVendorProfile: async () => {
    try {
      set({ loading: true });

      const res = await vendorApi.get_vendor_data();

      set({
        user: res.data.data, // 👈 YOUR RESPONSE STRUCTURE
        loading: false,
      });
    } catch (e) {
      console.log("Failed to fetch vendor profile", e);
      if (e.response?.status === 401) {
        await removeToken();
        setAuthToken(null);
        set({ token: null, user: null });
      }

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
