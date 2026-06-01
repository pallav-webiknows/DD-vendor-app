import { create } from "zustand";
import { diningApi } from "@/api/dining";

interface DiningSetup {
  id: number;
  type: "weekday" | "weekend";
  discount_percentage: string;
  start_time: string;
  end_time: string;
  days: string[];
  discount_for: string[];
  images: any[];
}

interface Booking {
  booking_id: number;
  user_name: string;
  date: string;
  time_slot: string;
  guests: number;
  booking_status: string;
}

interface DiningState {
  loading: boolean;
  error: string | null;

  setups: DiningSetup[];
  bookings: Booking[];
  markBookingComplete: (payload: {
    bookingId: number;
    bill_amount: string;
    payment_method: string;
    bill_image?: any;
  }) => Promise<void>;
  createDiningSetup: (payload: any) => Promise<void>;
  getDiningSetups: () => Promise<void>;
  deleteDiningSetup: (id: number) => Promise<void>;

  getDiningBookings: (status?: string[]) => Promise<void>;
  bookingAction: (
    bookingId: number,
    action: "accepted" | "rejected",
  ) => Promise<void>;

  reset: () => void;
}

export const useDiningStore = create<DiningState>((set, get) => ({
  loading: false,
  error: null,

  setups: [],
  bookings: [],

  /* ================= CREATE DINING SETUP ================= */

  createDiningSetup: async (payload) => {
    try {
      set({ loading: true, error: null });

      const res = await diningApi.createDiningSetup(payload);

      await get().getDiningSetups();

      set({ loading: false });
      return res.data;
    } catch (error: any) {
      set({
        loading: false,
        error: error?.response?.data?.message || error?.message,
      });
    }
  },

  /* ================= GET DINING SETUPS ================= */

  getDiningSetups: async () => {
    try {
      set({ loading: true, error: null });

      const setups = await diningApi.getDiningSetups();

      set({
        loading: false,
        setups,
      });
    } catch (error: any) {
      set({
        loading: false,
        error: error?.response?.data?.message || error?.message,
      });
    }
  },

  /* ================= DELETE DINING SETUP ================= */

  deleteDiningSetup: async (id) => {
    try {
      set({ loading: true, error: null });

      await diningApi.deleteDiningSetup(id);

      set({
        setups: get().setups.filter((item) => item.id !== id),
        loading: false,
      });
    } catch (error: any) {
      set({
        loading: false,
        error: error?.response?.data?.message || error?.message,
      });
    }
  },

  /* ================= GET BOOKINGS ================= */

  getDiningBookings: async (status) => {
    try {
      set({ loading: true, error: null });

      const bookings = await diningApi.getDiningBookings(status);

      set({
        loading: false,
        bookings,
      });
    } catch (error: any) {
      set({
        loading: false,
        error: error?.response?.data?.message || error?.message,
      });
    }
  },

  /* ================= ACCEPT / REJECT BOOKING ================= */

  bookingAction: async (bookingId, action) => {
    try {
      set({ loading: true });

      await diningApi.bookingAction(bookingId, action);

      const updatedBookings = get().bookings.map((booking) =>
        booking.booking_id === bookingId
          ? { ...booking, booking_status: action }
          : booking,
      );

      set({
        bookings: updatedBookings,
        loading: false,
      });
    } catch (error: any) {
      set({
        loading: false,
        error: error?.response?.data?.message || error?.message,
      });
    }
  },

  markBookingComplete: async (payload) => {
    try {
      set({ loading: true, error: null });
      await diningApi.markBookingComplete({
        ...payload,
        bill_status: "paid",
      });

      // update booking status locally
      const updatedBookings = get().bookings.map((booking) =>
        booking.booking_id === payload.bookingId
          ? { ...booking, booking_status: "completed" }
          : booking,
      );

      set({
        bookings: updatedBookings,
        loading: false,
      });
    } catch (error: any) {
      set({
        loading: false,
        error: error?.response?.data?.message || error?.message,
      });
    }
  },
  /* ================= RESET ================= */

  reset: () =>
    set({
      loading: false,
      error: null,
      setups: [],
      bookings: [],
    }),
}));
