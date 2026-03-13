'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAppDispatch, useAppSelector } from '@/store';
import { setSearchQuery } from '@/store/slices/uiSlice';
import { logout } from '@/store/slices/authSlice';
import { clearAuthCookie } from '@/lib/auth-cookie';
import { getCartItems } from '@/services/cart.service';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SearchIcon,
  MenuIcon,
  XIcon,
  BellIcon,
  UserIcon,
  BookOpenIcon,
  LogOutIcon,
  ShoppingCartIcon,
  ChevronDownIcon,
  StarIcon,
} from 'lucide-react';

const SEARCH_DEBOUNCE_MS = 400;

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function Navbar() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const user = useAppSelector((s) => s.auth.user);
  const reduxSearch = useAppSelector((s) => s.ui.searchQuery);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(reduxSearch);

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: getCartItems,
    enabled: isAuthenticated,
  });
  const cartCount = cartQuery.data?.length ?? 0;

  useEffect(() => {
    setSearchInput(reduxSearch);
  }, [reduxSearch]);

  useEffect(() => {
    const t = setTimeout(() => {
      dispatch(setSearchQuery(searchInput));
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [searchInput, dispatch]);

  const closeMobile = () => setMobileOpen(false);

  function handleLogout() {
    clearAuthCookie();
    dispatch(logout());
    router.push('/');
  }

  return (
    <header
      className="sticky top-0 z-50 flex h-20 items-center justify-between bg-white px-4 shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)] md:px-28"
      role="banner"
    >
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between">
        {/* Logo + Booky — Figma: Before Login */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          aria-label="Booky - Beranda"
        >
          <div className="relative size-10 overflow-hidden rounded-lg bg-primary">
            <div className="absolute left-0 top-0 size-10 bg-primary" aria-hidden />
            <span className="relative flex size-full items-center justify-center font-sans font-bold text-primary-foreground text-lg">
              B
            </span>
          </div>
          <span className="font-sans text-3xl font-bold leading-10 text-foreground">
            Booky
          </span>
        </Link>

        {/* Desktop: tengah — kosong (before login) atau Search (after login) */}
        <div className="hidden flex-1 justify-center px-4 md:flex">
          {isAuthenticated && (
            <div className="relative w-full max-w-[500px]">
              <SearchIcon
                className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                type="search"
                placeholder="Cari buku..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="h-11 rounded-full border-input pl-11 pr-4 text-sm placeholder:text-muted-foreground"
                aria-label="Cari buku"
              />
            </div>
          )}
        </div>

        {/* Desktop: kanan — Figma: justify-end items-center gap-4 */}
        <div className="hidden items-center justify-end gap-4 md:flex">
          {!isAuthenticated ? (
            <>
              <Button
                variant="outline"
                size="default"
                className="h-12 w-40 rounded-[100px] border border-[#D5D7DA] bg-transparent p-2 font-sans text-base font-bold leading-8 text-foreground"
                asChild
              >
                <Link
                  href="/login"
                  className="inline-flex h-full w-full items-center justify-center gap-2"
                >
                  Login
                </Link>
              </Button>
              <Button
                variant="default"
                size="default"
                className="h-12 w-40 rounded-[100px] bg-primary p-2 font-sans text-base font-bold leading-8 text-primary-foreground"
                asChild
              >
                <Link
                  href="/register"
                  className="inline-flex h-full w-full items-center justify-center gap-2"
                >
                  Register
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="size-9 rounded-full relative"
                aria-label="Notifikasi"
                asChild
              >
                <Link href="/notifications">
                  <BellIcon className="size-5" />
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-9 rounded-full relative"
                aria-label={`Keranjang${cartCount > 0 ? `, ${cartCount} item` : ''}`}
                asChild
              >
                <Link href="/cart">
                  <ShoppingCartIcon className="size-5" />
                  {cartCount > 0 && (
                    <span
                      className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground"
                      aria-hidden
                    >
                      {cartCount > 99 ? '99+' : cartCount}
                    </span>
                  )}
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-lg py-1.5 pl-1 pr-2 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    aria-label="Menu profil"
                  >
                    <Avatar className="size-10 shrink-0">
                      {user?.photo ? (
                        <AvatarImage src={user.photo} alt={user.name} />
                      ) : null}
                      <AvatarFallback className="bg-primary/10 font-semibold text-primary text-sm">
                        {user?.name ? getInitials(user.name) : 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="max-w-[140px] truncate text-left font-semibold text-foreground text-base">
                      {user?.name ?? 'User'}
                    </span>
                    <ChevronDownIcon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="min-w-[184px] rounded-lg px-2 py-2"
                >
                  <DropdownMenuItem asChild>
                    <Link
                      href="/profile"
                      className="flex cursor-pointer items-center gap-2 hover:bg-accent"
                    >
                      <UserIcon className="size-4 shrink-0" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      href="/profile/borrowed"
                      className="flex cursor-pointer items-center gap-2 hover:bg-accent"
                    >
                      <BookOpenIcon className="size-4 shrink-0" />
                      Borrowed List
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      href="/profile/reviews"
                      className="flex cursor-pointer items-center gap-2 hover:bg-accent"
                    >
                      <StarIcon className="size-4 shrink-0" />
                      Reviews
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={(e) => {
                      e.preventDefault();
                      handleLogout();
                    }}
                    className="cursor-pointer text-red-500 hover:bg-accent hover:text-red-600 focus:bg-destructive/10 focus:text-destructive"
                  >
                    <LogOutIcon className="size-4 shrink-0" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>

        {/* Mobile: burger */}
        <Button
          variant="ghost"
          size="icon"
          className="size-10 shrink-0 rounded-lg md:hidden"
          aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? (
            <XIcon className="size-6" />
          ) : (
            <MenuIcon className="size-6" />
          )}
        </Button>
      </div>

      {/* Mobile menu overlay + panel */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            aria-hidden
            onClick={closeMobile}
          />
          <aside
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[320px] flex-col gap-6 border-l border-border bg-background p-6 shadow-xl md:hidden"
            role="dialog"
            aria-label="Menu navigasi"
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <span className="font-semibold text-foreground">Menu</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Tutup menu"
                onClick={closeMobile}
              >
                <XIcon className="size-5" />
              </Button>
            </div>

            {!isAuthenticated ? (
              <div className="flex flex-col gap-3">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full rounded-full"
                  asChild
                >
                  <Link href="/login" onClick={closeMobile}>
                    Login
                  </Link>
                </Button>
                <Button
                  variant="default"
                  size="lg"
                  className="w-full rounded-full bg-primary"
                  asChild
                >
                  <Link href="/register" onClick={closeMobile}>
                    Register
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="space-y-2">
                  <label className="font-medium text-muted-foreground text-sm">
                    Cari buku
                  </label>
                  <div className="relative">
                    <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="Cari buku..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      className="h-10 rounded-full pl-9"
                      aria-label="Cari buku"
                    />
                  </div>
                </div>
                <Link
                  href="/notifications"
                  onClick={closeMobile}
                  className="flex items-center gap-3 rounded-lg py-2 text-foreground"
                >
                  <BellIcon className="size-5 text-muted-foreground" />
                  <span>Notifikasi</span>
                </Link>
                <Link
                  href="/cart"
                  onClick={closeMobile}
                  className="flex items-center gap-3 rounded-lg py-2 text-foreground"
                >
                  <span className="relative">
                    <ShoppingCartIcon className="size-5 text-muted-foreground" />
                    {cartCount > 0 && (
                      <span className="absolute -right-2 -top-2 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                        {cartCount > 99 ? '99+' : cartCount}
                      </span>
                    )}
                  </span>
                  <span>My Cart{cartCount > 0 ? ` (${cartCount})` : ''}</span>
                </Link>
                <Link
                  href="/profile"
                  onClick={closeMobile}
                  className="flex items-center gap-3 rounded-lg py-2"
                >
                  <Avatar size="sm" className="size-8">
                    {user?.photo ? (
                      <AvatarImage src={user.photo} alt={user.name} />
                    ) : null}
                    <AvatarFallback className="bg-primary/10 font-semibold text-primary text-xs">
                      {user?.name ? getInitials(user.name) : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium text-foreground">
                    {user?.name ?? 'Profil'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    closeMobile();
                    handleLogout();
                  }}
                  className="flex items-center gap-3 rounded-lg py-2 text-left font-medium text-destructive"
                >
                  <LogOutIcon className="size-5" />
                  Logout
                </button>
              </div>
            )}
          </aside>
        </>
      )}
    </header>
  );
}
