import { api } from "@/lib/axios";
import type { Loan, LoansQueryParams, PaginatedResponse } from "@/types/api";

const LOANS_BASE = "/api/loans";

/** Backend may wrap list in data, data.data, data.data.items, or data.loans */
function extractLoanList(resData: unknown): unknown[] {
  if (!resData || typeof resData !== "object") return [];
  const d = resData as Record<string, unknown>;
  if (Array.isArray(d.data)) return d.data;
  if (d.data && typeof d.data === "object") {
    const inner = d.data as Record<string, unknown>;
    if (Array.isArray(inner.items)) return inner.items;
    if (Array.isArray(inner.data)) return inner.data;
    if (Array.isArray(inner.loans)) return inner.loans;
  }
  if (Array.isArray(d.loans)) return d.loans;
  if (Array.isArray(d.items)) return d.items;
  return [];
}

function normalizeStatus(s: unknown): Loan["status"] {
  const v = typeof s === "string" ? s.toUpperCase() : "";
  if (v === "BORROWED" || v === "RETURNED" || v === "OVERDUE") return v;
  return "BORROWED";
}

/** Normalize raw loan from API (supports book.title/bookTitle, dueAt/dueDate, etc.) */
function normalizeLoan(raw: unknown): Loan {
  const r = raw as Record<string, unknown>;
  const bookRaw = r.book as Record<string, unknown> | undefined;
  const book = bookRaw
    ? {
        id: String(bookRaw.id ?? ""),
        title: String(bookRaw.title ?? bookRaw.bookTitle ?? "Unknown Book"),
        author:
          typeof bookRaw.author === "object" && bookRaw.author
            ? {
                id: String((bookRaw.author as Record<string, unknown>).id ?? ""),
                name: String(
                  (bookRaw.author as Record<string, unknown>).name ??
                    bookRaw.authorName ??
                    "Unknown Author"
                ),
              }
            : { id: "", name: String(bookRaw.authorName ?? "Unknown Author") },
        category:
          typeof bookRaw.category === "object" && bookRaw.category
            ? {
                id: String((bookRaw.category as Record<string, unknown>).id ?? ""),
                name: String((bookRaw.category as Record<string, unknown>).name ?? ""),
              }
            : { id: "", name: "" },
        cover: bookRaw.cover as string | undefined,
        rating: typeof bookRaw.rating === "number" ? bookRaw.rating : undefined,
        reviewCount: typeof bookRaw.reviewCount === "number" ? bookRaw.reviewCount : undefined,
      }
    : undefined;
  return {
    id: String(r.id ?? ""),
    userId: String(r.userId ?? ""),
    bookId: String(r.bookId ?? (bookRaw?.id != null ? String(bookRaw.id) : "")),
    book,
    borrowDate: String(r.borrowDate ?? ""),
    dueAt: String(r.dueAt ?? r.dueDate ?? ""),
    returnedAt: r.returnedAt != null ? String(r.returnedAt) : null,
    status: normalizeStatus(r.status),
    durationDays: typeof r.durationDays === "number" ? r.durationDays : undefined,
    createdAt: r.createdAt as string | undefined,
    updatedAt: r.updatedAt as string | undefined,
  };
}

/**
 * Get current user's loans. GET /api/loans/my
 * Query params: status (ALL | ACTIVE | RETURNED | OVERDUE), search?, page?, limit?
 */
export async function getMyLoans(
  params: LoansQueryParams & { search?: string } = {}
): Promise<PaginatedResponse<Loan>> {
  const query: Record<string, string | number> = {};
  // Backend may expect lowercase (active|returned|overdue). Omit when "ALL" so API returns all loans.
  if (params.status != null && params.status !== "ALL") {
    query.status = String(params.status).toLowerCase();
  }
  if (params.search != null && params.search.trim() !== "")
    query.search = params.search.trim();
  if (params.page != null) query.page = params.page;
  if (params.limit != null) query.limit = params.limit;
  const searchParams = new URLSearchParams(
    Object.fromEntries(
      Object.entries(query).map(([k, v]) => [k, String(v)])
    )
  );
  const qs = searchParams.toString();
  const url = qs ? `${LOANS_BASE}/my?${qs}` : `${LOANS_BASE}/my`;
  const res = await api.get(url);
  const data = res.data;

  if (typeof process !== "undefined" && process.env?.NODE_ENV !== "test") {
    console.log("API_LOANS_RESPONSE:", data);
  }

  const raw = data as Record<string, unknown>;
  const listRaw = extractLoanList(data);
  const list = listRaw.map(normalizeLoan);

  const total = typeof raw?.total === "number" ? raw.total : list.length;
  const page = typeof raw?.page === "number" ? raw.page : 1;
  const limit = typeof raw?.limit === "number" ? raw.limit : list.length;

  return {
    data: list,
    total,
    page,
    limit,
  };
}
