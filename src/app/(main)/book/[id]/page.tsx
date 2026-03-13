"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAppSelector } from "@/store";
import { getBookDetail, getBooks, borrowBook } from "@/services/book.service";
import { getReviewsByBookId } from "@/services/review.service";
import { addToCart } from "@/services/cart.service";
import { BookCard } from "@/components/books/BookCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, ChevronRight, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import dayjs from "dayjs";
import { AUTH_ACCESS_TOKEN_KEY } from "@/lib/auth-constants";
import type { Book, BookListItem, Review } from "@/types/api";

const REVIEWS_PAGE_SIZE = 6;
const RELATED_BOOKS_LIMIT = 5;

// ——— Breadcrumbs ———
function Breadcrumbs({
  categoryName,
  bookTitle,
}: {
  categoryName: string;
  bookTitle: string;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
    >
      <Link
        href="/"
        className="font-medium text-foreground transition-colors hover:text-primary"
      >
        Home
      </Link>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <span className="truncate">{categoryName}</span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <span className="truncate font-medium text-foreground">{bookTitle}</span>
    </nav>
  );
}

// ——— Review card ———
function ReviewCard({ review }: { review: Review }) {
  const name = review.user?.name ?? "Anonymous";
  const initial = name.charAt(0).toUpperCase();
  const date = review.createdAt
    ? dayjs(review.createdAt).format("MMM D, YYYY")
    : "";

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)]">
      <div className="flex items-center gap-3">
        <Avatar className="size-10 shrink-0 rounded-full">
          {review.user?.photo ? (
            <AvatarImage src={review.user.photo} alt={name} />
          ) : null}
          <AvatarFallback className="rounded-full bg-accent text-sm font-medium text-foreground">
            {initial}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-foreground">{name}</p>
          <p className="text-xs text-muted-foreground">{date}</p>
        </div>
        <div className="flex items-center gap-0.5">
          <Star className="size-5 fill-amber-500 text-amber-500" aria-hidden />
          <span className="text-sm font-semibold text-foreground">
            {Number(review.rating).toFixed(1)}
          </span>
        </div>
      </div>
      {review.comment ? (
        <p className="text-sm leading-relaxed text-muted-foreground">
          {review.comment}
        </p>
      ) : null}
    </div>
  );
}

// ——— Skeleton ———
function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex gap-2">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-5 w-40" />
      </div>
      <div className="flex flex-col gap-8 md:flex-row">
        <Skeleton className="h-[480px] w-full shrink-0 rounded-2xl md:w-[337px]" />
        <div className="flex flex-1 flex-col gap-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-10 w-full max-w-md" />
          <Skeleton className="h-6 w-32" />
          <div className="flex gap-6">
            <Skeleton className="h-14 w-24" />
            <Skeleton className="h-14 w-24" />
            <Skeleton className="h-14 w-24" />
          </div>
          <Skeleton className="h-20 w-full" />
          <div className="flex gap-4">
            <Skeleton className="h-12 w-36" />
            <Skeleton className="h-12 w-36" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const id = typeof params?.id === "string" ? params.id : "";
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const [reviewsPage, setReviewsPage] = useState(1);

  const bookQuery = useQuery({
    queryKey: ["book", id],
    queryFn: () => getBookDetail(id),
    enabled: Boolean(id),
  });

  const reviewsQuery = useQuery({
    queryKey: ["reviews", id, reviewsPage],
    queryFn: () =>
      getReviewsByBookId(id, {
        page: 1,
        limit: reviewsPage * REVIEWS_PAGE_SIZE,
      }),
    enabled: Boolean(id),
  });

  const relatedQuery = useQuery({
    queryKey: [
      "books",
      undefined,
      bookQuery.data?.category?.id,
      "related",
      id,
    ],
    queryFn: () =>
      getBooks({
        category: bookQuery.data?.category?.id ?? undefined,
        limit: RELATED_BOOKS_LIMIT + 5,
      }),
    enabled: Boolean(id) && Boolean(bookQuery.data?.category?.id),
  });

  const borrowMutation = useMutation({
    mutationFn: () => borrowBook(id),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["book", id] });
      const prev = queryClient.getQueryData<Book>(["book", id]);
      if (prev) {
        const available =
          typeof prev.availableCopies === "number"
            ? Math.max(0, prev.availableCopies - 1)
            : undefined;
        queryClient.setQueryData<Book>(["book", id], {
          ...prev,
          availableCopies: available,
        });
      }
      return { prev };
    },
    onError: (_err, _variables, context) => {
      if (context?.prev) {
        queryClient.setQueryData(["book", id], context.prev);
      }
      toast.error("Gagal meminjam buku. Coba lagi.");
    },
    onSuccess: () => {
      toast.success("Buku berhasil dipinjam.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["book", id] });
    },
  });

  const addToCartMutation = useMutation({
    mutationFn: () => addToCart(id),
    onSuccess: () => {
      toast.success("Buku berhasil ditambahkan ke keranjang.");
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      router.push("/cart");
    },
    onError: () => {
      toast.error("Gagal menambah ke keranjang. Coba lagi.");
    },
  });

  const handleBorrow = useCallback(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    borrowMutation.mutate();
  }, [isAuthenticated, router, borrowMutation]);

  const handleAddToCart = useCallback(() => {
    if (!isAuthenticated) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/book/${id}`)}`);
      return;
    }
    if (typeof window !== "undefined") {
      const token = window.localStorage.getItem(AUTH_ACCESS_TOKEN_KEY);
      if (!token) {
        router.push(`/login?callbackUrl=${encodeURIComponent(`/book/${id}`)}`);
        return;
      }
    }
    addToCartMutation.mutate();
  }, [isAuthenticated, id, router, addToCartMutation]);

  const book = bookQuery.data;
  const reviewsFromBook = book?.reviews ?? [];
  const reviewsFromQuery = reviewsQuery.data?.data ?? [];
  const reviews =
    reviewsFromQuery.length > 0 ? reviewsFromQuery : reviewsFromBook;
  const totalReviews =
    book?.reviewCount ?? reviews.length;
  const hasMoreReviews = totalReviews > reviews.length;
  const relatedBooks = (relatedQuery.data?.data ?? []).filter(
    (b: BookListItem) => b.id !== id
  ).slice(0, RELATED_BOOKS_LIMIT);

  if (!id) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 text-center text-muted-foreground">
        Invalid book ID.
      </div>
    );
  }

  if (bookQuery.isLoading || !book) {
    return (
      <div className="min-h-screen bg-background">
        <DetailSkeleton />
      </div>
    );
  }

  if (bookQuery.isError) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p className="text-center text-destructive">
          Gagal memuat detail buku.
        </p>
        <div className="mt-4 flex justify-center">
          <Button variant="outline" asChild>
            <Link href="/">Kembali ke Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const categoryName = book.category?.name ?? "Category";
  const availableCopies =
    typeof book.availableCopies === "number" ? book.availableCopies : null;
  const canBorrow = isAuthenticated && availableCopies !== null && availableCopies > 0;

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <div className="mb-6">
          <Breadcrumbs categoryName={categoryName} bookTitle={book.title} />
        </div>

        {/* Main section: Cover (left) + Info (right) */}
        <section className="mb-10 flex flex-col gap-8 md:flex-row md:gap-12">
          {/* Cover */}
          <div className="shrink-0">
            <div className="overflow-hidden rounded-2xl bg-muted shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)]">
              <div className="relative aspect-321/482 w-full min-w-[200px] max-w-[337px]">
                {book.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={book.cover}
                    alt={book.title}
                    className="h-full w-full object-cover"
                    style={{ objectFit: "cover" }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <span className="text-5xl">📖</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="flex flex-1 flex-col gap-4">
            {book.category?.name && (
              <Badge
                variant="secondary"
                className="w-fit bg-[#DFEBFF] text-foreground hover:bg-[#DFEBFF]/90"
              >
                {book.category.name}
              </Badge>
            )}
            <h1 className="font-display text-2xl font-bold leading-tight text-foreground sm:text-3xl">
              {book.title}
            </h1>
            <p className="text-lg font-medium text-muted-foreground">
              {book.author?.name ?? "Unknown"}
            </p>

            {/* Rating - always show, default 0 */}
            <div className="flex items-center gap-1.5">
              <Star
                className="size-6 shrink-0 fill-amber-500 text-amber-500"
                aria-hidden
              />
              <span className="text-xl font-semibold text-foreground">
                {book.rating != null ? Number(book.rating).toFixed(1) : "0"}
              </span>
            </div>

            {/* Stats row: Page | Rating | Reviews */}
            <div className="flex items-center gap-5 border-y border-border py-4">
              <div className="flex flex-col">
                <span className="text-2xl font-semibold text-foreground">
                  {book.pageCount ?? 0}
                </span>
                <span className="text-sm text-muted-foreground">Page</span>
              </div>
              <div className="h-12 w-px shrink-0 bg-border" aria-hidden />
              <div className="flex flex-col">
                <span className="text-2xl font-semibold text-foreground">
                  {book.rating != null ? Number(book.rating).toFixed(1) : "0"}
                </span>
                <span className="text-sm text-muted-foreground">Rating</span>
              </div>
              <div className="h-12 w-px shrink-0 bg-border" aria-hidden />
              <div className="flex flex-col">
                <span className="text-2xl font-semibold text-foreground">
                  {book.reviewCount ?? 0}
                </span>
                <span className="text-sm text-muted-foreground">Reviews</span>
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold text-foreground">
                Description
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground">
                {book.description ?? "Tidak ada deskripsi."}
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-4 pt-2">
              <Button
                variant="outline"
                size="lg"
                className="rounded-xl"
                onClick={handleAddToCart}
                disabled={addToCartMutation.isPending}
              >
                <ShoppingCart className="mr-2 size-5" />
                {addToCartMutation.isPending ? "Menambahkan..." : "Add to Cart"}
              </Button>
              <Button
                size="lg"
                className="rounded-full"
                onClick={handleBorrow}
                disabled={!canBorrow || borrowMutation.isPending}
              >
                Borrow Book
              </Button>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="border-t border-border" aria-hidden />

        {/* Review section */}
        <section className="py-10">
          <div className="mb-6 flex flex-col gap-2">
            <h2 className="font-display text-2xl font-bold text-foreground">
              Reviews
            </h2>
            <div className="flex items-center gap-2">
              <Star className="size-6 fill-amber-500 text-amber-500" />
              <span className="text-lg font-semibold text-foreground">
                {book.rating != null ? Number(book.rating).toFixed(1) : "0"} · {totalReviews} review
                {totalReviews !== 1 ? "s" : ""}
              </span>
            </div>
          </div>

          {reviewsQuery.isLoading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <p className="rounded-xl border border-border bg-card p-6 text-center text-muted-foreground">
              Belum ada ulasan.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
              {hasMoreReviews && (
                <div className="mt-8 flex justify-center">
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-full"
                    onClick={() => setReviewsPage((p) => p + 1)}
                    disabled={reviewsQuery.isFetching}
                  >
                    Load More
                  </Button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Divider */}
        <div className="border-t border-border" aria-hidden />

        {/* Related Books */}
        <section className="py-10">
          <h2 className="font-display mb-6 text-2xl font-bold text-foreground">
            Related Books
          </h2>
          {relatedQuery.isLoading ? (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="aspect-3/4 rounded-xl" />
              ))}
            </div>
          ) : relatedBooks.length === 0 ? (
            <p className="text-muted-foreground">Tidak ada buku terkait.</p>
          ) : (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {relatedBooks.map((b) => (
                <BookCard key={b.id} book={b} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
