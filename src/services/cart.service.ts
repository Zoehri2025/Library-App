import { api } from "@/lib/axios";
import type { CartItem, Loan, LoanFromCartRequest } from "@/types/api";

const CART_BASE = "/api/cart";
const LOANS_BASE = "/api/loans";

/** Backend cart response shape (GET /api/cart) */
interface CartApiResponse {
  data?: { items?: unknown[]; books?: unknown[] };
  items?: unknown[];
}

function normalizeCartItem(raw: unknown): CartItem {
  const r = raw as Record<string, unknown>;
  const id = r.id != null ? String(r.id) : "";
  const bookId = r.bookId != null ? String(r.bookId) : "";
  const userId = r.userId != null ? String(r.userId) : "";
  const book = r.book as CartItem["book"];
  return { id, bookId, userId, book, createdAt: r.createdAt as string | undefined };
}

/**
 * Get current user's cart items. GET /api/cart.
 * Token is sent via axios request interceptor.
 */
export async function getCartItems(): Promise<CartItem[]> {
  const { data } = await api.get<CartApiResponse>(CART_BASE);
  const raw =
    data && typeof data === "object" && "data" in data && (data as { data?: { items?: unknown[] } }).data
      ? (data as { data: { items?: unknown[] } }).data.items
      : Array.isArray((data as { items?: unknown[] })?.items)
        ? (data as { items: unknown[] }).items
        : [];
  const list = Array.isArray(raw) ? raw.map(normalizeCartItem) : [];
  return list;
}

/**
 * Remove one item from cart. DELETE /api/cart/items/{itemId}.
 */
export async function removeCartItem(itemId: string): Promise<void> {
  await api.delete(`${CART_BASE}/items/${itemId}`);
}

/**
 * Borrow all selected cart items. POST /api/loans/from-cart.
 * Body: { itemIds: string[], borrowDate: string (ISO), durationDays: 3 | 5 | 10 }.
 */
export async function borrowFromCart(
  payload: LoanFromCartRequest
): Promise<Loan[]> {
  const { data } = await api.post<{ data?: Loan[]; loans?: Loan[] } | Loan[]>(
    `${LOANS_BASE}/from-cart`,
    payload
  );
  if (Array.isArray(data)) return data;
  const wrapped = data as { data?: Loan[]; loans?: Loan[] };
  const list = wrapped?.data ?? wrapped?.loans ?? [];
  return list;
}

/**
 * Add a book to cart. POST /api/cart/items with { bookId }.
 * Requires auth; token is sent via axios request interceptor.
 */
export async function addToCart(bookId: string): Promise<void> {
  await api.post(`${CART_BASE}/items`, { bookId });
}
