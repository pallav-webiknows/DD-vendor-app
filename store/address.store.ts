import { create } from "zustand";

type AddressData = {
  address: string; // full combined
  latitude: string;
  longitude: string;

  // 🔥 NEW structured fields
  shop?: string;
  floor?: string;
  building?: string;
  pincode?: string;
  landmark?: string;
};

type AddressStore = {
  addressData: AddressData | null;

  // set full object
  setAddressData: (data: AddressData) => void;

  // update partial (important 🔥)
  updateAddressData: (data: Partial<AddressData>) => void;

  clearAddress: () => void;
};

export const useAddressStore = create<AddressStore>((set) => ({
  addressData: null,

  setAddressData: (data) => set({ addressData: data }),

updateAddressData: (data) =>
  set((state) => {
    const current = state.addressData || {
      address: '',
      latitude: '',
      longitude: '',
    };
    return {
      addressData: {
        ...current,
        ...data,
      } as AddressData,
    };
  }),

  clearAddress: () => set({ addressData: null }),
}));
