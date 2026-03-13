"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "@/store";
import { getMyReviews } from "@/services/review.service";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { SearchIcon, Star } from "lucide-react";
import dayjs from "dayjs";
import type { Review } from "@/types/api";

const REVIEWS_QUERY_KEY = ["reviews", "my"];

export default function ProfileReviewsPage() {
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const [search, setSearch] = useState("");

  const reviewsQuery = useQuery({
    queryKey: [...REVIEWS_QUERY_KEY, search],
    queryFn: () =>
      getMyReviews({
        search: search.trim() || undefined,
      }),
    enabled: isAuthenticated,
  });

  const reviews: Review[] = reviewsQuery.data?.data ?? [];
  const filteredReviews = useMemo(() => {
    if (!search.trim()) return reviews;
    const q = search.trim().toLowerCase();
    return reviews.filter(
      (r) =>
        r.comment?.toLowerCase().includes(q) ||
        r.book?.title?.toLowerCase().includes(q) ||
        r.book?.author?.name?.toLowerCase().includes(q) ||
        r.book?.category?.name?.toLowerCase().includes(q)
    );
  }, [reviews, search]);

  if (!isAuthenticated) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">
          Silakan login untuk melihat ulasan Anda.
        </p>
        <Button className="mt-4 rounded-full" asChild>
          <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <h1 className="font-sans text-2xl font-bold leading-10 text-foreground">
        Reviews
      </h1>

      <div className="relative mt-6">
        <SearchIcon
          className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          placeholder="Search Reviews"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-12 rounded-xl pl-11 font-sans text-base"
          aria-label="Search Reviews"
        />
      </div>

      <div className="mt-6 space-y-6">
        {reviewsQuery.isLoading ? (
          <ReviewsSkeleton />
        ) : filteredReviews.length === 0 ? (
          <div className="rounded-xl border border-border bg-muted/30 py-12 text-center font-sans text-muted-foreground">
            {reviews.length === 0
              ? "Belum ada ulasan. Berikan ulasan dari Borrowed List."
              : "Tidak ada hasil untuk pencarian ini."}
            <Button variant="outline" className="mt-4 rounded-full" asChild>
              <Link href="/profile/borrowed">Ke Borrowed List</Link>
            </Button>
          </div>
        ) : (
          filteredReviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))
        )}
      </div>
    </>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const book = review.book;
  const title = book?.title ?? "Unknown Book";
  const authorName = book?.author?.name ?? "Unknown Author";
  const categoryName = book?.category?.name;
  const cover = book?.cover;
  const dateStr = review.createdAt
    ? dayjs(review.createdAt).format("D MMM YYYY")
    : "—";

  return (
    <article className="rounded-xl border border-border bg-card p-4 shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)] sm:p-6">
      <p className="font-sans text-sm font-medium text-muted-foreground">
        {dateStr}
      </p>
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="h-[140px] w-[92px] shrink-0 overflow-hidden rounded-lg bg-muted">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-2xl text-muted-foreground">
              📖
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          {categoryName && (
            <span className="inline-block rounded-full border border-border bg-muted px-3 py-0.5 font-sans text-xs font-medium text-foreground">
              {categoryName}
            </span>
          )}
          <h3 className="mt-2 font-sans text-lg font-semibold text-foreground">
            {title}
          </h3>
          <p className="font-sans text-sm text-muted-foreground">
            {authorName}
          </p>
          <div className="mt-2 flex items-center gap-1" aria-label={`Rating: ${review.rating} of 5`}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={`size-5 shrink-0 ${
                  i <= review.rating
                    ? "fill-amber-400 text-amber-400"
                    : "fill-muted text-muted"
                }`}
                aria-hidden
              />
            ))}
          </div>
          {review.comment && (
            <p className="mt-3 font-sans text-sm text-foreground">
              {review.comment}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

function ReviewsSkeleton() {
  return (
    <div className="space-y-6">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-xl border border-border bg-card p-4 shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)] sm:p-6"
        >
          <Skeleton className="h-4 w-24" />
          <div className="mt-4 flex flex-col gap-4 sm:flex-row">
            <Skeleton className="h-[140px] w-[92px] shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-6 w-full max-w-[200px]" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-2 h-4 w-full max-w-[120px]" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
