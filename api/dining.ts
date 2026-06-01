import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export interface CreateDiningSetupPayload {
  type: "weekday" | "weekend";
  discount_percentage: number;
  discount_for: string | string[];
  days: string[];
  start_time: string;
  end_time: string;
  about_us: string;
  available_facilities: string;
  maximum_guest_count: number;
  images: any[]; // expo image objects
}

export const diningApi = {
  createDiningSetup: async (payload: CreateDiningSetupPayload) => {
    const formData = new FormData();
    formData.append("type", payload.type);
    formData.append(
      "discount_percentage",
      payload.discount_percentage.toString(),
    );

    // discount_for
    if (Array.isArray(payload.discount_for)) {
      payload.discount_for.forEach((item) =>
        formData.append("discount_for", item),
      );
    } else {
      formData.append("discount_for", payload.discount_for);
    }

    // days
    payload.days.forEach((day) => {
      formData.append("days", day);
    });

    formData.append("start_time", payload.start_time);
    formData.append("end_time", payload.end_time);
    formData.append("about_us", payload.about_us);
    formData.append("available_facilities", payload.available_facilities);
    formData.append(
      "maximum_guest_count",
      payload.maximum_guest_count.toString(),
    );

    // images
    payload.images.forEach((image, index) => {
      formData.append("images", {
        uri: image.uri,
        name: `dining_${index}.jpg`,
        type: "image/jpeg",
      } as any);
    });
    return api.post(ENDPOINTS.DINE_IN_SETUP.CREATE_DINING_SETUP, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  getDiningSetups: async () => {
    const { data } = await api.get(ENDPOINTS.DINE_IN_SETUP.GET_DINING_SETUPS);
    return data.data;
  },

  /* ================= DELETE DINING SETUP ================= */

  deleteDiningSetup: async (id: number) => {
    const { data } = await api.delete(
      ENDPOINTS.DINE_IN_SETUP.DELETE_DINING_SETUP(id),
    );
    return data;
  },

  /* ================= GET BOOKINGS ================= */

  getDiningBookings: async (status?: string[]) => {
    let query = "";

    if (status && status.length) {
      query = status.map((s) => `status=${s}`).join("&");
    }

    const { data } = await api.get(
      `${ENDPOINTS.DINE_IN_BOOKING.GET_BOOKINGS}${query ? `?${query}` : ""}`,
    );

    return data.data;
  },

  /* ================= ACCEPT / REJECT BOOKING ================= */

  bookingAction: async (bookingId: number, action: "accepted" | "rejected") => {
    const { data } = await api.post(
      ENDPOINTS.DINE_IN_BOOKING.BOOKING_ACTION(bookingId),
      {
        action,
      },
    );

    return data;
  },
markBookingComplete: async ({
  bookingId,
  bill_amount,
  bill_status,
  payment_method,
  bill_image,
}: {
  bookingId: number;
  bill_amount: string;
  bill_status: string;
  payment_method: string;
  bill_image?: any;
}) => {
  const formData = new FormData();

  formData.append("bill_amount", bill_amount);
  formData.append("bill_status", bill_status);
  formData.append("payment_method", payment_method);

  if (bill_image) {
    formData.append("bill_image", {
      uri: bill_image.uri,
      name: bill_image.name || `bill_${Date.now()}.jpg`,
      type: bill_image.type || "image/jpeg",
    } as any);
  }

  return api.post(
    ENDPOINTS.DINE_IN_BOOKING.MARK_COMPLETE_BOOKING(bookingId),
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
},
};
