"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/profile", label: "Profile" },
  { href: "/profile/borrowed", label: "Borrowed List" },
  { href: "/profile/reviews", label: "Reviews" },
] as const;

export function ProfileTabNav() {
  const pathname = usePathname();

  return (
    <nav
      className="flex justify-start items-center gap-1 border-b border-border pb-0"
      aria-label="Profile sections"
    >
      {TABS.map((tab) => {
        const isActive =
          tab.href === "/profile"
            ? pathname === "/profile"
            : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "rounded-t-lg border border-b-0 border-transparent px-5 py-3 text-sm font-medium transition-colors",
              isActive
                ? "border-border bg-white text-foreground -mb-px"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            )}
            aria-current={isActive ? "page" : undefined}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
