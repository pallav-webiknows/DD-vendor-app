import {
  vendorReportsApi,
  vendorReviewApi,
  vendorItemReviewApi,
} from "@/api/vendorReview.api";
import { create } from "zustand";

/* ================= TYPES ================= */

type ReviewItem = {
  item_image: string;
};

export type Review = {
  id: number;
  order_id: number;
  user_id: number;
  user_name: string;
  rating: number;
  message: string;
  reply_message: string | null;
  is_liked: number; // 0 | 1 (backend style)
  items: ReviewItem[];
};

interface ReviewReportState {
  /* ---------- DATA ---------- */
  reviews: Review[];
  itemReviews: Review[];
  insights: any;
  breakdown: any;
  mostOrderedItems: any[];
  leastOrderedItems: any[];

  /* ---------- STATE ---------- */
  loading: boolean;
  lastReviewParams?: any;
  lastItemReviewParams?: any;

  /* ---------- ORDER REVIEWS ---------- */
  fetchReviews: (params?: any) => Promise<void>;
  replyToReview: (id: number, message: string) => Promise<any>;
  likeReview: (id: number, isLiked: number) => Promise<void>;
  fetchBreakdown: (params?: any) => Promise<void>;

  /* ---------- ITEM REVIEWS ---------- */
  fetchItemReviews: (params?: any) => Promise<void>;
  replyToItemReview: (id: number, message: string) => Promise<any>;
  likeItemReview: (id: number) => Promise<void>;

  /* ---------- REPORTS ---------- */
  fetchInsights: (params?: any) => Promise<void>;
  fetchMostOrderedItems: (params?: any) => Promise<void>;
  fetchLeastOrderedItems: (params?: any) => Promise<void>;

  reset: () => void;
}

/* ================= STORE ================= */

export const useReviewReportStore = create<ReviewReportState>((set, get) => ({
  reviews: [],
  itemReviews: [],
  insights: null,
  breakdown: null,
  mostOrderedItems: [],
  leastOrderedItems: [],
  loading: false,
  lastReviewParams: undefined,
  lastItemReviewParams: undefined,

  /* ================= ORDER REVIEWS ================= */

  fetchReviews: async (params) => {
    try {
      set({ loading: true, lastReviewParams: params });

      const res = await vendorReviewApi.getReviews(params);

      set({
        reviews: res.data?.data ?? res.data ?? [],
        loading: false,
      });
    } catch {
      set({ reviews: [], loading: false });
    }
  },

  replyToReview: async (orderId, message) => {
    try {
      set({ loading: true });

      const res = await vendorReviewApi.respondToReview(orderId, {
        reply_message: message,
      });

      // Optimistic update (update locally)
      set((state) => ({
        reviews: state.reviews.map((review) =>
          review.order_id === orderId
            ? { ...review, reply_message: message }
            : review,
        ),
        loading: false,
      }));

      return { success: true, data: res.data };
    } catch (error) {
      set({ loading: false });
      return { success: false };
    }
  },

  likeReview: async (orderId: number, isLiked: number) => {
    try {
      set({ loading: true });

      await vendorReviewApi.likeReview(orderId, isLiked);

      await get().fetchReviews(get().lastReviewParams);

      set({ loading: false });
    } catch (err) {
      set({ loading: false });
    }
  },
  fetchBreakdown: async (params) => {
    try {
      set({ loading: true });

      const res = await vendorReviewApi.getReviewBreakdown(params);
      set({
        breakdown: res.data?.data ?? null,
        loading: false,
      });
    } catch {
      set({ breakdown: null, loading: false });
    }
  },

  /* ================= ITEM REVIEWS ================= */

  fetchItemReviews: async (params) => {
    try {
      set({ loading: true, lastItemReviewParams: params });

      const res = await vendorItemReviewApi.getItemReviews(params);

      set({
        itemReviews: res.data?.data ?? res.data ?? [],
        loading: false,
      });
    } catch {
      set({ itemReviews: [], loading: false });
    }
  },

  replyToItemReview: async (id, message) => {
    try {
      set({ loading: true });

      const res = await vendorItemReviewApi.respondToItemReview(id, {
        reply_message: message,
      });

      await get().fetchItemReviews(get().lastItemReviewParams);

      set({ loading: false });
      return res.data;
    } catch {
      set({ loading: false });
    }
  },

  likeItemReview: async (id) => {
    try {
      set({ loading: true });

      await vendorItemReviewApi.likeItemReview(id);

      await get().fetchItemReviews(get().lastItemReviewParams);

      set({ loading: false });
    } catch {
      set({ loading: false });
    }
  },

  /* ================= REPORTS ================= */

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

  fetchMostOrderedItems: async (params) => {
    try {
      set({ loading: true });

      const res = await vendorReportsApi.getMostOrderedItems(params);

      set({
        mostOrderedItems: res.data?.data ?? [],
        loading: false,
      });
    } catch {
      set({ mostOrderedItems: [], loading: false });
    }
  },

  fetchLeastOrderedItems: async (params) => {
    try {
      set({ loading: true });

      const res = await vendorReportsApi.getLeastOrderedItems(params);

      set({
        leastOrderedItems: res.data ?? [],
        loading: false,
      });
    } catch {
      set({ leastOrderedItems: [], loading: false });
    }
  },

  /* ================= RESET ================= */

  reset: () =>
    set({
      reviews: [],
      itemReviews: [],
      insights: null,
      breakdown: null,
      mostOrderedItems: [],
      leastOrderedItems: [],
      loading: false,
      lastReviewParams: undefined,
      lastItemReviewParams: undefined,
    }),
}));
