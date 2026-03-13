"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "@/store";
import { getMyLoans } from "@/services/loan.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { GiveReviewModal } from "@/components/profile/GiveReviewModal";
import { SearchIcon, MessageSquare } from "lucide-react";
import dayjs from "dayjs";
import type { Loan, LoanStatus } from "@/types/api";

const LOANS_QUERY_KEY = ["loans", "my"];
const FILTER_OPTIONS: { value: "ALL" | "ACTIVE" | "RETURNED" | "OVERDUE"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "RETURNED", label: "Returned" },
  { value: "OVERDUE", label: "Overdue" },
];

type StatusFilter = "ALL" | "ACTIVE" | "RETURNED" | "OVERDUE";

/** Frontend filter: apply status filter to full loan list (API returns all, we filter client-side). */
function filterLoansByStatus(loans: Loan[], filter: StatusFilter): Loan[] {
  const today = dayjs().startOf("day");
  switch (filter) {
    case "ACTIVE":
      return loans.filter((loan) => loan.status === "BORROWED" && !dayjs(loan.dueAt).isBefore(today));
    case "RETURNED":
      return loans.filter((loan) => loan.status === "RETURNED");
    case "OVERDUE":
      return loans.filter(
        (loan) =>
          loan.status === "BORROWED" && dayjs(loan.dueAt).isBefore(today)
      );
    default:
      return loans;
  }
}

function statusColor(status: LoanStatus): string {
  switch (status) {
    case "BORROWED":
      return "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-400";
    case "RETURNED":
      return "bg-blue-500/15 text-blue-700 border-blue-500/30 dark:text-blue-400";
    case "OVERDUE":
      return "bg-red-500/15 text-red-700 border-red-500/30 dark:text-red-400";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

function statusLabel(status: LoanStatus): string {
  switch (status) {
    case "BORROWED":
      return "Active";
    case "RETURNED":
      return "Returned";
    case "OVERDUE":
      return "Overdue";
    default:
      return status;
  }
}

export default function BorrowedListPage() {
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "RETURNED" | "OVERDUE">("ALL");
  const [reviewModal, setReviewModal] = useState<{
    bookId: string;
    bookTitle?: string;
  } | null>(null);

  // Always fetch all loans (no status param); filter by status + search on the frontend
  const loansQuery = useQuery({
    queryKey: [...LOANS_QUERY_KEY, search],
    queryFn: () =>
      getMyLoans({
        search: search.trim() || undefined,
      }),
    enabled: isAuthenticated,
  });

  const allLoans = useMemo(
    () => (loansQuery.data?.data ?? []) as Loan[],
    [loansQuery.data?.data]
  );

  const filteredByStatus = useMemo(
    () => filterLoansByStatus(allLoans, statusFilter),
    [allLoans, statusFilter]
  );

  const filteredData = useMemo(() => {
    if (!search.trim()) return filteredByStatus;
    const q = search.trim().toLowerCase();
    return filteredByStatus.filter(
      (loan) =>
        loan.book?.title?.toLowerCase().includes(q) ||
        loan.book?.author?.name?.toLowerCase().includes(q)
    );
  }, [filteredByStatus, search]);

  useEffect(() => {
    if (typeof window === "undefined" || process.env.NODE_ENV === "test") return;
    console.log("Current Filter:", statusFilter);
    console.log("Filtered Data:", filteredData);
  }, [statusFilter, filteredData]);

  if (!isAuthenticated) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">Silakan login untuk melihat daftar pinjaman.</p>
        <Button className="mt-4 rounded-full" asChild>
          <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <h1 className="font-sans text-2xl font-bold leading-10 text-foreground">
        Borrowed List
      </h1>

      <div className="relative mt-6">
        <SearchIcon
          className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          placeholder="Cari judul atau penulis..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-11 rounded-xl pl-10"
          aria-label="Cari pinjaman"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setStatusFilter(opt.value)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              statusFilter === opt.value
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="mt-8 space-y-4">
        {loansQuery.isLoading ? (
          <LoansSkeleton />
        ) : filteredData.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
            {allLoans.length === 0
              ? "Belum ada buku yang dipinjam."
              : "Tidak ada hasil untuk pencarian ini."}
          </div>
        ) : (
          filteredData.map((loan) => (
            <LoanCard
              key={loan.id}
              loan={loan}
              onGiveReview={() =>
                setReviewModal({
                  bookId: loan.bookId,
                  bookTitle: loan.book?.title,
                })
              }
            />
          ))
        )}
      </div>

      {reviewModal && (
        <GiveReviewModal
          open={!!reviewModal}
          onOpenChange={(open) => !open && setReviewModal(null)}
          bookId={reviewModal.bookId}
          bookTitle={reviewModal.bookTitle}
        />
      )}
    </>
  );
}

function LoanCard({
  loan,
  onGiveReview,
}: {
  loan: Loan;
  onGiveReview: () => void;
}) {
  const book = loan.book;
  const title = book?.title ?? "Unknown Book";
  const authorName = book?.author?.name ?? "Unknown Author";
  const cover = book?.cover;
  const dueDate = loan.dueAt
    ? dayjs(loan.dueAt).format("D MMM YYYY")
    : "—";
  const duration = loan.durationDays != null ? `${loan.durationDays} days` : "";

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)] sm:flex-row sm:items-center">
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
        <span
          className={`inline-block rounded-full border px-3 py-0.5 text-xs font-semibold ${statusColor(loan.status)}`}
        >
          {statusLabel(loan.status)}
        </span>
        <h3 className="mt-2 font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{authorName}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Due: {dueDate}
          {duration && ` · ${duration}`}
        </p>
      </div>
      <div className="shrink-0">
        <Button
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={onGiveReview}
        >
          <MessageSquare className="mr-2 size-4" />
          Give Review
        </Button>
      </div>
    </div>
  );
}

function LoansSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)] sm:flex-row sm:items-center"
        >
          <Skeleton className="h-[140px] w-[92px] shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-6 w-full max-w-[200px]" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-40" />
          </div>
          <div className="shrink-0">
            <Skeleton className="h-9 w-28 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
