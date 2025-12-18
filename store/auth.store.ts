import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type VendorStatus =
  | 'UNAUTHENTICATED'
  | 'AUTHENTICATED'
  | 'ONBOARDING'
  | 'UNDER_VERIFICATION'
  | 'APPROVED';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  status: VendorStatus;
  onboardingStep: number;

  // 🔑 hydration
  hydrated: boolean;
  setHydrated: () => void;

  // actions
  login: (data: { token: string; user: User }) => void;
  logout: () => void;
  setOnboardingStep: (step: number) => void;
  submitOnboarding: () => void;
  approveVendor: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      status: 'UNAUTHENTICATED',
      onboardingStep: 1,

      hydrated: false,
      setHydrated: () => set({ hydrated: true }),

      login: ({ token, user }) =>
        set({
          token,
          user,
          status: 'ONBOARDING',
          onboardingStep: 1,
        }),

      setOnboardingStep: (step) =>
        set({
          onboardingStep: step,
          status: 'ONBOARDING',
        }),

      submitOnboarding: () =>
        set({
          status: 'UNDER_VERIFICATION',
        }),

      approveVendor: () =>
        set({
          status: 'APPROVED',
        }),

      logout: () =>
        set({
          token: null,
          user: null,
          status: 'UNAUTHENTICATED',
          onboardingStep: 1,
        }),
    }),
    {
      name: 'auth-store',
      storage: createJSONStorage(() => AsyncStorage),

      // 🔥 THIS is the key
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);
