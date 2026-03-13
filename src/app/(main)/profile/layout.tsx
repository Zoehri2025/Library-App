"use client";

import { ProfileTabNav } from "@/components/profile/ProfileTabNav";

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-[0px_0px_20px_0px_rgba(203,202,202,0.25)]">
          <ProfileTabNav />
          <div className="p-6 sm:p-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
