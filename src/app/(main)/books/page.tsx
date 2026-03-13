"use client";

import { useCallback, useMemo } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getBooks } from "@/services/book.service";
import { getCategories } from "@/services/category.service";
import { BookCard } from "@/components/books/BookCard";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Star } from "lucide-react";
import type { BookListItem, Category } from "@/types/api";

const CATEGORY_PARAM = "category";
const MIN_RATING_PARAM = "minRating";
const RATING_OPTIONS = [5, 4, 3, 2, 1] as const;

/** Parse URL: ?category=4,7&minRating=4 → categoryIds and minRating */
function useBooksFilterParams() {
  const searchParams = useSearchParams();
  const categoryIds = useMemo(() => {
    const raw = searchParams.get(CATEGORY_PARAM) ?? "";
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [searchParams]);
  const minRatingParam = searchParams.get(MIN_RATING_PARAM);
  const minRating = useMemo(() => {
    const n = minRatingParam ? parseInt(minRatingParam, 10) : NaN;
    return n >= 1 && n <= 5 ? n : undefined;
  }, [minRatingParam]);
  return { categoryIds, minRating };
}

function updateUrl(
  router: ReturnType<typeof useRouter>,
  pathname: string,
  current: URLSearchParams,
  updates: { categoryIds?: string[]; minRating?: number | null }
) {
  const params = new URLSearchParams(current.toString());
  if (updates.categoryIds !== undefined) {
    if (updates.categoryIds.length > 0) {
      params.set(CATEGORY_PARAM, updates.categoryIds.join(","));
    } else {
      params.delete(CATEGORY_PARAM);
    }
  }
  if (updates.minRating !== undefined) {
    if (updates.minRating == null) params.delete(MIN_RATING_PARAM);
    else params.set(MIN_RATING_PARAM, String(updates.minRating));
  }
  const qs = params.toString();
  router.push(qs ? `${pathname}?${qs}` : pathname);
}

export default function BookListPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { categoryIds, minRating: urlMinRating } = useBooksFilterParams();

  const booksQuery = useQuery({
    queryKey: ["books", "list", categoryIds, urlMinRating],
    queryFn: () =>
      getBooks({
        category: categoryIds.length > 0 ? categoryIds.join(",") : undefined,
        minRating: urlMinRating,
      }),
  });

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const categoriesList: Category[] = Array.isArray(categoriesQuery.data)
    ? categoriesQuery.data
    : [];
  const bookList: BookListItem[] =
    booksQuery.data && Array.isArray(booksQuery.data.data)
      ? booksQuery.data.data
      : [];

  const handleCategoryToggle = useCallback(
    (categoryId: string) => {
      const next = categoryIds.includes(categoryId)
        ? categoryIds.filter((c) => c !== categoryId)
        : [...categoryIds, categoryId];
      updateUrl(router, pathname, searchParams, { categoryIds: next });
    },
    [pathname, router, searchParams, categoryIds]
  );

  const handleRatingToggle = useCallback(
    (rating: number) => {
      const next = urlMinRating === rating ? null : rating;
      updateUrl(router, pathname, searchParams, { minRating: next });
    },
    [pathname, router, searchParams, urlMinRating]
  );

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
          {/* Left: Sticky Sidebar — Filter Section + Rating */}
          <aside className="w-full shrink-0 lg:w-[266px]">
            <div className="sticky top-24 rounded-xl border border-border bg-card p-4 shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)]">
              <h2 className="font-sans text-lg font-semibold text-foreground">
                Filter
              </h2>

              <h3 className="mt-5 font-sans text-base font-semibold text-foreground">
                Categories
              </h3>
              <div className="mt-2 space-y-2">
                {categoriesQuery.isLoading ? (
                  <CategoryFilterSkeleton />
                ) : (
                  categoriesList.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center gap-2"
                    >
                      <Checkbox
                        id={`cat-${cat.id}`}
                        checked={categoryIds.includes(cat.id)}
                        onCheckedChange={() => handleCategoryToggle(cat.id)}
                        className="size-5"
                      />
                      <Label
                        htmlFor={`cat-${cat.id}`}
                        className="cursor-pointer font-sans text-base font-medium text-foreground leading-8"
                      >
                        {cat.name}
                      </Label>
                    </div>
                  ))
                )}
                {!categoriesQuery.isLoading && categoriesList.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No categories available.
                  </p>
                )}
              </div>

              <Separator className="my-6" />

              <h3 className="font-sans text-base font-semibold text-foreground">
                Rating
              </h3>
              <div className="mt-2 space-y-1">
                {RATING_OPTIONS.map((r) => (
                  <div
                    key={r}
                    className="flex items-center gap-2 py-2"
                  >
                    <Checkbox
                      id={`rating-${r}`}
                      checked={urlMinRating === r}
                      onCheckedChange={() => handleRatingToggle(r)}
                      className="size-5"
                    />
                    <Label
                      htmlFor={`rating-${r}`}
                      className="flex cursor-pointer items-center gap-1.5 font-sans text-base font-medium text-foreground"
                    >
                      <span className="flex items-center gap-0.5">
                        {RATING_OPTIONS.slice(0, r).map((i) => (
                          <Star
                            key={i}
                            className="size-5 fill-amber-400 text-amber-400"
                          />
                        ))}
                      </span>
                      <span>{r} star{r !== 1 ? "s" : ""}</span>
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Right: Book List title + Grid (4 cols desktop) */}
          <div className="min-w-0 flex-1">
            <h1 className="font-sans text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Book List
            </h1>

            {booksQuery.isLoading && (
              <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="overflow-hidden rounded-xl border border-border bg-card"
                  >
                    <Skeleton className="aspect-3/4 w-full" />
                    <div className="flex flex-col gap-2 p-4">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="mt-2 h-4 w-16" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!booksQuery.isLoading && booksQuery.isError && (
              <div className="mt-6 rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-center text-destructive">
                Gagal memuat daftar buku.
              </div>
            )}

            {!booksQuery.isLoading && !booksQuery.isError && (
              <>
                {bookList.length > 0 && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Menampilkan {bookList.length} buku
                  </p>
                )}
                {bookList.length === 0 ? (
                  <p className="mt-6 rounded-xl border border-border bg-muted/30 py-12 text-center text-muted-foreground">
                    No books found for the selected filters.
                  </p>
                ) : (
                  <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
                    {bookList.map((book) => (
                      <BookCard key={book.id} book={book} />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function CategoryFilterSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-2">
          <Skeleton className="size-5 shrink-0 rounded" />
          <Skeleton className="h-5 w-full max-w-[180px]" />
        </div>
      ))}
    </div>
  );
}
