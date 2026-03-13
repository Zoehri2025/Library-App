import { api } from "@/lib/axios";
import type { CreateReviewRequest, PaginatedResponse, Review } from "@/types/api";

const REVIEWS_BASE = "/api/reviews";
const ME_BASE = "/api/me";

/**
 * Fetch current user's reviews. GET /api/me/reviews
 */
export async function getMyReviews(params?: {
  search?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResponse<Review>> {
  const query: Record<string, string | number> = {};
  if (params?.search != null && params.search.trim() !== "")
    query.search = params.search.trim();
  if (params?.page != null) query.page = params.page;
  if (params?.limit != null) query.limit = params.limit;
  const searchParams = new URLSearchParams(
    Object.fromEntries(
      Object.entries(query).map(([k, v]) => [k, String(v)])
    )
  );
  const qs = searchParams.toString();
  const url = qs ? `${ME_BASE}/reviews?${qs}` : `${ME_BASE}/reviews`;
  const { data } = await api.get<PaginatedResponse<Review> | { data?: Review[]; total?: number; page?: number; limit?: number }>(url);
  if (data && Array.isArray((data as PaginatedResponse<Review>).data)) {
    const d = data as PaginatedResponse<Review>;
    return {
      data: d.data,
      total: d.total ?? d.data.length,
      page: d.page ?? 1,
      limit: d.limit ?? d.data.length,
    };
  }
  const wrapped = data as { data?: Review[]; total?: number; page?: number; limit?: number };
  const list = Array.isArray(wrapped?.data) ? wrapped.data : [];
  return {
    data: list,
    total: typeof wrapped?.total === "number" ? wrapped.total : list.length,
    page: typeof wrapped?.page === "number" ? wrapped.page : 1,
    limit: typeof wrapped?.limit === "number" ? wrapped.limit : list.length,
  };
}

/**
 * Create or update my review for a book. POST /api/reviews
 */
export async function createReview(payload: CreateReviewRequest): Promise<Review> {
  const { data } = await api.post<Review>(REVIEWS_BASE, payload);
  return data;
}

/**
 * Fetch paginated reviews for a book. GET /api/reviews/book/{bookId}
 */
export async function getReviewsByBookId(
  bookId: string,
  params: { page?: number; limit?: number } = {}
): Promise<PaginatedResponse<Review>> {
  const query: Record<string, string | number> = {};
  if (params.page != null) query.page = params.page;
  if (params.limit != null) query.limit = params.limit;
  const searchParams = new URLSearchParams(
    Object.fromEntries(Object.entries(query).map(([k, v]) => [k, String(v)]))
  );
  const qs = searchParams.toString();
  const url = qs
    ? `${REVIEWS_BASE}/book/${bookId}?${qs}`
    : `${REVIEWS_BASE}/book/${bookId}`;
  const { data } = await api.get<PaginatedResponse<Review> | { data?: Review[]; total?: number; page?: number; limit?: number }>(url);
  if (data && Array.isArray((data as PaginatedResponse<Review>).data)) {
    const d = data as PaginatedResponse<Review>;
    return {
      data: d.data,
      total: d.total ?? d.data.length,
      page: d.page ?? 1,
      limit: d.limit ?? d.data.length,
    };
  }
  const wrapped = data as { data?: Review[]; total?: number; page?: number; limit?: number };
  const list = Array.isArray(wrapped?.data) ? wrapped.data : [];
  return {
    data: list,
    total: typeof wrapped?.total === "number" ? wrapped.total : list.length,
    page: typeof wrapped?.page === "number" ? wrapped.page : 1,
    limit: typeof wrapped?.limit === "number" ? wrapped.limit : list.length,
  };
}
