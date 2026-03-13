'use client';

import { useCallback } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAppSelector } from '@/store';
import { getBooks } from '@/services/book.service';
import { getCategories } from '@/services/category.service';
import { BookCard } from '@/components/books/BookCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Library,
  BookOpen,
  Wallet,
  FlaskConical,
  GraduationCap,
  Heart,
  User,
} from 'lucide-react';
import type { BookListItem, Category } from '@/types/api';

const CATEGORY_PARAM = 'category';

// ——— Mock data fallback when API returns empty ——— Figma order & labels
const MOCK_CATEGORIES: { id: string; name: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'fiction', name: 'Fiction', icon: BookOpen },
  { id: 'non-fiction', name: 'Non-Fiction', icon: BookOpen },
  { id: 'self-improvement', name: 'Self-Improvement', icon: Heart },
  { id: 'finance', name: 'Finance & Business', icon: Wallet },
  { id: 'science', name: 'Science & Technology', icon: FlaskConical },
  { id: 'education', name: 'Education', icon: GraduationCap },
];

function createMockBook(overrides: Partial<BookListItem> = {}): BookListItem {
  return {
    id: overrides.id ?? `mock-${Math.random().toString(36).slice(2, 9)}`,
    title: overrides.title ?? 'Book Title',
    author: overrides.author ?? { id: 'a1', name: 'Author Name' },
    category: overrides.category ?? { id: 'c1', name: 'Fiction' },
    cover: overrides.cover,
    rating: overrides.rating ?? 4.5,
    reviewCount: overrides.reviewCount ?? 12,
    ...overrides,
  };
}

const MOCK_BOOKS: BookListItem[] = [
  createMockBook({ id: 'mock-1', title: 'The Great Journey', author: { id: 'a1', name: 'Jane Doe' }, category: { id: 'c1', name: 'Fiction' }, rating: 4.9 }),
  createMockBook({ id: 'mock-2', title: 'Finance for Beginners', author: { id: 'a2', name: 'John Smith' }, category: { id: 'c2', name: 'Finance' }, rating: 4.7 }),
  createMockBook({ id: 'mock-3', title: 'Science Today', author: { id: 'a3', name: 'Alan Lee' }, category: { id: 'c3', name: 'Science' }, rating: 4.8 }),
  createMockBook({ id: 'mock-4', title: 'Mindset Matters', author: { id: 'a4', name: 'Maria Garcia' }, category: { id: 'c4', name: 'Self-Improvement' }, rating: 4.6 }),
  createMockBook({ id: 'mock-5', title: 'Learning to Code', author: { id: 'a5', name: 'Alex Kim' }, category: { id: 'c5', name: 'Education' }, rating: 4.9 }),
];

const MOCK_AUTHORS = [
  { id: 'ma1', name: 'Jane Doe', bookCount: 5 },
  { id: 'ma2', name: 'John Smith', bookCount: 3 },
  { id: 'ma3', name: 'Alan Lee', bookCount: 7 },
];

// ——— Category chip: 1:1 Figma + active state (border/background) ———
function CategoryChip({
  label,
  isSelected,
  onClick,
  icon: Icon = BookOpen,
}: {
  label: string;
  isSelected: boolean;
  onClick: () => void;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      className={`flex-1 self-stretch min-w-0 shrink-0 inline-flex flex-col justify-center items-start gap-3 rounded-2xl p-3 shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)] transition-colors hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 sm:min-w-[140px] ${
        isSelected
          ? 'border-2 border-primary bg-primary/5 ring-2 ring-primary ring-offset-2'
          : 'border-2 border-transparent bg-white'
      }`}
    >
      <div
        className={`self-stretch inline-flex justify-center items-center gap-1.5 rounded-xl p-1.5 ${isSelected ? 'bg-primary' : 'bg-[#DFEBFF]'}`}
      >
        <div className="relative size-12">
          <Icon
            className={`absolute left-0 top-0 size-12 shrink-0 ${isSelected ? 'text-primary-foreground' : 'text-foreground'}`}
            aria-hidden
          />
        </div>
      </div>
      <div className="self-stretch justify-start font-sans text-base font-semibold leading-8 text-foreground">
        {label}
      </div>
    </button>
  );
}

export default function MainPage() {
  const router = useRouter();
  const reduxSearch = useAppSelector((s) => s.ui.searchQuery);

  const booksQuery = useQuery({
    queryKey: ['books', 'home', reduxSearch],
    queryFn: () =>
      getBooks({
        search: reduxSearch || undefined,
      }),
  });

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const handleCategorySelect = useCallback(
    (categoryId: string) => () => {
      router.push(`/books?${CATEGORY_PARAM}=${encodeURIComponent(categoryId)}`);
    },
    [router]
  );

  const { data, isLoading, isError, error } = booksQuery;
  const apiCategories: Category[] = Array.isArray(categoriesQuery.data)
    ? categoriesQuery.data
    : [];
  const categoriesToShow =
    apiCategories.length > 0
      ? apiCategories.map((c) => ({ id: c.id, name: c.name, icon: BookOpen }))
      : MOCK_CATEGORIES;

  const bookList = data && Array.isArray(data.data) ? data.data : [];
  const totalBooks = data && typeof data.total === "number" ? data.total : 0;
  const displayBooks = bookList.length > 0 ? bookList : MOCK_BOOKS;

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* ——— Hero: Welcome to Booky (colors from globals.css) ——— */}
        <section className="mb-14 sm:mb-16">
          <div
            className="relative flex min-h-[300px] flex-col items-center justify-center overflow-hidden rounded-3xl px-6 py-14 text-center shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)] sm:min-h-[360px] sm:py-16"
            style={{
              background: 'linear-gradient(to bottom right, var(--banner-start), var(--banner-mid), var(--banner-end))',
            }}
          >
            <div className="relative z-10">
              <p className="font-display text-4xl font-extrabold tracking-tight text-primary-foreground/95 sm:text-5xl md:text-6xl">
                Welcome to
              </p>
              <p className="font-display mt-1 text-5xl font-extrabold tracking-tight text-primary-foreground sm:text-6xl md:text-7xl">
                Booky
              </p>
              <p className="mx-auto mt-4 max-w-md text-base font-medium text-primary-foreground/90 sm:text-lg">
                Temukan buku favorit dan pinjam dengan mudah
              </p>
            </div>
            <div className="absolute right-6 top-1/2 size-28 -translate-y-1/2 opacity-20 pointer-events-none sm:size-36">
              <Image
                src="/next.svg"
                alt=""
                fill
                className="object-contain invert"
                aria-hidden
              />
            </div>
            <div className="absolute bottom-10 left-6 size-24 opacity-20 pointer-events-none sm:size-32">
              <Library className="size-full text-primary-foreground" />
            </div>
          </div>
        </section>

        {/* ——— Categories — Figma: self-stretch inline-flex justify-start items-center gap-4 ——— */}
        <section className="mb-10 w-full">
          <div className="self-stretch inline-flex w-full justify-start items-center gap-4 overflow-x-auto pb-2 scrollbar-thin">
            {categoriesToShow.map((cat) => (
              <CategoryChip
                key={cat.id}
                label={cat.name}
                isSelected={false}
                onClick={handleCategorySelect(cat.id)}
                icon={cat.icon}
              />
            ))}
          </div>
        </section>

        {/* ——— Section: Recommendation ——— */}
        <h2 className="font-display mb-6 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Recommendation
        </h2>

        {/* ——— Book grid (API or mock) ——— */}
        {isLoading && (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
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

        {!isLoading && isError && (
          <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-center text-destructive">
            {error instanceof Error
              ? error.message
              : 'Gagal memuat daftar buku.'}
          </div>
        )}

        {!isLoading && !isError && (
          <>
            {bookList.length === 0 && (
              <p className="mb-5 text-sm text-muted-foreground">
                Menampilkan rekomendasi contoh (API kosong).
              </p>
            )}
            {bookList.length > 0 && (
              <p className="mb-5 text-sm text-muted-foreground">
                Menampilkan {bookList.length} dari {totalBooks} buku
              </p>
            )}
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {displayBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
            <div className="mt-10 flex justify-center">
              <Button variant="outline" size="lg" className="rounded-full mx-auto">
                Load More
              </Button>
            </div>
          </>
        )}

        {/* ——— Section: Popular Authors ——— */}
        <h2 className="font-display mt-16 mb-6 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Popular Authors
        </h2>
        <section className="flex gap-5 overflow-x-auto pb-3 scrollbar-thin">
          {MOCK_AUTHORS.map((author) => (
            <div
              key={author.id}
              className="flex shrink-0 items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)] min-w-[280px] transition-shadow hover:shadow-lg"
            >
              <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-accent">
                <User className="size-8 text-muted-foreground" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-foreground truncate">
                  {author.name}
                </p>
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <BookOpen className="size-4 shrink-0" />
                  {author.bookCount} books
                </p>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
