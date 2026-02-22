import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const vendorReviewApi = {
  getReviews: (params?: any) =>
    api.get(ENDPOINTS.REVIEW_FLOW.GET_REVIEWS, { params }),

  respondToReview: (id: number, payload: { reply_message: string }) =>
    api.post(ENDPOINTS.REVIEW_FLOW.RESPOND_REVIEW(id), payload),

  likeReview: (id: number) => api.patch(ENDPOINTS.REVIEW_FLOW.LIKE_REVIEW(id)),
};

export const vendorReportsApi = {
  getInsights: (params?: any) =>
    api.get(ENDPOINTS.REPORTS.GET_INSIGHTS, { params }),
};
