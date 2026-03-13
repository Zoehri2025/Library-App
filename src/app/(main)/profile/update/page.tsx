"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function UpdateProfilePage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-center text-muted-foreground">
          Form update profil dapat ditambahkan di sini (PATCH /api/me).
        </p>
        <div className="mt-6 flex justify-center">
          <Button variant="outline" className="rounded-full" asChild>
            <Link href="/profile">Kembali ke Profile</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
