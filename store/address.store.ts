// lib/stores/addressStore.ts
import { create } from "zustand";

type AddressData = {
  address: string;
  latitude: string;
  longitude: string;
};

type AddressStore = {
  addressData: AddressData | null;
  setAddressData: (data: AddressData) => void;
  clearAddress: () => void;
};

export const useAddressStore = create<AddressStore>((set) => ({
  addressData: null,
  setAddressData: (data) => set({ addressData: data }),
  clearAddress: () => set({ addressData: null }),
}));
