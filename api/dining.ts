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
};
