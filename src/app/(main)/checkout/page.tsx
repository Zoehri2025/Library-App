"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAppSelector } from "@/store";
import { getCartItems, borrowFromCart } from "@/services/cart.service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import dayjs from "dayjs";
import type { CartItem as CartItemType } from "@/types/api";

const CART_QUERY_KEY = ["cart"];
const LOANS_QUERY_KEY = ["loans", "my"];
const DURATION_OPTIONS = [3, 5, 10] as const;
type DurationDays = (typeof DURATION_OPTIONS)[number];

function parseIdsFromSearch(search: string | null): string[] {
  if (!search || typeof search !== "string") return [];
  const value = new URLSearchParams(search).get("ids");
  if (!value) return [];
  return value.split(",").map((id) => id.trim()).filter(Boolean);
}

function formatReturnDateDisplay(borrowDate: string, days: number): string {
  const returnDate = dayjs(borrowDate).add(days, "day");
  return returnDate.format("D MMMM YYYY");
}

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const user = useAppSelector((s) => s.auth.user);
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);

  const idsFromUrl = useMemo(
    () => parseIdsFromSearch(searchParams.toString()),
    [searchParams]
  );

  const [borrowDate, setBorrowDate] = useState(() =>
    dayjs().format("YYYY-MM-DD")
  );
  const [durationDays, setDurationDays] = useState<DurationDays>(5);
  const [agreeReturn, setAgreeReturn] = useState(false);
  const [agreePolicy, setAgreePolicy] = useState(false);

  const cartQuery = useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: getCartItems,
    enabled: isAuthenticated && idsFromUrl.length > 0,
  });

  const borrowMutation = useMutation({
    mutationFn: (payload: {
      itemIds: string[];
      borrowDate: string;
      durationDays: DurationDays;
    }) =>
      borrowFromCart({
        itemIds: payload.itemIds,
        borrowDate: payload.borrowDate,
        durationDays: payload.durationDays,
      }),
    onSuccess: (_data, variables) => {
      toast.success("Peminjaman berhasil. Silakan cek My Loans.");
      queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: LOANS_QUERY_KEY });
      const dueDate = dayjs(variables.borrowDate)
        .add(variables.durationDays, "day")
        .format("YYYY-MM-DD");
      router.push(`/borrow-success?dueDate=${encodeURIComponent(dueDate)}`);
    },
    onError: () => {
      toast.error("Gagal memproses peminjaman. Coba lagi.");
    },
  });

  const allItems: CartItemType[] = cartQuery.data ?? [];
  const selectedItems = useMemo(
    () => allItems.filter((item) => idsFromUrl.includes(item.id)),
    [allItems, idsFromUrl]
  );

  const returnDateDisplay = useMemo(
    () => formatReturnDateDisplay(borrowDate, durationDays),
    [borrowDate, durationDays]
  );

  const canSubmit = agreeReturn && agreePolicy && selectedItems.length > 0;

  const handleSubmit = useCallback(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (selectedItems.length === 0) {
      toast.error("Tidak ada buku untuk dipinjam.");
      return;
    }
    if (!agreeReturn || !agreePolicy) {
      toast.error("Centang kedua persetujuan.");
      return;
    }
    const itemIds = selectedItems.map((i) => i.id);
    borrowMutation.mutate({
      itemIds,
      borrowDate,
      durationDays,
    });
  }, [
    isAuthenticated,
    router,
    selectedItems,
    agreeReturn,
    agreePolicy,
    borrowDate,
    durationDays,
    borrowMutation,
  ]);

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-muted-foreground">Silakan login untuk checkout.</p>
        <Button className="mt-4 rounded-full" asChild>
          <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  if (idsFromUrl.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-muted-foreground">
          Tidak ada item dipilih. Gunakan parameter <code className="rounded bg-muted px-1">ids</code> di URL (misal: /checkout?ids=1,2).
        </p>
        <Button className="mt-4 rounded-full" variant="outline" asChild>
          <Link href="/cart">Ke Keranjang</Link>
        </Button>
      </div>
    );
  }

  if (cartQuery.isLoading) {
    return <CheckoutSkeleton />;
  }

  if (cartQuery.isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-destructive">Gagal memuat data keranjang.</p>
        <Button className="mt-4 rounded-full" variant="outline" asChild>
          <Link href="/cart">Ke Keranjang</Link>
        </Button>
      </div>
    );
  }

  if (selectedItems.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-muted-foreground">
          Item yang dipilih tidak ditemukan di keranjang atau sudah tidak tersedia.
        </p>
        <Button className="mt-4 rounded-full" variant="outline" asChild>
          <Link href="/cart">Ke Keranjang</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          Checkout
        </h1>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          {/* Left: User Information + Book List */}
          <div className="flex flex-col gap-8">
            <Card className="rounded-2xl border border-border shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)]">
              <CardHeader>
                <CardTitle className="text-xl">User Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between gap-4 text-base">
                  <span className="text-muted-foreground">Name</span>
                  <span className="font-medium text-foreground">
                    {user?.name ?? "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-4 text-base">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium text-foreground truncate">
                    {user?.email ?? "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-4 text-base">
                  <span className="text-muted-foreground">Nomor Handphone</span>
                  <span className="font-medium text-foreground">
                    {user?.phone ?? "—"}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Separator className="bg-border" />

            <Card className="rounded-2xl border border-border shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)]">
              <CardHeader>
                <CardTitle className="text-xl">Book List</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-6">
                  {selectedItems.map((item) => (
                    <li key={item.id}>
                      <CheckoutBookRow item={item} />
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Right: Complete Your Borrow Request */}
          <div>
            <Card className="rounded-2xl border border-border p-5 shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)]">
              <CardHeader className="px-0 pt-0">
                <CardTitle className="text-xl">
                  Complete Your Borrow Request
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 px-0">
                <div className="space-y-2">
                  <Label htmlFor="borrow-date">Borrow Date</Label>
                  <Input
                    id="borrow-date"
                    type="date"
                    value={borrowDate}
                    onChange={(e) => setBorrowDate(e.target.value)}
                    className="h-12 rounded-xl"
                  />
                </div>

                <div className="space-y-3">
                  <Label>Borrow Duration</Label>
                  <RadioGroup
                    value={String(durationDays)}
                    onValueChange={(v) =>
                      setDurationDays(Number(v) as DurationDays)
                    }
                    className="flex flex-col gap-3"
                  >
                    {DURATION_OPTIONS.map((d) => (
                      <div
                        key={d}
                        className="flex items-center gap-3 space-x-2"
                      >
                        <RadioGroupItem value={String(d)} id={`duration-${d}`} />
                        <Label
                          htmlFor={`duration-${d}`}
                          className="cursor-pointer font-normal"
                        >
                          {d} Days
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <p className="font-medium text-foreground">Return Date</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Please return the book(s) no later than{" "}
                    <span className="font-medium text-foreground">
                      {returnDateDisplay}
                    </span>
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="agree-return"
                      checked={agreeReturn}
                      onCheckedChange={(c) => setAgreeReturn(c === true)}
                      className="mt-0.5"
                    />
                    <Label
                      htmlFor="agree-return"
                      className="cursor-pointer font-normal leading-tight"
                    >
                      I agree to return the book(s) before the due date.
                    </Label>
                  </div>
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="agree-policy"
                      checked={agreePolicy}
                      onCheckedChange={(c) => setAgreePolicy(c === true)}
                      className="mt-0.5"
                    />
                    <Label
                      htmlFor="agree-policy"
                      className="cursor-pointer font-normal leading-tight"
                    >
                      I accept the library borrowing policy.
                    </Label>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full rounded-full"
                  onClick={handleSubmit}
                  disabled={!canSubmit || borrowMutation.isPending}
                >
                  {borrowMutation.isPending
                    ? "Memproses..."
                    : "Confirm & Borrow"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function CheckoutBookRow({ item }: { item: CartItemType }) {
  const book = item.book;
  const title = book?.title ?? "Unknown Book";
  const authorName = book?.author?.name ?? "Unknown Author";
  const categoryName = book?.category?.name;
  const cover = book?.cover;

  return (
    <div className="flex gap-4">
      <div className="h-[138px] w-[92px] shrink-0 overflow-hidden rounded-lg bg-muted">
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
        <h3 className="font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{authorName}</p>
      </div>
    </div>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-9 w-32" />
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
        <Skeleton className="h-[420px] rounded-2xl" />
      </div>
    </div>
  );
}
