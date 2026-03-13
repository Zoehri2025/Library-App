"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CheckIcon } from "lucide-react";
import dayjs from "dayjs";

export default function BorrowSuccessPage() {
  const searchParams = useSearchParams();
  const dueDateParam = searchParams.get("dueDate");

  const returnDateDisplay = useMemo(() => {
    if (!dueDateParam) return null;
    const parsed = dayjs(dueDateParam, "YYYY-MM-DD", true);
    if (!parsed.isValid()) return dueDateParam;
    return parsed.format("D MMMM YYYY");
  }, [dueDateParam]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12">
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="flex size-[142px] items-center justify-center rounded-full bg-primary/10 text-primary shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)]">
          <CheckIcon className="size-[70px]" strokeWidth={2.5} aria-hidden />
        </div>
        <h1 className="mt-8 font-display text-2xl font-bold text-foreground sm:text-3xl">
          Borrowing Successful!
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Your book has been successfully borrowed.
          {returnDateDisplay ? (
            <> Please return it by {returnDateDisplay}.</>
          ) : (
            " Please check My Loans for return date."
          )}
        </p>
        <Button size="lg" className="mt-8 w-full max-w-[286px] rounded-full" asChild>
          <Link href="/profile/borrowed">See Borrowed List</Link>
        </Button>
      </div>
    </div>
  );
}
