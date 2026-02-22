import { vendorReportsApi, vendorReviewApi } from "@/api/vendorReview.api";
import { create } from "zustand";

/* ================= TYPES ================= */

type Review = {
  id: number;
  comment: string;
  sentiment: "positive" | "neutral" | "negative";
  reply?: string;
  branch_id?: number;
};

interface ReviewReportState {
  reviews: Review[];
  insights: any;
  loading: boolean;

  fetchReviews: (params?: any) => Promise<void>;
  replyToReview: (id: number, message: string) => Promise<any>;
  likeReview: (id: number) => Promise<void>;

  fetchInsights: (params?: any) => Promise<void>;

  reset: () => void;
}

/* ================= STORE ================= */

export const useReviewReportStore = create<ReviewReportState>((set, get) => ({
  reviews: [],
  insights: null,
  loading: false,

  /* ---------- FETCH REVIEWS ---------- */
  fetchReviews: async (params) => {
    try {
      set({ loading: true });

      const res = await vendorReviewApi.getReviews(params);

      set({
        reviews: res.data?.data ?? res.data ?? [],
        loading: false,
      });
    } catch {
      set({ reviews: [], loading: false });
    }
  },

  /* ---------- REPLY REVIEW ---------- */
  replyToReview: async (id, message) => {
    try {
      set({ loading: true });

      const res = await vendorReviewApi.respondToReview(id, {
        reply_message: message,
      });

      // Refetch reviews after reply
      await get().fetchReviews();

      set({ loading: false });

      return res.data;
    } catch {
      set({ loading: false });
    }
  },

  /* ---------- LIKE REVIEW ---------- */
  likeReview: async (id) => {
    try {
      set({ loading: true });

      await vendorReviewApi.likeReview(id);

      // Optional: optimistic update (advanced version below)
      await get().fetchReviews();

      set({ loading: false });
    } catch {
      set({ loading: false });
    }
  },

  /* ---------- FETCH INSIGHTS ---------- */
  fetchInsights: async (params) => {
    try {
      set({ loading: true });

      const res = await vendorReportsApi.getInsights(params);

      set({
        insights: res.data ?? null,
        loading: false,
      });
    } catch {
      set({ insights: null, loading: false });
    }
  },

  /* ---------- RESET ---------- */
  reset: () =>
    set({
      reviews: [],
      insights: null,
      loading: false,
    }),
}));
