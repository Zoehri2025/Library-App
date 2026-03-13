"use client";

import Link from "next/link";
import { useAppSelector } from "@/store";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((s) => s[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ProfilePage() {
  const user = useAppSelector((s) => s.auth.user);
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);

  if (!isAuthenticated) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">Silakan login untuk melihat profil.</p>
        <Button className="mt-4 rounded-full" asChild>
          <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <h1 className="font-sans text-2xl font-bold leading-10 text-foreground">
        Profile
      </h1>
      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start">
        <Avatar className="size-16 shrink-0 rounded-full">
          {user?.photo ? (
            <AvatarImage src={user.photo} alt={user.name} />
          ) : null}
          <AvatarFallback className="rounded-full bg-primary/10 font-sans text-xl font-semibold text-primary">
            {user?.name ? getInitials(user.name) : "U"}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-sans text-base font-medium text-muted-foreground">
              Name
            </span>
            <span className="font-sans text-base font-semibold text-foreground">
              {user?.name ?? "—"}
            </span>
          </div>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-sans text-base font-medium text-muted-foreground">
              Email
            </span>
            <span className="font-sans text-base font-semibold text-foreground">
              {user?.email ?? "—"}
            </span>
          </div>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-sans text-base font-medium text-muted-foreground">
              Nomor Handphone
            </span>
            <span className="font-sans text-base font-semibold text-foreground">
              {user?.phone ?? "—"}
            </span>
          </div>
          <div className="pt-2">
            <Button
              className="w-full rounded-full bg-primary font-sans text-base font-bold text-primary-foreground sm:w-auto"
              asChild
            >
              <Link href="/profile/update">Update Profile</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
