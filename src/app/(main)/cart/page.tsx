"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "@/store";
import { getCartItems } from "@/services/cart.service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { CartItem as CartItemType } from "@/types/api";

const CART_QUERY_KEY = ["cart"];

export default function CartPage() {
  const router = useRouter();
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const cartQuery = useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: getCartItems,
    enabled: isAuthenticated,
  });

  const items = useMemo(
    () => (cartQuery.data ?? []) as CartItemType[],
    [cartQuery.data]
  );
  const allIds = useMemo(() => items.map((i) => i.id), [items]);
  const selectAllChecked =
    items.length > 0 && selectedIds.size === items.length;
  const selectAllIndeterminate =
    selectedIds.size > 0 && selectedIds.size < items.length;

  const handleSelectAll = useCallback(
    (checked: boolean | "indeterminate") => {
      if (checked === true) {
        setSelectedIds(new Set(allIds));
      } else {
        setSelectedIds(new Set());
      }
    },
    [allIds]
  );

  const handleToggleItem = useCallback((itemId: string, checked: boolean | "indeterminate") => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked === true) next.add(itemId);
      else next.delete(itemId);
      return next;
    });
  }, []);

  const handleBorrowBook = useCallback(() => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    router.push(`/checkout?ids=${ids.join(",")}`);
  }, [router, selectedIds]);

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center">
        <p className="text-muted-foreground">Silakan login untuk melihat keranjang.</p>
        <Button className="mt-4 rounded-full" asChild>
          <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  if (cartQuery.isLoading) {
    return <CartSkeleton />;
  }

  if (cartQuery.isError) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center">
        <p className="text-destructive">Gagal memuat keranjang.</p>
        <Button variant="outline" className="mt-4 rounded-full" asChild>
          <Link href="/">Kembali</Link>
        </Button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-20 text-center">
        <p className="text-lg font-medium text-foreground">Your cart is empty</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Tambahkan buku dari katalog untuk meminjam.
        </p>
        <Button className="mt-6 rounded-full" size="lg" asChild>
          <Link href="/">Find Books</Link>
        </Button>
      </div>
    );
  }

  const selectedCount = selectedIds.size;

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
          {/* Left: My Cart + list */}
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
              My Cart
            </h1>

            <div className="mt-6 flex items-center gap-3">
              <Checkbox
                id="select-all"
                aria-label="Select all"
                checked={selectAllIndeterminate ? "indeterminate" : selectAllChecked}
                onCheckedChange={handleSelectAll}
                className="size-5"
              />
              <label
                htmlFor="select-all"
                className="cursor-pointer text-base font-medium text-foreground leading-8"
              >
                Select All
              </label>
            </div>

            <ul className="mt-6 list-none space-y-0 p-0">
              {items.map((item, index) => (
                <li key={item.id}>
                  {index > 0 && <Separator className="my-6" />}
                  <CartRow
                    item={item}
                    selected={selectedIds.has(item.id)}
                    onToggle={(checked) => handleToggleItem(item.id, checked)}
                  />
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Sticky Loan Summary */}
          <aside className="w-full lg:w-[318px] lg:shrink-0">
            <div className="sticky top-24 rounded-2xl border border-border bg-card p-5 shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)]">
              <h2 className="text-xl font-bold text-foreground">
                Loan Summary
              </h2>
              <div className="mt-6 flex items-center justify-between">
                <span className="text-base font-medium text-foreground">
                  Total Book
                </span>
                <span className="text-base font-semibold text-foreground">
                  {selectedCount} {selectedCount === 1 ? "Item" : "Items"}
                </span>
              </div>
              <Button
                size="lg"
                className="mt-6 w-full rounded-full bg-primary font-sans text-base font-bold text-primary-foreground"
                onClick={handleBorrowBook}
                disabled={selectedCount === 0}
              >
                Borrow Book
              </Button>
              {selectedCount === 0 && (
                <p className="mt-2 text-center text-sm text-muted-foreground">
                  Pilih minimal satu buku untuk melanjutkan ke Checkout.
                </p>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

// ——— Cart row: checkbox, cover, badge, title, author ———
function CartRow({
  item,
  selected,
  onToggle,
}: {
  item: CartItemType;
  selected: boolean;
  onToggle: (checked: boolean | "indeterminate") => void;
}) {
  const book = item.book;
  const title = book?.title ?? "Unknown Book";
  const authorName = book?.author?.name ?? "Unknown Author";
  const categoryName = book?.category?.name;
  const cover = book?.cover;

  return (
    <div className="flex items-center gap-4 py-4">
      <Checkbox
        id={`cart-${item.id}`}
        aria-label={`Select ${title}`}
        checked={selected}
        onCheckedChange={onToggle}
        className="size-5 shrink-0"
      />
      <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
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
          <Badge
            variant="secondary"
            className="mb-1 w-fit bg-[#DFEBFF] text-foreground text-xs"
          >
            {categoryName}
          </Badge>
        )}
        <h3 className="font-semibold text-foreground truncate">{title}</h3>
        <p className="text-sm text-muted-foreground truncate">{authorName}</p>
      </div>
    </div>
  );
}

function CartSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-9 w-32" />
      <div className="mt-6 flex items-center gap-3">
        <Skeleton className="size-5 rounded" />
        <Skeleton className="h-6 w-24" />
      </div>
      <div className="mt-6 space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4 py-4">
            <Skeleton className="size-5 shrink-0 rounded" />
            <Skeleton className="h-24 w-16 shrink-0 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-5 w-full max-w-[200px]" />
              <Skeleton className="h-4 w-28" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
