import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

/* ================= ORDER REVIEWS ================= */

export const vendorReviewApi = {
  // Get order reviews
  getReviews: (params?: any) =>
    api.get(ENDPOINTS.REVIEW_FLOW.GET_REVIEWS, { params }),

  // Reply to order review
  respondToReview: (
    id: number,
    payload: { reply_message: string }
  ) =>
    api.post(
      ENDPOINTS.REVIEW_FLOW.RESPOND_REVIEW(id),
      payload
    ),

  // Like order review
  likeReview: (id: number) =>
    api.patch(
      ENDPOINTS.REVIEW_FLOW.LIKE_REVIEW(id)
    ),

  // Get order review breakdown (weekly etc.)
  getReviewBreakdown: (params?: any) =>
    api.get(
      ENDPOINTS.REVIEW_FLOW.GET_REVIEW_BREAKDOWN,
      { params }
    ),
};

/* ================= ITEM REVIEWS ================= */

export const vendorItemReviewApi = {
  // Get item reviews branch-wise
  getItemReviews: (params?: any) =>
    api.get(
      ENDPOINTS.ITEM_REVIEW_FLOW.GET_ITEM_REVIEWS,
      { params }
    ),

  // Like item review
  likeItemReview: (id: number) =>
    api.patch(
      ENDPOINTS.ITEM_REVIEW_FLOW.LIKE_ITEM_REVIEW(id)
    ),

  // Reply to item review
  respondToItemReview: (
    id: number,
    payload: { reply_message: string }
  ) =>
    api.post(
      ENDPOINTS.ITEM_REVIEW_FLOW.RESPOND_ITEM_REVIEW(id),
      payload
    ),
};

/* ================= REPORTS & ANALYTICS ================= */

export const vendorReportsApi = {
  // Sales overview insights
  getInsights: (params?: any) =>
    api.get(
      ENDPOINTS.REPORTS.GET_INSIGHTS,
      { params }
    ),

  // Most ordered items
  getMostOrderedItems: (params?: any) =>
    api.get(
      ENDPOINTS.REPORTS.GET_MOST_ORDERED_ITEMS,
      { params }
    ),

  // Least ordered items
  getLeastOrderedItems: (params?: any) =>
    api.get(
      ENDPOINTS.REPORTS.GET_LEAST_ORDERED_ITEMS,
      { params }
    ),
};