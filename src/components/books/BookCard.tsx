"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import type { Book, BookListItem } from "@/types/api";

interface BookCardProps {
  book: Book | BookListItem;
}

export function BookCard({ book }: BookCardProps) {
  return (
    <Link
      href={`/book/${book.id}`}
      className="block transition-all duration-200 hover:-translate-y-1 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-xl"
    >
      <div className="flex h-full flex-col self-stretch overflow-hidden rounded-xl bg-card shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)] transition-shadow duration-200">
        {/* Cover: Figma — rounded-tl/tr-xl, object-cover */}
        <div className="relative w-full overflow-hidden rounded-tl-xl rounded-tr-xl bg-muted">
          <div className="aspect-3/4 w-full">
            {book.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={book.cover}
                alt={book.title}
                className="h-full w-full self-stretch rounded-tl-xl rounded-tr-xl object-cover object-center"
                style={{ objectFit: "cover" }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-tl-xl rounded-tr-xl text-muted-foreground">
                <span className="text-4xl">📖</span>
              </div>
            )}
          </div>
        </div>
        {/* Content: Figma — p-4, rounded-bl/br-xl, gap-1 */}
        <div className="flex flex-col justify-start gap-1 self-stretch rounded-bl-xl rounded-br-xl p-4">
          <h3 className="line-clamp-2 text-lg font-bold leading-8 text-foreground">
            {book.title}
          </h3>
          <p className="text-base font-medium leading-8 text-muted-foreground">
            {book.author.name}
          </p>
          {book.category?.name && (
            <p className="text-xs font-medium leading-6 text-muted-foreground">
              {book.category.name}
            </p>
          )}
          <div className="inline-flex items-center justify-start gap-0.5 self-stretch">
            {book.rating != null && (
              <>
                <Star
                  className="size-6 shrink-0 fill-amber-500 text-amber-500"
                  aria-hidden
                />
                <span className="text-base font-semibold leading-8 text-foreground">
                  {Number(book.rating).toFixed(1)}
                </span>
              </>
            )}
          </div>
          {book.reviewCount != null && book.reviewCount > 0 && (
            <p className="text-xs text-muted-foreground">
              {book.reviewCount} review{book.reviewCount !== 1 ? "s" : ""}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
