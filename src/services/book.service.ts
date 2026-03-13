import { api } from "@/lib/axios";
import type { Book, Loan, PaginatedResponse } from "@/types/api";

/** Backend base path; axios baseURL is already the API root (e.g. https://library-backend-...). */
const BOOKS_BASE = "/api/books";

/** Backend response shape: { success, message, data: { books: Book[] } } */
interface BooksApiResponse {
  success?: boolean;
  message?: string;
  data?: {
    books?: unknown[];
    total?: number;
    page?: number;
    limit?: number;
  };
}

function normalizeBook(raw: unknown): Book {
  const b = raw as Record<string, unknown>;
  const id = b.id != null ? String(b.id) : "";
  const cover = (b.cover as string | undefined) ?? (b.coverImage as string | undefined);
  const authorRaw = b.author;
  const author =
    authorRaw && typeof authorRaw === "object" && "name" in authorRaw
      ? {
          id: String((authorRaw as Record<string, unknown>).id ?? ""),
          name: String((authorRaw as Record<string, unknown>).name ?? ""),
        }
      : {
          id: "",
          name: String((b as Record<string, unknown>).authorName ?? "Unknown Author"),
        };
  return { ...b, id, cover, author } as Book;
}

export interface GetBooksParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  minRating?: number;
}

/**
 * Fetch paginated list of books with optional search and category filter.
 * Backend returns { data: { books: [...] } }; we normalize to PaginatedResponse and map coverImage → cover.
 */
export async function getBooks(
  params: GetBooksParams = {}
): Promise<PaginatedResponse<Book>> {
  const query: Record<string, string | number> = {};
  if (params.page != null) query.page = params.page;
  if (params.limit != null) query.limit = params.limit;
  if (params.search != null && params.search.trim() !== "")
    query.search = params.search.trim();
  if (params.category != null && params.category.trim() !== "")
    query.category = params.category.trim();
  if (params.minRating != null && params.minRating >= 1 && params.minRating <= 5)
    query.minRating = params.minRating;

  const searchParams = new URLSearchParams(
    Object.fromEntries(
      Object.entries(query).map(([k, v]) => [k, String(v)])
    )
  );
  const queryString = searchParams.toString();
  const url = queryString ? `${BOOKS_BASE}?${queryString}` : BOOKS_BASE;

  const { data } = await api.get<BooksApiResponse | PaginatedResponse<Book> | Book[]>(url);

  if (Array.isArray(data)) {
    return {
      data: data.map((b) => normalizeBook(b)),
      total: data.length,
      page: 1,
      limit: data.length,
    };
  }

  const apiData = data as BooksApiResponse;
  const inner = apiData?.data;
  const rawBooks = Array.isArray(inner?.books) ? inner.books : Array.isArray((data as PaginatedResponse<Book>)?.data) ? (data as PaginatedResponse<Book>).data : [];
  const list = rawBooks.map((b) => normalizeBook(b));
  const total = typeof inner?.total === "number" ? inner.total : (typeof (data as PaginatedResponse<Book>)?.total === "number" ? (data as PaginatedResponse<Book>).total : list.length);
  const page = typeof inner?.page === "number" ? inner.page : 1;
  const limit = typeof inner?.limit === "number" ? inner.limit : list.length;

  return { data: list, total, page, limit };
}

/** Backend book detail response: wrapper { data: { ... } } and optional backend field names */
interface BookDetailApiResponse {
  data?: {
    id?: string;
    title?: string;
    description?: string;
    synopsis?: string;
    author?: { id?: string; name?: string };
    authors?: Array<{ id?: string; name?: string }>;
    category?: { id?: string; name?: string };
    cover?: string;
    coverImage?: string;
    rating?: number;
    averageRating?: number;
    reviewCount?: number;
    pageCount?: number;
    totalCopies?: number;
    availableCopies?: number;
    reviews?: Array<{
      id?: string;
      userId?: string;
      user?: { id?: string; name?: string; photo?: string };
      rating?: number;
      comment?: string;
      createdAt?: string;
    }>;
    [key: string]: unknown;
  };
}

/**
 * Fetch single book detail by ID.
 * Backend wraps the book in res.data.data; normalizes field names (authors → author, synopsis → description, averageRating → rating, pageCount) and reviews.
 */
export async function getBookDetail(id: string): Promise<Book> {
  const { data: response } = await api.get<BookDetailApiResponse | Record<string, unknown>>(
    `${BOOKS_BASE}/${id}`
  );
  const inner =
    response && typeof response === "object" && "data" in response && response.data != null
      ? (response as BookDetailApiResponse).data
      : (response as Record<string, unknown>);

  if (!inner || typeof inner !== "object") {
    throw new Error("Invalid book detail response: no data");
  }

  const d = inner as Record<string, unknown>;
  const rawId = d.id != null ? String(d.id) : id;
  const cover = (d.cover as string | undefined) ?? (d.coverImage as string | undefined);
  const title = (d.title as string | undefined) ?? "";
  const description = (d.description as string | undefined) ?? (d.synopsis as string | undefined);

  const authors = d.authors as Array<{ id?: string; name?: string }> | undefined;
  const singleAuthor = d.author as { id?: string; name?: string } | undefined;
  const author =
    Array.isArray(authors) && authors.length > 0
      ? { id: String(authors[0].id ?? ""), name: String(authors[0].name ?? "Unknown") }
      : singleAuthor
        ? { id: String(singleAuthor.id ?? ""), name: String(singleAuthor.name ?? "Unknown") }
        : { id: "", name: "Unknown" };

  const category = d.category as { id?: string; name?: string } | undefined;
  const categoryNorm = category
    ? { id: String(category.id ?? ""), name: String(category.name ?? "Category") }
    : { id: "", name: "Category" };

  const rating =
    typeof d.averageRating === "number"
      ? d.averageRating
      : typeof d.rating === "number"
        ? d.rating
        : undefined;
  const reviewCount = typeof d.reviewCount === "number" ? d.reviewCount : undefined;
  const pageCount = typeof d.pageCount === "number" ? d.pageCount : undefined;
  const totalCopies = typeof d.totalCopies === "number" ? d.totalCopies : undefined;
  const availableCopies = typeof d.availableCopies === "number" ? d.availableCopies : undefined;

  const rawReviews = d.reviews as Array<Record<string, unknown>> | undefined;
  const reviews = Array.isArray(rawReviews)
    ? rawReviews.map((r) => ({
        id: String(r.id ?? ""),
        bookId: String(r.bookId ?? rawId),
        userId: String(r.userId ?? ""),
        user: r.user as { id?: string; name?: string; photo?: string } | undefined,
        rating: Number(r.rating ?? 0),
        comment: r.comment != null ? String(r.comment) : undefined,
        createdAt: String(r.createdAt ?? ""),
      }))
    : undefined;

  return {
    id: rawId,
    title,
    description,
    author,
    category: categoryNorm,
    cover,
    rating,
    reviewCount,
    pageCount,
    totalCopies,
    availableCopies,
    reviews,
  } as Book;
}

/** Backend path for borrowing (see Swagger: POST /api/loans). */
const LOANS_BASE = "/api/loans";

/**
 * Borrow a book by ID. Requires auth; token is sent via axios request interceptor.
 * @see https://library-backend-production-b9cf.up.railway.app/api-swagger/ — POST /api/loans
 */
export async function borrowBook(bookId: string): Promise<Loan> {
  const { data } = await api.post<{ data?: Loan; loan?: Loan } | Loan>(
    LOANS_BASE,
    { bookId }
  );
  if (data && typeof data === "object" && "id" in data && "status" in data) {
    return data as Loan;
  }
  const wrapped = data as { data?: Loan; loan?: Loan };
  const loan = wrapped?.data ?? wrapped?.loan;
  if (!loan) {
    throw new Error("Invalid borrow response: no loan in response");
  }
  return loan;
}
