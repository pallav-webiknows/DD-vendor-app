import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export interface PayoutListItem {
  id: number;
  vendor_id: number;
  branch_id: number;
  restaurant_name: string | null;
  business_category: string | null;
  branch_name: string | null;
  payout_reference: string | null;
  razorpay_payout_id: string | null;
  bank_utr_no: string | null;
  payout_period: string | null;
  amount: string | number;
  razorpay_status: string | null;
  status: string;
  failure_reason: string | null;
  superseded_at: string | null;
  created_at: string;
  processed_at: string | null;
}

export interface PayoutTransaction {
  id: number;
  vendor_id: number;
  branch_id: number;
  order_id: string | number | null;
  vendor_bank_payouts_id: number;
  type: string;
  amount: string | number;
  description: string | null;
  created_at: string;
  food_subtotal?: string | number | null;
  vendor_payout_percentage?: string | number | null;
}

export interface PayoutDetails {
  payout: {
    id: number;
    payout_reference: string | null;
    vendor_id: number;
    branch_id: number;
    amount: string | number;
    status: string;
    razorpay_payout_id: string | null;
    bank_utr_no: string | null;
    bank_details: {
      account_holder_name: string | null;
      account_number: string | null;
      ifsc_code: string | null;
      bank_name: string | null;
    } | null;
    processed_at: string | null;
  };
  transactions: PayoutTransaction[];
  summary: {
    total_transactions: number;
    total_credit_settled: number;
    payout_amount: number;
    match: boolean;
  };
}

export interface PayoutListFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: "completed" | "failed" | "processing" | "pending" | "";
  from_date?: string;
  to_date?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const reportsApi = {
  get_insights: () => api.get(ENDPOINTS.REPORTS.GET_INSIGHTS),
  get_most_ordered_items: () =>
    api.get(ENDPOINTS.REPORTS.GET_MOST_ORDERED_ITEMS),
  get_least_ordered_items: () =>
    api.get(ENDPOINTS.REPORTS.GET_LEAST_ORDERED_ITEMS),
  get_all_transactions: (
    branchId: number,
    filters: PayoutListFilters = {},
  ) =>
    api.get<ApiResponse<PayoutListItem[]>>(
      ENDPOINTS.REPORTS.GET_ALL_TRANSACTIONS,
      {
        params: {
          branch_id: branchId,
          page: filters.page ?? 1,
          limit: filters.limit ?? 10,
          ...(filters.search ? { search: filters.search } : {}),
          status: filters.status ?? "completed",
          from_date: filters.from_date ?? "",
          to_date: filters.to_date ?? "",
        },
      },
    ),
  get_transaction_details: (id: number) =>
    api.get<ApiResponse<PayoutDetails>>(
      ENDPOINTS.REPORTS.GET_TRANSACTION_DETAILS(id),
    ),
};
