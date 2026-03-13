"use client";

import { useEffect, useState } from "react";
import { useAuthHydration } from "@/store/useAuthHydration";

interface AuthHydrationProps {
  children: React.ReactNode;
}

/**
 * Waits for auth hydration (restore from localStorage) to finish before
 * rendering children. Ensures isAuthenticated is correct before any
 * route/middleware runs. Shows children after a short timeout to avoid
 * infinite spinner if hydration never completes (edge case).
 */
export function AuthHydration({ children }: AuthHydrationProps) {
  const hasHydrated = useAuthHydration();
  const [forceShow, setForceShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setForceShow(true), 3000);
    return () => clearTimeout(t);
  }, []);

  if (!hasHydrated && !forceShow) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}
